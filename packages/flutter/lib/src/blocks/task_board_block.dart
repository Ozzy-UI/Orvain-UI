import 'package:flutter/semantics.dart' show CustomSemanticsAction;
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:orvain_ui/orvain_ui.dart';

/// How urgent an [OrvainTask] is.
enum OrvainTaskPriority {
  /// Three red bars.
  urgent,

  /// Three bars.
  high,

  /// Two bars.
  medium,

  /// One bar.
  low,
}

/// The role of an [OrvainTaskColumn]: drives its glyph; `done` quiets its
/// cards down.
enum OrvainTaskStatus {
  /// A dashed ring.
  todo,

  /// A half-filled ring.
  doing,

  /// A three-quarter ring.
  review,

  /// A green check.
  done,
}

/// A column of an [OrvainTaskBoardBlock].
@immutable
class OrvainTaskColumn {
  /// Creates a column.
  const OrvainTaskColumn({
    required this.id,
    required this.name,
    this.status = OrvainTaskStatus.todo,
    this.limit,
  });

  /// A stable id; tasks name it in [OrvainTask.column].
  final String id;

  /// "In progress".
  final String name;

  /// The glyph and role.
  final OrvainTaskStatus status;

  /// Work-in-progress limit: the count reads "3/3" and turns amber over it.
  final int? limit;
}

/// A person who can be assigned to tasks.
@immutable
class OrvainTaskPerson {
  /// Creates a person.
  const OrvainTaskPerson({
    required this.id,
    required this.name,
    this.image,
    this.tone = OrvainAvatarTone.neutral,
  });

  /// A stable id; tasks name it in [OrvainTask.assignees].
  final String id;

  /// The full name.
  final String name;

  /// A picture; without it the avatar shows initials.
  final ImageProvider? image;

  /// The initials colour.
  final OrvainAvatarTone tone;
}

/// A task card of an [OrvainTaskBoardBlock].
@immutable
class OrvainTask {
  /// Creates a task.
  const OrvainTask({
    required this.id,
    required this.column,
    required this.title,
    this.number,
    this.description,
    this.priority,
    this.tag,
    this.kind,
    this.subtasksDone = 0,
    this.subtasksTotal = 0,
    this.assignees = const [],
    this.comments = 0,
    this.links = 0,
    this.cover = false,
    this.due,
    this.doneOn,
    this.blocked,
  });

  /// A stable id.
  final String id;

  /// The column id it is in.
  final String column;

  /// The title.
  final String title;

  /// Shown as "#149".
  final int? number;

  /// A longer description (for screen readers and your own detail view).
  final String? description;

  /// The priority bars.
  final OrvainTaskPriority? priority;

  /// The area tag ("Backend").
  final String? tag;

  /// The kind tag ("Bug", "Feature").
  final String? kind;

  /// Subtasks done.
  final int subtasksDone;

  /// Subtasks in all; draws the segmented bar at the card's foot.
  final int subtasksTotal;

  /// Person ids.
  final List<String> assignees;

  /// Comment count.
  final int comments;

  /// Link count.
  final int links;

  /// Shows a picture placeholder at the top of the card.
  final bool cover;

  /// The day it is due.
  final DateTime? due;

  /// The day it was finished (cards in a done column).
  final DateTime? doneOn;

  /// Why it is blocked.
  final String? blocked;

  /// A copy in [column].
  OrvainTask moveTo(String column) => OrvainTask(
        id: id,
        column: column,
        title: title,
        number: number,
        description: description,
        priority: priority,
        tag: tag,
        kind: kind,
        subtasksDone: subtasksDone,
        subtasksTotal: subtasksTotal,
        assignees: assignees,
        comments: comments,
        links: links,
        cover: cover,
        due: due,
        doneOn: doneOn,
        blocked: blocked,
      );
}

/// A card moved: where from, where to, and the new order of every column.
@immutable
class OrvainTaskMove {
  /// Creates the detail.
  const OrvainTaskMove({
    required this.task,
    required this.from,
    required this.to,
    required this.index,
    required this.order,
  });

  /// The task, already in its new column.
  final OrvainTask task;

  /// The column id it left.
  final String from;

  /// The column id it is in now.
  final String to;

  /// Its index in [to].
  final int index;

  /// Every column's task ids after the move.
  final Map<String, List<String>> order;
}

/// What the filter bar keeps.
@immutable
class OrvainTaskFilters {
  /// Creates filters. Empty sets keep everything.
  const OrvainTaskFilters({
    this.priorities = const {},
    this.assignees = const {},
    this.tags = const {},
  });

  /// Priorities to keep.
  final Set<OrvainTaskPriority> priorities;

  /// Person ids to keep.
  final Set<String> assignees;

  /// Tags to keep.
  final Set<String> tags;

  /// Whether [t] passes.
  bool keeps(OrvainTask t) =>
      (priorities.isEmpty ||
          (t.priority != null && priorities.contains(t.priority))) &&
      (assignees.isEmpty || t.assignees.any(assignees.contains)) &&
      (tags.isEmpty || (t.tag != null && tags.contains(t.tag)));
}

/// Task board (kanban): a grey frame of white cards under one filter bar
/// (priority, assignee, tag).
///
/// ```dart
/// OrvainTaskBoardBlock() // the demo sprint
/// OrvainTaskBoardBlock(
///   title: 'Sprint 25',
///   columns: myColumns,
///   tasks: myTasks,
///   people: myPeople,
///   onMove: (m) => save(m.order),
/// )
/// ```
///
/// Long-press (or press and drag with a mouse) a card to drag it to another
/// column or before another card. From the keyboard, a focused card moves
/// with Shift and the arrows (left and right between columns, up and down
/// within one). Screen readers get "Move to …" actions. Columns sit side by
/// side when they fit and scroll sideways on a phone. "+" and "Add task"
/// open a draft card.
class OrvainTaskBoardBlock extends StatefulWidget {
  /// Creates the block. With no arguments it shows the demo sprint.
  const OrvainTaskBoardBlock({
    super.key,
    this.title = 'Sprint 24',
    this.subtitle = 'Nov 3 — Nov 14',
    this.columns = demoColumns,
    this.tasks,
    this.people = demoPeople,
    this.tags,
    this.today,
    this.defaultFilters = const OrvainTaskFilters(),
    this.onMove,
    this.onAdd,
    this.onNewTask,
    this.onTaskPressed,
    this.onFilterChange,
  });

  /// The demo columns.
  static const List<OrvainTaskColumn> demoColumns = [
    OrvainTaskColumn(id: 'todo', name: 'To do'),
    OrvainTaskColumn(
        id: 'doing',
        name: 'In progress',
        status: OrvainTaskStatus.doing,
        limit: 3),
    OrvainTaskColumn(
        id: 'review', name: 'In review', status: OrvainTaskStatus.review),
    OrvainTaskColumn(id: 'done', name: 'Done', status: OrvainTaskStatus.done),
  ];

  /// The demo people.
  static const List<OrvainTaskPerson> demoPeople = [
    OrvainTaskPerson(id: 'noah', name: 'Noah Reed'),
    OrvainTaskPerson(
        id: 'cara', name: 'Cara Brook', tone: OrvainAvatarTone.brand),
    OrvainTaskPerson(
        id: 'shima', name: 'Shima Hayes', tone: OrvainAvatarTone.warning),
    OrvainTaskPerson(
        id: 'theo', name: 'Theo Wright', tone: OrvainAvatarTone.success),
    OrvainTaskPerson(
        id: 'khadija', name: 'Khadija Alaa', tone: OrvainAvatarTone.brand),
    OrvainTaskPerson(id: 'ethan', name: 'Ethan Cole'),
  ];

  /// The demo's "today", so the due labels stay put.
  static final DateTime demoToday = DateTime(2026, 11, 6);

  /// The demo tasks.
  static final List<OrvainTask> demoTasks = [
    OrvainTask(
        id: 't163',
        number: 163,
        column: 'todo',
        title: 'Fix date parsing in Safari 17',
        description:
            'ISO dates without a time zone come back a day early on iOS.',
        priority: OrvainTaskPriority.urgent,
        tag: 'Web',
        kind: 'Bug',
        subtasksTotal: 2,
        assignees: ['ethan'],
        comments: 2,
        links: 1,
        due: DateTime(2026, 11, 4)),
    OrvainTask(
        id: 't161',
        number: 161,
        column: 'todo',
        title: 'Add SSO to the admin console',
        description: 'SAML first for the two enterprise pilots, then OIDC.',
        priority: OrvainTaskPriority.high,
        tag: 'Backend',
        kind: 'Feature',
        subtasksDone: 1,
        subtasksTotal: 5,
        assignees: ['theo', 'noah'],
        comments: 5,
        links: 3,
        due: DateTime(2026, 11, 10),
        blocked: 'Waiting on IdP metadata from Acme'),
    OrvainTask(
        id: 't158',
        number: 158,
        column: 'todo',
        title: 'Retire the old empty states',
        priority: OrvainTaskPriority.low,
        tag: 'Design',
        assignees: ['shima'],
        comments: 1,
        due: DateTime(2026, 11, 13)),
    OrvainTask(
        id: 't149',
        number: 149,
        column: 'doing',
        title: 'Rate-limit the export endpoint',
        priority: OrvainTaskPriority.urgent,
        tag: 'Backend',
        kind: 'Bug',
        subtasksDone: 2,
        subtasksTotal: 4,
        assignees: ['noah', 'cara'],
        comments: 12,
        links: 6,
        due: DateTime(2026, 11, 6)),
    OrvainTask(
        id: 't152',
        number: 152,
        column: 'doing',
        title: 'Photograph the Kreuzberg site',
        priority: OrvainTaskPriority.medium,
        tag: 'Field ops',
        subtasksDone: 1,
        subtasksTotal: 3,
        assignees: ['khadija'],
        comments: 3,
        links: 2,
        cover: true,
        due: DateTime(2026, 11, 9)),
    OrvainTask(
        id: 't155',
        number: 155,
        column: 'doing',
        title: 'Rewrite the onboarding checklist',
        priority: OrvainTaskPriority.low,
        tag: 'Content',
        kind: 'Chore',
        subtasksDone: 3,
        subtasksTotal: 5,
        assignees: ['shima', 'cara'],
        comments: 4,
        links: 1,
        due: DateTime(2026, 11, 11)),
    OrvainTask(
        id: 't146',
        number: 146,
        column: 'review',
        title: 'Dark mode for charts',
        priority: OrvainTaskPriority.medium,
        tag: 'Design',
        kind: 'Feature',
        subtasksDone: 4,
        subtasksTotal: 4,
        assignees: ['theo'],
        comments: 8,
        links: 2,
        due: DateTime(2026, 11, 7)),
    OrvainTask(
        id: 't144',
        number: 144,
        column: 'review',
        title: 'Retry webhooks with backoff',
        priority: OrvainTaskPriority.high,
        tag: 'Backend',
        kind: 'Feature',
        subtasksDone: 5,
        subtasksTotal: 6,
        assignees: ['noah', 'ethan', 'khadija', 'cara'],
        comments: 6,
        links: 4,
        due: DateTime(2026, 11, 10)),
    OrvainTask(
        id: 't139',
        number: 139,
        column: 'done',
        title: 'Export invoices as PDF',
        priority: OrvainTaskPriority.medium,
        tag: 'Billing',
        subtasksDone: 6,
        subtasksTotal: 6,
        assignees: ['cara'],
        comments: 9,
        links: 2,
        doneOn: DateTime(2026, 11, 4)),
    OrvainTask(
        id: 't141',
        number: 141,
        column: 'done',
        title: 'Keyboard shortcuts for search',
        priority: OrvainTaskPriority.low,
        tag: 'Web',
        kind: 'Feature',
        subtasksDone: 3,
        subtasksTotal: 3,
        assignees: ['ethan', 'shima'],
        comments: 2,
        doneOn: DateTime(2026, 11, 5)),
  ];

  /// The heading.
  final String title;

  /// Beside the heading ("Nov 3 — Nov 14").
  final String? subtitle;

  /// The columns, in order.
  final List<OrvainTaskColumn> columns;

  /// The tasks, in order within each column (default: the demo tasks).
  /// New tasks replace the board's.
  final List<OrvainTask>? tasks;

  List<OrvainTask> get _tasksOrDemo => tasks ?? demoTasks;

  /// The people tasks are assigned to.
  final List<OrvainTaskPerson> people;

  /// Tags the tag filter offers (default: the tasks' tags).
  final List<String>? tags;

  /// "Today" for the due labels. Defaults to the demo day for the demo
  /// tasks and to the real today otherwise.
  final DateTime? today;

  /// The filters at the start.
  final OrvainTaskFilters defaultFilters;

  /// A card moved.
  final ValueChanged<OrvainTaskMove>? onMove;

  /// A task was added from a draft card.
  final ValueChanged<OrvainTask>? onAdd;

  /// New task was pressed. Without it, New task opens a draft in the first
  /// column.
  final VoidCallback? onNewTask;

  /// A card was pressed.
  final ValueChanged<OrvainTask>? onTaskPressed;

  /// The filters changed.
  final ValueChanged<OrvainTaskFilters>? onFilterChange;

  @override
  State<OrvainTaskBoardBlock> createState() => _OrvainTaskBoardBlockState();
}

class _OrvainTaskBoardBlockState extends State<OrvainTaskBoardBlock> {
  late List<OrvainTask> _tasks = List.of(widget._tasksOrDemo);
  late OrvainTaskFilters _filters = widget.defaultFilters;
  // column id and where the draft sits
  String? _draftColumn;
  bool _draftTop = false;
  final Map<String, FocusNode> _cardFocus = {};

  @override
  void didUpdateWidget(OrvainTaskBoardBlock old) {
    super.didUpdateWidget(old);
    if (!identical(old.tasks, widget.tasks)) {
      _tasks = List.of(widget._tasksOrDemo);
    }
  }

  @override
  void dispose() {
    for (final f in _cardFocus.values) {
      f.dispose();
    }
    super.dispose();
  }

  DateTime get _today {
    final t = widget.today ??
        (widget.tasks == null
            ? OrvainTaskBoardBlock.demoToday
            : DateTime.now());
    return DateTime(t.year, t.month, t.day);
  }

  List<OrvainTask> _inColumn(String id) =>
      _tasks.where((t) => t.column == id).toList();

  void _move(String taskId, String to, int index) {
    final i = _tasks.indexWhere((t) => t.id == taskId);
    if (i < 0) return;
    final task = _tasks[i];
    final from = task.column;
    final moved = task.moveTo(to);
    final rest = List.of(_tasks)..removeAt(i);
    final dest = rest.where((t) => t.column == to).toList();
    final clamped = index.clamp(0, dest.length);
    int at;
    if (dest.isEmpty) {
      at = rest.length;
    } else if (clamped >= dest.length) {
      at = rest.indexOf(dest.last) + 1;
    } else {
      at = rest.indexOf(dest[clamped]);
    }
    rest.insert(at, moved);
    setState(() => _tasks = rest);
    widget.onMove?.call(OrvainTaskMove(
      task: moved,
      from: from,
      to: to,
      index: clamped,
      order: {
        for (final c in widget.columns)
          c.id: [
            for (final t in rest)
              if (t.column == c.id) t.id
          ],
      },
    ));
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted) _cardFocus[taskId]?.requestFocus();
    });
  }

  void _addTask(String column, String title) {
    final number =
        _tasks.fold<int>(0, (a, t) => (t.number ?? 0) > a ? t.number! : a) + 1;
    final task = OrvainTask(
        id: 't$number-${DateTime.now().microsecondsSinceEpoch}',
        number: number,
        column: column,
        title: title);
    setState(() {
      final colTasks = _inColumn(column);
      if (_draftTop && colTasks.isNotEmpty) {
        _tasks.insert(_tasks.indexOf(colTasks.first), task);
      } else {
        _tasks.add(task);
      }
      _draftColumn = null;
    });
    widget.onAdd?.call(task);
  }

  void _setFilters(OrvainTaskFilters f) {
    setState(() => _filters = f);
    widget.onFilterChange?.call(f);
  }

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    return LayoutBuilder(builder: (context, box) {
      final narrow = box.maxWidth < 600;
      final pad = narrow ? OrvainSpacing.space3 : OrvainSpacing.space5;
      final inner = Container(
        padding: EdgeInsets.all(pad),
        decoration: BoxDecoration(
          color: c.surfaceSofter,
          borderRadius: BorderRadius.circular(OrvainRadius.xxl),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          mainAxisSize: MainAxisSize.min,
          children: [
            _header(context, narrow),
            const SizedBox(height: OrvainSpacing.space4),
            _FilterBar(
              filters: _filters,
              people: widget.people,
              tags: widget.tags ??
                  {
                    for (final t in _tasks)
                      if (t.tag != null) t.tag!
                  }.toList(),
              onChanged: _setFilters,
            ),
            const SizedBox(height: OrvainSpacing.space4),
            _columns(context, box.maxWidth - pad * 2 - (narrow ? 0 : 24)),
          ],
        ),
      );
      if (narrow) return inner;
      return Container(
        padding: const EdgeInsets.all(OrvainSpacing.space3),
        decoration: BoxDecoration(
          color: c.surfaceMuted,
          borderRadius: BorderRadius.circular(32),
        ),
        child: inner,
      );
    });
  }

  Widget _header(BuildContext context, bool narrow) {
    final theme = context.orvain;
    final c = theme.colors;
    final shown = _tasks.where(_filters.keeps).length;
    return Wrap(
      alignment: WrapAlignment.spaceBetween,
      crossAxisAlignment: WrapCrossAlignment.center,
      spacing: OrvainSpacing.space3,
      runSpacing: OrvainSpacing.space3,
      children: [
        Wrap(
          crossAxisAlignment: WrapCrossAlignment.center,
          spacing: OrvainSpacing.space3,
          runSpacing: OrvainSpacing.space1,
          children: [
            Semantics(
              header: true,
              child: Text(widget.title,
                  style: theme.text.h5.copyWith(color: c.contentPrimary)),
            ),
            Text('$shown',
                style:
                    theme.text.labelMdMedium.copyWith(color: c.contentMuted)),
            if (widget.subtitle != null)
              Text(widget.subtitle!,
                  style: theme.text.bodySm.copyWith(color: c.contentMuted)),
          ],
        ),
        Row(
          mainAxisSize: MainAxisSize.min,
          spacing: OrvainSpacing.space3,
          children: [
            if (widget.people.isNotEmpty)
              OrvainAvatarGroup(
                size: 28,
                max: narrow ? 2 : 4,
                avatars: [
                  for (final p in widget.people)
                    OrvainAvatarGroupItem(
                        name: p.name, image: p.image, tone: p.tone),
                ],
              ),
            OrvainButton(
              label: 'New task',
              intent: OrvainButtonIntent.neutral,
              size: OrvainButtonSize.sm,
              pill: true,
              leading: const _Glyph(_G.plus),
              onPressed: () {
                if (widget.onNewTask != null) {
                  widget.onNewTask!();
                } else if (widget.columns.isNotEmpty) {
                  setState(() {
                    _draftColumn = widget.columns.first.id;
                    _draftTop = true;
                  });
                }
              },
            ),
          ],
        ),
      ],
    );
  }

  Widget _columns(BuildContext context, double width) {
    final n = widget.columns.length;
    const gap = OrvainSpacing.space4;
    final fits = n > 0 && (width - gap * (n - 1)) / n >= 200;
    final colWidth =
        fits ? (width - gap * (n - 1)) / n : (width * 0.86).clamp(240.0, 300.0);
    final cols = [
      for (var i = 0; i < n; i++)
        SizedBox(width: colWidth, child: _column(context, i)),
    ];
    final row = Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      spacing: gap,
      children: cols,
    );
    if (fits) return row;
    return SingleChildScrollView(
      scrollDirection: Axis.horizontal,
      padding: const EdgeInsets.symmetric(vertical: OrvainSpacing.space1),
      child: row,
    );
  }

  Widget _column(BuildContext context, int ci) {
    final theme = context.orvain;
    final c = theme.colors;
    final col = widget.columns[ci];
    final all = _inColumn(col.id);
    final visible = all.where(_filters.keeps).toList();
    final over = col.limit != null && all.length > col.limit!;
    final full = col.limit != null && all.length >= col.limit!;
    final drafting = _draftColumn == col.id;

    Widget draft() => _DraftCard(
          onCancel: () => setState(() => _draftColumn = null),
          onAdd: (title) => _addTask(col.id, title),
        );

    return DragTarget<String>(
      onWillAcceptWithDetails: (d) => true,
      onAcceptWithDetails: (d) => _move(d.data, col.id, all.length),
      builder: (context, candidate, _) => AnimatedContainer(
        duration: OrvainMotion.durationFast,
        decoration: BoxDecoration(
          color: candidate.isNotEmpty ? c.surfaceMuted : null,
          borderRadius: BorderRadius.circular(OrvainRadius.xl),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          mainAxisSize: MainAxisSize.min,
          spacing: OrvainSpacing.space3,
          children: [
            Padding(
              padding: const EdgeInsets.only(left: OrvainSpacing.space2),
              child: Row(
                spacing: OrvainSpacing.space2,
                children: [
                  _StatusGlyph(col.status),
                  Flexible(
                    flex: 12,
                    child: Semantics(
                      header: true,
                      child: Text(col.name,
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: theme.text.labelLMedium
                              .copyWith(color: c.contentPrimary)),
                    ),
                  ),
                  Text(
                    col.limit != null && full
                        ? '${all.length}/${col.limit}'
                        : '${visible.length}',
                    style: theme.text.labelMdMedium.copyWith(
                        color: over ? c.warningContentDefault : c.contentMuted),
                  ),
                  const Spacer(),
                  OrvainButton.icon(
                    icon: const _Glyph(_G.plus),
                    semanticLabel: 'Add a task to ${col.name}',
                    variant: OrvainButtonVariant.quiet,
                    size: OrvainButtonSize.xs,
                    pill: true,
                    onPressed: () => setState(() {
                      _draftColumn = col.id;
                      _draftTop = true;
                    }),
                  ),
                ],
              ),
            ),
            if (drafting && _draftTop) draft(),
            for (final t in visible) _draggable(context, t, ci, all),
            if (drafting && !_draftTop)
              draft()
            else
              Align(
                alignment: AlignmentDirectional.centerStart,
                child: OrvainButton(
                  label: 'Add task',
                  variant: OrvainButtonVariant.quiet,
                  size: OrvainButtonSize.xs,
                  leading: const _Glyph(_G.plus),
                  onPressed: () => setState(() {
                    _draftColumn = col.id;
                    _draftTop = false;
                  }),
                ),
              ),
          ],
        ),
      ),
    );
  }

  Widget _draggable(
      BuildContext context, OrvainTask t, int ci, List<OrvainTask> colTasks) {
    final col = widget.columns[ci];
    final focus = _cardFocus.putIfAbsent(t.id, FocusNode.new);
    final index = colTasks.indexOf(t);
    final card = _TaskCard(
      task: t,
      done: col.status == OrvainTaskStatus.done,
      people: widget.people,
      today: _today,
      focusNode: focus,
      onPressed: () => widget.onTaskPressed?.call(t),
      onKey: (dx, dy) {
        if (dx != 0) {
          final to = ci + dx;
          if (to < 0 || to >= widget.columns.length) return;
          _move(t.id, widget.columns[to].id, index);
        } else {
          final to = index + dy;
          if (to < 0 || to >= colTasks.length) return;
          _move(t.id, col.id, to);
        }
      },
      moveActions: {
        for (final other in widget.columns)
          if (other.id != col.id)
            CustomSemanticsAction(label: 'Move to ${other.name}'): () =>
                _move(t.id, other.id, _inColumn(other.id).length),
      },
    );
    return DragTarget<String>(
      onWillAcceptWithDetails: (d) => d.data != t.id,
      onAcceptWithDetails: (d) => _move(d.data, col.id, index),
      builder: (context, candidate, _) => Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        mainAxisSize: MainAxisSize.min,
        children: [
          AnimatedContainer(
            duration: OrvainMotion.durationFast,
            height: candidate.isNotEmpty ? 4 : 0,
            margin: EdgeInsets.only(bottom: candidate.isNotEmpty ? 8 : 0),
            decoration: BoxDecoration(
              color: context.orvain.colors.brandSurfaceBase,
              borderRadius: BorderRadius.circular(OrvainRadius.full),
            ),
          ),
          LayoutBuilder(
            builder: (context, box) => LongPressDraggable<String>(
              data: t.id,
              delay: const Duration(milliseconds: 250),
              feedback: SizedBox(
                width: box.maxWidth,
                child: Transform.rotate(angle: 0.02, child: card),
              ),
              childWhenDragging: Opacity(opacity: 0.35, child: card),
              child: card,
            ),
          ),
        ],
      ),
    );
  }
}

class _TaskCard extends StatelessWidget {
  const _TaskCard({
    required this.task,
    required this.done,
    required this.people,
    required this.today,
    required this.focusNode,
    required this.onPressed,
    required this.onKey,
    required this.moveActions,
  });

  final OrvainTask task;
  final bool done;
  final List<OrvainTaskPerson> people;
  final DateTime today;
  final FocusNode focusNode;
  final VoidCallback onPressed;
  final void Function(int dx, int dy) onKey;
  final Map<CustomSemanticsAction, VoidCallback> moveActions;

  static const _weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  static const _months = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec'
  ];

  static DateTime _day(DateTime d) => DateTime(d.year, d.month, d.day);

  String? _dueLabel() {
    final due = task.due;
    if (due == null) return null;
    final diff = _day(due).difference(today).inDays;
    if (diff < 0) return '${-diff}d late';
    if (diff == 0) return 'Today';
    if (diff == 1) return 'Tomorrow';
    if (diff < 7) return _weekdays[due.weekday - 1];
    return '${_months[due.month - 1]} ${due.day}';
  }

  String _doneLabel() {
    final d = task.doneOn;
    if (d == null) return 'Done';
    final diff = today.difference(_day(d)).inDays;
    if (diff <= 0) return 'Done today';
    if (diff == 1) return 'Done yesterday';
    if (diff < 7) return 'Done ${_weekdays[d.weekday - 1]}';
    return 'Done ${_months[d.month - 1]} ${d.day}';
  }

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    final due = _dueLabel();
    final late = task.due != null && _day(task.due!).isBefore(today);
    final assigned = [
      for (final id in task.assignees) ...people.where((p) => p.id == id),
    ];
    final muted = theme.text.labelMdMedium.copyWith(color: c.contentMuted);
    final dot = Text(' · ', style: muted.copyWith(color: c.contentFaint));

    final avatars = assigned.isEmpty
        ? null
        : OrvainAvatarGroup(
            size: 24,
            max: 2,
            avatars: [
              for (final p in assigned)
                OrvainAvatarGroupItem(
                    name: p.name, image: p.image, tone: p.tone)
            ],
          );

    final label = [
      if (task.number != null) '#${task.number}',
      task.title,
      if (done) _doneLabel() else if (due != null) 'Due $due',
      if (task.blocked != null) 'Blocked: ${task.blocked}',
      if (task.subtasksTotal > 0)
        '${task.subtasksDone} of ${task.subtasksTotal} subtasks',
    ].join('. ');

    return Semantics(
      customSemanticsActions: moveActions,
      child: Focus(
        skipTraversal: true,
        onKeyEvent: (node, e) {
          if (e is! KeyDownEvent || !HardwareKeyboard.instance.isShiftPressed) {
            return KeyEventResult.ignored;
          }
          final k = e.logicalKey;
          if (k == LogicalKeyboardKey.arrowLeft) {
            onKey(-1, 0);
          } else if (k == LogicalKeyboardKey.arrowRight) {
            onKey(1, 0);
          } else if (k == LogicalKeyboardKey.arrowUp) {
            onKey(0, -1);
          } else if (k == LogicalKeyboardKey.arrowDown) {
            onKey(0, 1);
          } else {
            return KeyEventResult.ignored;
          }
          return KeyEventResult.handled;
        },
        child: OrvainInteractive(
          onPressed: onPressed,
          focusNode: focusNode,
          semanticLabel: label,
          builder: (context, states) {
            final hovered = states.contains(WidgetState.hovered);
            final focused = states.contains(WidgetState.focused);
            final Widget content;
            if (done) {
              content = Padding(
                padding: const EdgeInsets.all(OrvainSpacing.space3),
                child: ExcludeSemantics(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    mainAxisSize: MainAxisSize.min,
                    spacing: OrvainSpacing.space2,
                    children: [
                      Row(
                        children: [
                          Container(
                            width: 18,
                            height: 18,
                            decoration: BoxDecoration(
                                color: c.surfaceStrong, shape: BoxShape.circle),
                            child: OrvainGlyphIcon(OrvainGlyph.check,
                                size: 18,
                                color: c.contentOnSolid,
                                strokeWidth: 2.2),
                          ),
                          const SizedBox(width: OrvainSpacing.space2),
                          Expanded(
                            child: Text.rich(
                              TextSpan(children: [
                                if (task.number != null)
                                  TextSpan(text: '#${task.number}'),
                                if (task.number != null)
                                  TextSpan(
                                      text: ' · ',
                                      style: TextStyle(color: c.contentFaint)),
                                TextSpan(text: _doneLabel()),
                              ]),
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              style: muted.copyWith(color: c.contentSecondary),
                            ),
                          ),
                          if (avatars != null) avatars,
                        ],
                      ),
                      Text(task.title,
                          style: theme.text.labelLRegular
                              .copyWith(color: c.contentMuted)),
                    ],
                  ),
                ),
              );
            } else {
              content = ExcludeSemantics(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    if (task.cover)
                      ClipRRect(
                        borderRadius: const BorderRadius.vertical(
                            top: Radius.circular(OrvainRadius.xl)),
                        child: SizedBox(
                          height: 130,
                          child: CustomPaint(
                            painter: _CoverPainter(c.brandSurfaceTint,
                                c.surfaceLight, c.borderDefault, c.surfaceSoft),
                          ),
                        ),
                      ),
                    Padding(
                      padding: const EdgeInsets.fromLTRB(
                          OrvainSpacing.space3,
                          OrvainSpacing.space3,
                          OrvainSpacing.space3,
                          OrvainSpacing.space3),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        mainAxisSize: MainAxisSize.min,
                        spacing: OrvainSpacing.space2,
                        children: [
                          Row(
                            children: [
                              Expanded(
                                child: Wrap(
                                  crossAxisAlignment: WrapCrossAlignment.center,
                                  children: [
                                    if (task.number != null)
                                      Text('#${task.number}', style: muted),
                                    if (task.priority != null) ...[
                                      dot,
                                      _PriorityBars(task.priority!),
                                    ],
                                    if (due != null) ...[
                                      dot,
                                      Text(due,
                                          style: muted.copyWith(
                                              color: late
                                                  ? c.errorContentDefault
                                                  : c.contentSecondary)),
                                    ],
                                  ],
                                ),
                              ),
                              if (task.comments > 0) ...[
                                const SizedBox(width: OrvainSpacing.space2),
                                _Glyph(_G.comment,
                                    color: c.contentMuted, size: 14),
                                const SizedBox(width: 2),
                                Text('${task.comments}', style: muted),
                              ],
                              if (task.links > 0) ...[
                                const SizedBox(width: OrvainSpacing.space2),
                                _Glyph(_G.link,
                                    color: c.contentMuted, size: 14),
                                const SizedBox(width: 2),
                                Text('${task.links}', style: muted),
                              ],
                            ],
                          ),
                          Text(task.title,
                              style: theme.text.labelLMedium
                                  .copyWith(color: c.contentPrimary)),
                          if (task.blocked != null)
                            Text.rich(
                              TextSpan(children: [
                                WidgetSpan(
                                  alignment: PlaceholderAlignment.middle,
                                  child: Padding(
                                    padding: const EdgeInsets.only(
                                        right: OrvainSpacing.space1p5),
                                    child: OrvainBadge(
                                      label: 'Blocked',
                                      intent: OrvainBadgeIntent.warning,
                                      size: OrvainBadgeSize.sm,
                                      pill: false,
                                    ),
                                  ),
                                ),
                                TextSpan(text: task.blocked),
                              ]),
                              style: theme.text.bodySm
                                  .copyWith(color: c.contentSecondary),
                            ),
                          Row(
                            children: [
                              Expanded(
                                child: Wrap(
                                  spacing: OrvainSpacing.space1p5,
                                  runSpacing: OrvainSpacing.space1p5,
                                  children: [
                                    if (task.tag != null)
                                      OrvainTag(
                                          label: task.tag!,
                                          size: OrvainTagSize.values.first),
                                    if (task.kind != null)
                                      OrvainTag(
                                          label: task.kind!,
                                          size: OrvainTagSize.values.first),
                                  ],
                                ),
                              ),
                              if (task.subtasksTotal > 0) ...[
                                const SizedBox(width: OrvainSpacing.space2),
                                Text(
                                    '${task.subtasksDone}/${task.subtasksTotal}',
                                    style: muted.copyWith(
                                        color: c.contentSecondary)),
                              ],
                              if (avatars != null) ...[
                                const SizedBox(width: OrvainSpacing.space2),
                                avatars,
                              ],
                            ],
                          ),
                        ],
                      ),
                    ),
                    if (task.subtasksTotal > 0)
                      Padding(
                        padding: const EdgeInsets.fromLTRB(
                            OrvainSpacing.space2, 0, OrvainSpacing.space2, 0),
                        child: _Segments(
                            done: task.subtasksDone, total: task.subtasksTotal),
                      ),
                  ],
                ),
              );
            }
            return OrvainFocusRing(
              visible: focused,
              color: c.focusRing,
              radius: OrvainRadius.xl,
              child: AnimatedContainer(
                duration: still ? Duration.zero : OrvainMotion.durationFast,
                curve: OrvainMotion.standard,
                transform: hovered && !done && !still
                    ? Matrix4.translationValues(0, -1, 0)
                    : Matrix4.identity(),
                clipBehavior: Clip.antiAlias,
                decoration: BoxDecoration(
                  color:
                      done ? (hovered ? c.surfaceMuted : null) : c.surfaceLight,
                  borderRadius: BorderRadius.circular(OrvainRadius.xl),
                  boxShadow: done ? null : theme.shadows.soft,
                ),
                child: content,
              ),
            );
          },
        ),
      ),
    );
  }
}

class _Segments extends StatelessWidget {
  const _Segments({required this.done, required this.total});

  final int done;
  final int total;

  @override
  Widget build(BuildContext context) {
    final c = context.orvain.colors;
    return Row(
      spacing: 3,
      children: [
        for (var i = 0; i < total; i++)
          Expanded(
            child: Container(
              height: 3,
              decoration: BoxDecoration(
                color: i < done ? c.brandSurfaceBase : null,
                borderRadius: BorderRadius.circular(OrvainRadius.full),
              ),
            ),
          ),
      ],
    );
  }
}

class _PriorityBars extends StatelessWidget {
  const _PriorityBars(this.priority);

  final OrvainTaskPriority priority;

  @override
  Widget build(BuildContext context) {
    final c = context.orvain.colors;
    final on = switch (priority) {
      OrvainTaskPriority.urgent || OrvainTaskPriority.high => 3,
      OrvainTaskPriority.medium => 2,
      OrvainTaskPriority.low => 1,
    };
    final ink = priority == OrvainTaskPriority.urgent
        ? c.errorContentDefault
        : c.contentPrimary;
    return Semantics(
      label: '${priority.name} priority',
      child: SizedBox(
        width: 14,
        height: 12,
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.end,
          spacing: 2,
          children: [
            for (var i = 0; i < 3; i++)
              Container(
                width: 3,
                height: 5.0 + i * 3.5,
                decoration: BoxDecoration(
                  color: i < on ? ink : c.contentFaint,
                  borderRadius: BorderRadius.circular(1),
                ),
              ),
          ],
        ),
      ),
    );
  }
}

class _StatusGlyph extends StatelessWidget {
  const _StatusGlyph(this.status);

  final OrvainTaskStatus status;

  @override
  Widget build(BuildContext context) {
    final c = context.orvain.colors;
    return SizedBox.square(
      dimension: 18,
      child: CustomPaint(
        painter: _StatusPainter(
            status, c.contentPrimary, c.successSurfaceBase, c.contentOnSolid),
      ),
    );
  }
}

class _StatusPainter extends CustomPainter {
  _StatusPainter(this.status, this.ink, this.ok, this.onOk);

  final OrvainTaskStatus status;
  final Color ink;
  final Color ok;
  final Color onOk;

  @override
  void paint(Canvas canvas, Size size) {
    canvas.scale(size.width / 20);
    const center = Offset(10, 10);
    final p = Paint()
      ..color = ink
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.6
      ..strokeCap = StrokeCap.round;
    switch (status) {
      case OrvainTaskStatus.todo:
        const n = 8;
        for (var i = 0; i < n; i++) {
          canvas.drawArc(Rect.fromCircle(center: center, radius: 7.5),
              i * 2 * 3.14159 / n, 0.4, false, p);
        }
      case OrvainTaskStatus.doing:
      case OrvainTaskStatus.review:
        canvas.drawCircle(center, 7.5, p);
        canvas.drawArc(
          Rect.fromCircle(center: center, radius: 4.2),
          -3.14159 / 2,
          status == OrvainTaskStatus.doing ? 3.14159 : 3.14159 * 1.5,
          true,
          Paint()..color = ink,
        );
      case OrvainTaskStatus.done:
        canvas.drawCircle(center, 8.5, Paint()..color = ok);
        canvas.drawPath(
            Path()
              ..moveTo(6.2, 10.2)
              ..lineTo(8.8, 12.7)
              ..lineTo(13.8, 7.6),
            p
              ..color = onOk
              ..strokeWidth = 2);
    }
  }

  @override
  bool shouldRepaint(_StatusPainter old) =>
      old.status != status || old.ink != ink || old.ok != ok;
}

class _CoverPainter extends CustomPainter {
  _CoverPainter(this.sky, this.glass, this.line, this.shade);

  final Color sky;
  final Color glass;
  final Color line;
  final Color shade;

  @override
  void paint(Canvas canvas, Size size) {
    canvas.drawRect(Offset.zero & size, Paint()..color = sky);
    final w = size.width;
    final h = size.height;
    // a glass building seen from below
    final body = Path()
      ..moveTo(w * 0.18, h)
      ..lineTo(w * 0.42, h * 0.38)
      ..lineTo(w * 0.7, h * 0.18)
      ..lineTo(w * 0.86, h * 0.62)
      ..lineTo(w * 0.62, h)
      ..close();
    canvas.drawPath(body, Paint()..color = glass);
    final grid = Paint()
      ..color = line
      ..strokeWidth = 1;
    for (var i = 1; i < 6; i++) {
      final t = i / 6;
      canvas.drawLine(Offset(w * (0.18 + 0.24 * t), h - h * 0.62 * t),
          Offset(w * (0.62 + 0.24 * t), h - h * 0.38 * t), grid);
    }
    canvas.drawPath(
      Path()
        ..moveTo(w * 0.7, h * 0.18)
        ..lineTo(w * 0.86, h * 0.62)
        ..lineTo(w * 0.62, h)
        ..lineTo(w * 0.58, h * 0.6)
        ..close(),
      Paint()..color = shade.withValues(alpha: 0.35),
    );
  }

  @override
  bool shouldRepaint(_CoverPainter old) =>
      old.sky != sky || old.glass != glass || old.line != line;
}

class _DraftCard extends StatefulWidget {
  const _DraftCard({required this.onCancel, required this.onAdd});

  final VoidCallback onCancel;
  final ValueChanged<String> onAdd;

  @override
  State<_DraftCard> createState() => _DraftCardState();
}

class _DraftCardState extends State<_DraftCard> {
  final _controller = TextEditingController();

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  void _submit() {
    final v = _controller.text.trim();
    if (v.isNotEmpty) widget.onAdd(v);
  }

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    return CallbackShortcuts(
      bindings: {
        const SingleActivator(LogicalKeyboardKey.escape): widget.onCancel,
      },
      child: Container(
        padding: const EdgeInsets.all(OrvainSpacing.space3),
        decoration: BoxDecoration(
          color: c.surfaceLight,
          borderRadius: BorderRadius.circular(OrvainRadius.xl),
          boxShadow: theme.shadows.soft,
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          mainAxisSize: MainAxisSize.min,
          spacing: OrvainSpacing.space2,
          children: [
            OrvainTextField(
              controller: _controller,
              placeholder: 'Task title',
              size: OrvainFieldSize.sm,
              autofocus: true,
              onSubmitted: (_) => _submit(),
            ),
            Wrap(
              alignment: WrapAlignment.end,
              spacing: OrvainSpacing.space2,
              children: [
                OrvainButton(
                  label: 'Cancel',
                  variant: OrvainButtonVariant.quiet,
                  size: OrvainButtonSize.xs,
                  pill: true,
                  onPressed: widget.onCancel,
                ),
                OrvainButton(
                  label: 'Add',
                  intent: OrvainButtonIntent.neutral,
                  size: OrvainButtonSize.xs,
                  pill: true,
                  onPressed: _submit,
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}

class _FilterBar extends StatelessWidget {
  const _FilterBar({
    required this.filters,
    required this.people,
    required this.tags,
    required this.onChanged,
  });

  final OrvainTaskFilters filters;
  final List<OrvainTaskPerson> people;
  final List<String> tags;
  final ValueChanged<OrvainTaskFilters> onChanged;

  @override
  Widget build(BuildContext context) {
    final c = context.orvain.colors;
    Set<T> flip<T>(Set<T> s, T v) =>
        s.contains(v) ? ({...s}..remove(v)) : {...s, v};
    return Container(
      padding: const EdgeInsets.all(OrvainSpacing.space1),
      decoration: BoxDecoration(
        color: c.surfaceLight,
        borderRadius: BorderRadius.circular(OrvainRadius.xl),
      ),
      child: SingleChildScrollView(
        scrollDirection: Axis.horizontal,
        child: Row(
          spacing: OrvainSpacing.space1,
          children: [
            _FilterMenu<OrvainTaskPriority>(
              label: 'Priority',
              icon: const _Glyph(_G.bars),
              options: OrvainTaskPriority.values,
              nameOf: (p) => '${p.name[0].toUpperCase()}${p.name.substring(1)}',
              selected: filters.priorities,
              onToggle: (p) => onChanged(OrvainTaskFilters(
                  priorities: flip(filters.priorities, p),
                  assignees: filters.assignees,
                  tags: filters.tags)),
            ),
            _FilterMenu<String>(
              label: 'Assignee',
              icon: const _Glyph(_G.person),
              options: [for (final p in people) p.id],
              nameOf: (id) => people.firstWhere((p) => p.id == id).name,
              selected: filters.assignees,
              onToggle: (id) => onChanged(OrvainTaskFilters(
                  priorities: filters.priorities,
                  assignees: flip(filters.assignees, id),
                  tags: filters.tags)),
            ),
            _FilterMenu<String>(
              label: 'Tag',
              icon: const _Glyph(_G.tag),
              options: tags,
              nameOf: (t) => t,
              selected: filters.tags,
              onToggle: (t) => onChanged(OrvainTaskFilters(
                  priorities: filters.priorities,
                  assignees: filters.assignees,
                  tags: flip(filters.tags, t))),
            ),
          ],
        ),
      ),
    );
  }
}

class _FilterMenu<T> extends StatefulWidget {
  const _FilterMenu({
    required this.label,
    required this.icon,
    required this.options,
    required this.nameOf,
    required this.selected,
    required this.onToggle,
  });

  final String label;
  final Widget icon;
  final List<T> options;
  final String Function(T) nameOf;
  final Set<T> selected;
  final ValueChanged<T> onToggle;

  @override
  State<_FilterMenu<T>> createState() => _FilterMenuState<T>();
}

class _FilterMenuState<T> extends State<_FilterMenu<T>> {
  final _portal = OverlayPortalController();
  final _link = LayerLink();

  void _toggle() =>
      setState(() => _portal.isShowing ? _portal.hide() : _portal.show());

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final n = widget.selected.length;
    return CompositedTransformTarget(
      link: _link,
      child: OverlayPortal(
        controller: _portal,
        overlayChildBuilder: (context) => Stack(
          children: [
            Positioned.fill(
              child: GestureDetector(
                behavior: HitTestBehavior.opaque,
                onTap: _toggle,
              ),
            ),
            CompositedTransformFollower(
              link: _link,
              targetAnchor: Alignment.bottomLeft,
              offset: const Offset(0, 6),
              child: Align(
                alignment: Alignment.topLeft,
                child: CallbackShortcuts(
                  bindings: {
                    const SingleActivator(LogicalKeyboardKey.escape): _toggle,
                  },
                  child: FocusScope(
                    autofocus: true,
                    child: OrvainTheme(
                      data: theme,
                      child: Container(
                        width: 220,
                        padding: const EdgeInsets.all(OrvainSpacing.space1),
                        decoration: BoxDecoration(
                          color: c.surfaceLight,
                          borderRadius: BorderRadius.circular(OrvainRadius.xl),
                          border: Border.all(color: c.borderSubtle),
                          boxShadow: theme.shadows.soft,
                        ),
                        child: Column(
                          mainAxisSize: MainAxisSize.min,
                          crossAxisAlignment: CrossAxisAlignment.stretch,
                          children: [
                            for (final o in widget.options)
                              OrvainSelectOption(
                                label: widget.nameOf(o),
                                multiple: true,
                                selected: widget.selected.contains(o),
                                onPressed: () {
                                  widget.onToggle(o);
                                  setState(() {});
                                },
                              ),
                          ],
                        ),
                      ),
                    ),
                  ),
                ),
              ),
            ),
          ],
        ),
        child: OrvainButton(
          label: n == 0 ? widget.label : '${widget.label} · $n',
          variant:
              n == 0 ? OrvainButtonVariant.quiet : OrvainButtonVariant.soft,
          size: OrvainButtonSize.xs,
          pill: true,
          leading: widget.icon,
          trailing: const _Glyph(_G.chevronDown),
          onPressed: _toggle,
        ),
      ),
    );
  }
}

enum _G { plus, comment, link, bars, person, tag, chevronDown }

class _Glyph extends StatelessWidget {
  const _Glyph(this.g, {this.color, this.size});

  final _G g;
  final Color? color;
  final double? size;

  @override
  Widget build(BuildContext context) {
    final icons = IconTheme.of(context);
    return SizedBox.square(
      dimension: size ?? icons.size ?? 16,
      child: CustomPaint(
        painter: _GPainter(
            g, color ?? icons.color ?? context.orvain.colors.contentPrimary),
      ),
    );
  }
}

class _GPainter extends CustomPainter {
  _GPainter(this.g, this.color);

  final _G g;
  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    canvas.scale(size.width / 20);
    final p = Paint()
      ..color = color
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.6
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round;
    switch (g) {
      case _G.plus:
        canvas.drawLine(const Offset(10, 4), const Offset(10, 16), p);
        canvas.drawLine(const Offset(4, 10), const Offset(16, 10), p);
      case _G.comment:
        canvas.drawPath(
            Path()
              ..addArc(
                  Rect.fromCircle(center: const Offset(10, 9.5), radius: 7),
                  2.2,
                  5.6)
              ..lineTo(3.5, 17)
              ..close(),
            p);
      case _G.link:
        canvas.drawPath(
            Path()
              ..moveTo(8.5, 11.5)
              ..lineTo(11.5, 8.5)
              ..moveTo(9, 6)
              ..lineTo(11, 4)
              ..arcToPoint(const Offset(16, 9),
                  radius: const Radius.circular(3.5))
              ..lineTo(14, 11)
              ..moveTo(11, 14)
              ..lineTo(9, 16)
              ..arcToPoint(const Offset(4, 11),
                  radius: const Radius.circular(3.5))
              ..lineTo(6, 9),
            p);
      case _G.bars:
        final f = Paint()..color = color;
        for (var i = 0; i < 3; i++) {
          canvas.drawRRect(
              RRect.fromRectAndRadius(
                  Rect.fromLTWH(4.5 + i * 4.2, 13 - i * 3.5, 2.6, 4 + i * 3.5),
                  const Radius.circular(1)),
              f);
        }
      case _G.person:
        canvas.drawCircle(const Offset(10, 7), 3.2, p);
        canvas.drawPath(
            Path()
              ..moveTo(4, 17)
              ..quadraticBezierTo(10, 9, 16, 17),
            p);
      case _G.tag:
        canvas.drawPath(
            Path()
              ..moveTo(3.5, 3.5)
              ..lineTo(10, 3.5)
              ..lineTo(16.5, 10)
              ..lineTo(10, 16.5)
              ..lineTo(3.5, 10)
              ..close(),
            p);
        canvas.drawCircle(const Offset(7.2, 7.2), 1, p);
      case _G.chevronDown:
        canvas.drawPath(
            Path()
              ..moveTo(5.5, 8)
              ..lineTo(10, 12.5)
              ..lineTo(14.5, 8),
            p);
    }
  }

  @override
  bool shouldRepaint(_GPainter old) => old.g != g || old.color != color;
}
