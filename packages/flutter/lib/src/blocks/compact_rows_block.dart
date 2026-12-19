import 'dart:async';
import 'dart:math' as math;

import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

import '../components/button.dart';
import '../components/card.dart';
import '../components/checkbox.dart';
import '../components/context_popover.dart';
import '../components/segmented_control.dart';
import '../components/select_option.dart';
import '../components/table_sort_header.dart';
import '../components/tag.dart';
import '../components/text_field.dart';
import '../generated/foundations.g.dart';
import '../orvain_theme.dart';
import 'data_parts.dart';

/// Why a project's field is empty.
enum OrvainCompactBlank {
  /// Recorded as none (drawn "—").
  none,

  /// Nobody has filled it in (drawn "Not set").
  notSet,
}

/// Which projects an [OrvainCompactRowsBlock] tab shows.
enum OrvainCompactTab {
  /// Every project.
  all,

  /// Active projects.
  active,

  /// Inactive projects.
  inactive,
}

/// The columns an [OrvainCompactRowsBlock] sorts by.
enum OrvainCompactSortKey {
  /// The project's name.
  name,

  /// The deadline.
  due,

  /// The owner's name.
  owner,
}

/// One project row of an [OrvainCompactRowsBlock].
@immutable
class OrvainCompactProject {
  /// Creates a project.
  const OrvainCompactProject({
    required this.id,
    required this.name,
    required this.description,
    required this.team,
    required this.active,
    this.due,
    this.dueBlank = OrvainCompactBlank.notSet,
    this.owner,
    this.ownerBlank = OrvainCompactBlank.notSet,
  });

  /// A stable id.
  final String id;

  /// The project's name.
  final String name;

  /// One short line about it.
  final String description;

  /// How many people work on it.
  final int team;

  /// Whether it is active.
  final bool active;

  /// The deadline.
  final DateTime? due;

  /// Why [due] is empty, when it is.
  final OrvainCompactBlank dueBlank;

  /// The owner's name.
  final String? owner;

  /// Why [owner] is empty, when it is.
  final OrvainCompactBlank ownerBlank;
}

const _monthNames = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', //
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

String _date(DateTime d) => '${d.day} ${_monthNames[d.month - 1]} ${d.year}';

/// A compact project table with every control working: tabs with counts, a
/// search that filters as you type, headers that sort (and a sort menu),
/// "—" for none and "Not set" for a gap, Delete with Undo and Share on each
/// row, Shift-click ranges and a bar for the selection.
///
/// On a phone each row is a card and a row of sort chips replaces the
/// header.
///
/// ```dart
/// OrvainCompactRowsBlock(
///   rows: projects,
///   onDelete: (rows) => api.delete(rows),
///   onShare: (row) => share(row),
/// )
/// ```
class OrvainCompactRowsBlock extends StatefulWidget {
  /// Creates the table. With no arguments it shows the demo projects.
  const OrvainCompactRowsBlock({
    super.key,
    this.rows,
    this.title = 'Projects',
    this.defaultTab = OrvainCompactTab.all,
    this.loading = false,
    this.error = false,
    this.onRetry,
    this.onDelete,
    this.onRestore,
    this.onShare,
    this.onRefresh,
    this.onSelectionChange,
  });

  /// The projects. Null shows [demoRows].
  final List<OrvainCompactProject>? rows;

  /// The heading.
  final String title;

  /// The tab that is open first.
  final OrvainCompactTab defaultTab;

  /// Shows skeleton rows in place of the projects.
  final bool loading;

  /// The rows could not be loaded: "Couldn't load" with a Retry pill.
  final bool error;

  /// Retry was pressed.
  final VoidCallback? onRetry;

  /// Rows were deleted (Undo can still restore them).
  final ValueChanged<List<OrvainCompactProject>>? onDelete;

  /// Undo restored deleted rows.
  final ValueChanged<List<OrvainCompactProject>>? onRestore;

  /// Share was pressed on a row.
  final ValueChanged<OrvainCompactProject>? onShare;

  /// The refresh button was pressed.
  final VoidCallback? onRefresh;

  /// The selection changed.
  final ValueChanged<List<OrvainCompactProject>>? onSelectionChange;

  /// The demo: eight projects.
  static final List<OrvainCompactProject> demoRows = [
    OrvainCompactProject(
        id: '1',
        name: 'Spotify redesign',
        description: 'App UX and rebrand',
        team: 9,
        due: DateTime(2026, 11, 20),
        owner: 'Amelia Lawson',
        active: true),
    OrvainCompactProject(
        id: '2',
        name: 'Docs migration',
        description: 'Handbooks in one tree',
        team: 3,
        due: DateTime(2026, 11, 4),
        owner: 'Noah Raed',
        active: true),
    OrvainCompactProject(
        id: '3',
        name: 'Support inbox',
        description: 'One queue for support',
        team: 5,
        due: DateTime(2026, 12, 2),
        ownerBlank: OrvainCompactBlank.none,
        active: true),
    OrvainCompactProject(
        id: '4',
        name: 'Quarterly planning',
        description: 'Roadmap and budget',
        team: 2,
        due: DateTime(2026, 12, 19),
        active: true),
    OrvainCompactProject(
        id: '5',
        name: 'Billing rebuild',
        description: 'Invoices and ledger',
        team: 7,
        due: DateTime(2027, 1, 8),
        owner: 'Ravi Patel',
        active: false),
    const OrvainCompactProject(
        id: '6',
        name: 'Design tokens',
        description: 'One palette and scale',
        team: 4,
        owner: 'Mia Chen',
        active: true),
    OrvainCompactProject(
        id: '7',
        name: 'Mobile checkout',
        description: 'Two taps to pay',
        team: 6,
        due: DateTime(2026, 11, 10),
        owner: 'Tom Becker',
        active: true),
    const OrvainCompactProject(
        id: '8',
        name: 'Partner portal',
        description: 'Self-serve for resellers',
        team: 4,
        dueBlank: OrvainCompactBlank.none,
        active: false),
  ];

  @override
  State<OrvainCompactRowsBlock> createState() => _OrvainCompactRowsBlockState();
}

class _Gone {
  _Gone(this.list, this.at, this.label);

  final List<OrvainCompactProject> list;
  final List<int> at;
  final String label;
}

class _OrvainCompactRowsBlockState extends State<OrvainCompactRowsBlock> {
  late List<OrvainCompactProject> _all =
      List.of(widget.rows ?? OrvainCompactRowsBlock.demoRows);
  late OrvainCompactTab _tab = widget.defaultTab;
  final _query = TextEditingController();
  OrvainCompactSortKey? _sortKey = OrvainCompactSortKey.due;
  bool _asc = true;
  final Set<String> _selected = {};
  String? _anchor;
  _Gone? _gone;
  bool _refreshing = false;
  bool _sortOpen = false;
  String? _shared;
  Timer? _refreshTimer;
  Timer? _goneTimer;
  Timer? _sharedTimer;

  @override
  void didUpdateWidget(OrvainCompactRowsBlock old) {
    super.didUpdateWidget(old);
    if (!identical(old.rows, widget.rows)) {
      _all = List.of(widget.rows ?? OrvainCompactRowsBlock.demoRows);
    }
  }

  @override
  void dispose() {
    _query.dispose();
    _refreshTimer?.cancel();
    _goneTimer?.cancel();
    _sharedTimer?.cancel();
    super.dispose();
  }

  String _plural(int n) => n == 1 ? '1 project' : '$n projects';

  String _sortName(OrvainCompactSortKey k) => switch (k) {
        OrvainCompactSortKey.name => 'project',
        OrvainCompactSortKey.due => 'deadline',
        OrvainCompactSortKey.owner => 'owner',
      };

  int _compare(OrvainCompactProject a, OrvainCompactProject b) {
    switch (_sortKey) {
      case OrvainCompactSortKey.name:
        return a.name.toLowerCase().compareTo(b.name.toLowerCase());
      case OrvainCompactSortKey.due:
        double k(OrvainCompactProject r) => r.due != null
            ? r.due!.millisecondsSinceEpoch.toDouble()
            : r.dueBlank == OrvainCompactBlank.none
                ? 9e15
                : 9e15 + 1;
        return k(a).compareTo(k(b));
      case OrvainCompactSortKey.owner:
        String k(OrvainCompactProject r) => r.owner != null
            ? r.owner!.toLowerCase()
            : r.ownerBlank == OrvainCompactBlank.none
                ? '\u{FFFF}1'
                : '\u{FFFF}2';
        return k(a).compareTo(k(b));
      case null:
        return 0;
    }
  }

  List<OrvainCompactProject> get _shown {
    final q = _query.text.trim().toLowerCase();
    final list = _all.where((r) {
      if (_tab == OrvainCompactTab.active && !r.active) return false;
      if (_tab == OrvainCompactTab.inactive && r.active) return false;
      if (q.isEmpty) return true;
      return '${r.name} ${r.description} ${r.owner ?? ''}'
          .toLowerCase()
          .contains(q);
    }).toList();
    if (_sortKey != null) {
      list.sort((a, b) => _asc ? _compare(a, b) : _compare(b, a));
    }
    return list;
  }

  void _emitSelection() => widget.onSelectionChange
      ?.call(_all.where((r) => _selected.contains(r.id)).toList());

  void _toggle(String id, List<OrvainCompactProject> shown) {
    final shift = HardwareKeyboard.instance.isShiftPressed;
    setState(() {
      final ids = shown.map((r) => r.id).toList();
      if (shift && _anchor != null && ids.contains(_anchor)) {
        final a = ids.indexOf(_anchor!);
        final b = ids.indexOf(id);
        final on = !_selected.contains(id);
        for (var i = math.min(a, b); i <= math.max(a, b); i++) {
          on ? _selected.add(ids[i]) : _selected.remove(ids[i]);
        }
      } else {
        _selected.contains(id) ? _selected.remove(id) : _selected.add(id);
      }
      _anchor = id;
    });
    _emitSelection();
  }

  void _toggleAll(List<OrvainCompactProject> shown) {
    setState(() {
      final all = shown.every((r) => _selected.contains(r.id));
      for (final r in shown) {
        all ? _selected.remove(r.id) : _selected.add(r.id);
      }
      _anchor = null;
    });
    _emitSelection();
  }

  void _sortBy(OrvainCompactSortKey key, {bool? asc}) {
    setState(() {
      if (asc != null) {
        _sortKey = key;
        _asc = asc;
      } else if (_sortKey == key) {
        _asc = !_asc;
      } else {
        _sortKey = key;
        _asc = true;
      }
    });
  }

  void _refresh() {
    if (_refreshing) return;
    widget.onRefresh?.call();
    setState(() => _refreshing = true);
    _refreshTimer = Timer(const Duration(milliseconds: 1100), () {
      if (mounted) setState(() => _refreshing = false);
    });
  }

  void _remove(List<String> ids) {
    final list = _all.where((r) => ids.contains(r.id)).toList();
    if (list.isEmpty) return;
    final at = list.map(_all.indexOf).toList();
    final label =
        list.length == 1 ? '“${list.first.name}”' : _plural(list.length);
    setState(() {
      _all = _all.where((r) => !ids.contains(r.id)).toList();
      _selected.removeAll(ids);
      _anchor = null;
      _gone = _Gone(list, at, label);
    });
    widget.onDelete?.call(list);
    _goneTimer?.cancel();
    _goneTimer = Timer(const Duration(seconds: 6), () {
      if (mounted) setState(() => _gone = null);
    });
  }

  void _undo() {
    final g = _gone;
    if (g == null) return;
    setState(() {
      final next = List.of(_all);
      for (var i = 0; i < g.list.length; i++) {
        next.insert(math.min(g.at[i], next.length), g.list[i]);
      }
      _all = next;
      _gone = null;
    });
    _goneTimer?.cancel();
    widget.onRestore?.call(g.list);
  }

  void _share(OrvainCompactProject r) {
    widget.onShare?.call(r);
    setState(() => _shared = r.id);
    _sharedTimer?.cancel();
    _sharedTimer = Timer(const Duration(milliseconds: 1600), () {
      if (mounted) setState(() => _shared = null);
    });
  }

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final shown = _shown;
    final counts = {
      OrvainCompactTab.all: _all.length,
      OrvainCompactTab.active: _all.where((r) => r.active).length,
      OrvainCompactTab.inactive: _all.where((r) => !r.active).length,
    };
    final q = _query.text.trim();
    final sub = _selected.isNotEmpty
        ? '${_selected.length} of ${_all.length} selected'
        : [
              _plural(shown.length),
              if (q.isNotEmpty) 'matching “$q”',
            ].join(' ') +
            (_sortKey != null ? ' · sorted by ${_sortName(_sortKey!)}' : '');
    final loading = widget.loading || _refreshing;
    final tri = shown.isEmpty
        ? false
        : shown.every((r) => _selected.contains(r.id))
            ? true
            : shown.any((r) => _selected.contains(r.id))
                ? null
                : false;

    return LayoutBuilder(builder: (context, box) {
      final wide = box.maxWidth >= 760;
      final tabs = OrvainSegmentedControl<OrvainCompactTab>(
        size: OrvainSegmentedSize.sm,
        value: _tab,
        segments: [
          for (final t in OrvainCompactTab.values)
            OrvainSegment(
              value: t,
              label: '${switch (t) {
                OrvainCompactTab.all => 'All',
                OrvainCompactTab.active => 'Active',
                OrvainCompactTab.inactive => 'Inactive',
              }} ${counts[t]}',
            ),
        ],
        onChanged: (t) => setState(() => _tab = t),
      );
      final search = OrvainTextField(
        controller: _query,
        size: OrvainFieldSize.sm,
        placeholder: 'Search projects',
        leading: const _Glyph(_G.search),
        textInputAction: TextInputAction.search,
        onChanged: (_) => setState(() {}),
      );
      final sortButton = OrvainContextPopoverAnchor(
        open: _sortOpen,
        onDismiss: () => setState(() => _sortOpen = false),
        align: OrvainPopoverAlign.end,
        popover: _SortMenu(
          current: _sortKey,
          asc: _asc,
          onPick: (k, asc) {
            setState(() => _sortOpen = false);
            _sortBy(k, asc: asc);
          },
        ),
        child: OrvainButton(
          label: _sortKey == null
              ? 'Sort'
              : '${_sortName(_sortKey!)[0].toUpperCase()}${_sortName(_sortKey!).substring(1)}',
          variant: OrvainButtonVariant.white,
          intent: OrvainButtonIntent.neutral,
          size: OrvainButtonSize.sm,
          pill: true,
          leading: const _Glyph(_G.sort),
          trailing: const _Glyph(_G.chevron),
          onPressed: () => setState(() => _sortOpen = !_sortOpen),
        ),
      );
      final refresh = OrvainButton.icon(
        icon: const _Glyph(_G.refresh),
        semanticLabel: 'Refresh',
        variant: OrvainButtonVariant.white,
        intent: OrvainButtonIntent.neutral,
        size: OrvainButtonSize.sm,
        pill: true,
        loading: _refreshing,
        onPressed: _refresh,
      );

      Widget body;
      if (widget.error) {
        body = OrvainDataStateView(
          state: OrvainDataBlockState.error,
          onAction: widget.onRetry,
          height: 240,
        );
      } else if (loading) {
        body = Padding(
          padding: const EdgeInsets.symmetric(vertical: OrvainSpacing.space2),
          child: Column(children: [
            for (var i = 0; i < 5; i++) _SkeletonRow(wide: wide),
          ]),
        );
      } else if (shown.isEmpty) {
        body = _empty(context, q);
      } else {
        body = Column(
          children: [
            for (var i = 0; i < shown.length; i++)
              _Row(
                key: ValueKey(shown[i].id),
                row: shown[i],
                wide: wide,
                last: i == shown.length - 1,
                selected: _selected.contains(shown[i].id),
                shared: _shared == shown[i].id,
                onToggle: () => _toggle(shown[i].id, shown),
                onDelete: () => _remove([shown[i].id]),
                onShare: () => _share(shown[i]),
              ),
          ],
        );
      }

      final hPad = wide ? OrvainSpacing.space8 : OrvainSpacing.space4;
      return OrvainCard(
        variant: OrvainCardVariant.elevated,
        radius: OrvainRadius.xxl,
        padding: EdgeInsets.zero,
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Padding(
              padding: EdgeInsets.fromLTRB(hPad, OrvainSpacing.space6, hPad, 0),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Semantics(
                    header: true,
                    child: Text(widget.title,
                        style: theme.text.h5
                            .copyWith(color: c.contentPrimary, fontSize: 20)),
                  ),
                  const SizedBox(height: 2),
                  Semantics(
                    liveRegion: true,
                    child: Text(sub,
                        style:
                            theme.text.bodyMd.copyWith(color: c.contentMuted)),
                  ),
                  const SizedBox(height: OrvainSpacing.space5),
                  if (wide)
                    Row(children: [
                      tabs,
                      const Spacer(),
                      SizedBox(width: 300, child: search),
                      const SizedBox(width: OrvainSpacing.space3),
                      sortButton,
                      const SizedBox(width: OrvainSpacing.space3),
                      refresh,
                    ])
                  else ...[
                    SingleChildScrollView(
                      scrollDirection: Axis.horizontal,
                      child: tabs,
                    ),
                    const SizedBox(height: OrvainSpacing.space3),
                    Row(children: [
                      Expanded(child: search),
                      const SizedBox(width: OrvainSpacing.space2),
                      refresh,
                    ]),
                    const SizedBox(height: OrvainSpacing.space3),
                    _SortChips(
                      current: _sortKey,
                      asc: _asc,
                      tri: tri,
                      onToggleAll:
                          shown.isEmpty ? null : () => _toggleAll(shown),
                      onSort: _sortBy,
                    ),
                  ],
                  const SizedBox(height: OrvainSpacing.space4),
                  if (wide)
                    _HeaderRow(
                      sortKey: _sortKey,
                      asc: _asc,
                      tri: tri,
                      onToggleAll:
                          shown.isEmpty ? null : () => _toggleAll(shown),
                      onSort: _sortBy,
                    ),
                  body,
                ],
              ),
            ),
            const SizedBox(height: OrvainSpacing.space2),
            _footer(context, hPad),
          ],
        ),
      );
    });
  }

  Widget _empty(BuildContext context, String q) {
    if (q.isNotEmpty) {
      return OrvainDataStateView(
        state: OrvainDataBlockState.empty,
        title: 'No projects match “$q”',
        description: 'Try another search, or clear it.',
        actionLabel: 'Clear search',
        onAction: () => setState(_query.clear),
        height: 240,
      );
    }
    if (_tab != OrvainCompactTab.all && _all.isNotEmpty) {
      return OrvainDataStateView(
        state: OrvainDataBlockState.empty,
        title: _tab == OrvainCompactTab.active
            ? 'No active projects'
            : 'No inactive projects',
        actionLabel: 'Show all',
        onAction: () => setState(() => _tab = OrvainCompactTab.all),
        height: 240,
      );
    }
    return const OrvainDataStateView(
      state: OrvainDataBlockState.empty,
      title: 'No projects yet',
      height: 240,
    );
  }

  Widget _footer(BuildContext context, double hPad) {
    final theme = context.orvain;
    final c = theme.colors;
    final selected = _all.where((r) => _selected.contains(r.id)).toList();
    if (selected.isNotEmpty) {
      return Container(
        margin:
            EdgeInsets.fromLTRB(hPad / 2, 0, hPad / 2, OrvainSpacing.space3),
        padding: const EdgeInsets.fromLTRB(OrvainSpacing.space4,
            OrvainSpacing.space2, OrvainSpacing.space2, OrvainSpacing.space2),
        decoration: BoxDecoration(
          color: c.surfaceInverse,
          borderRadius: BorderRadius.circular(OrvainRadius.full),
        ),
        child: Semantics(
          container: true,
          label: 'Selected projects',
          child: Row(children: [
            Expanded(
              child: Text('${selected.length} selected',
                  style: theme.text.labelSmMedium
                      .copyWith(color: c.contentInverted)),
            ),
            OrvainButton(
              label: 'Delete ${selected.length}',
              size: OrvainButtonSize.xs,
              intent: OrvainButtonIntent.error,
              pill: true,
              leading: const _Glyph(_G.trash),
              onPressed: () => _remove(selected.map((r) => r.id).toList()),
            ),
            const SizedBox(width: OrvainSpacing.space1),
            OrvainButton(
              label: 'Clear',
              size: OrvainButtonSize.xs,
              variant: OrvainButtonVariant.soft,
              pill: true,
              onPressed: () {
                setState(() => _selected.clear());
                _emitSelection();
              },
            ),
          ]),
        ),
      );
    }
    final gone = _gone;
    return Container(
      decoration: BoxDecoration(
        border: Border(top: BorderSide(color: c.borderMuted)),
      ),
      padding: EdgeInsets.fromLTRB(
          hPad, OrvainSpacing.space3, hPad / 2, OrvainSpacing.space3),
      constraints: const BoxConstraints(minHeight: 52),
      child: gone == null
          ? Align(
              alignment: AlignmentDirectional.centerStart,
              child: Text('Shift-click a box to select a range',
                  style: theme.text.bodySm.copyWith(color: c.contentMuted)),
            )
          : Semantics(
              liveRegion: true,
              child: Row(children: [
                Expanded(
                  child: Text('Deleted ${gone.label}',
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style:
                          theme.text.bodySm.copyWith(color: c.contentPrimary)),
                ),
                OrvainButton(
                  label: 'Undo',
                  size: OrvainButtonSize.xs,
                  variant: OrvainButtonVariant.soft,
                  pill: true,
                  onPressed: _undo,
                ),
              ]),
            ),
    );
  }
}

const _flex = [22, 20, 12, 16, 18];
const _checkW = 48.0;
const _actsW = 88.0;

class _HeaderRow extends StatelessWidget {
  const _HeaderRow({
    required this.sortKey,
    required this.asc,
    required this.tri,
    required this.onToggleAll,
    required this.onSort,
  });

  final OrvainCompactSortKey? sortKey;
  final bool asc;
  final bool? tri;
  final VoidCallback? onToggleAll;
  final void Function(OrvainCompactSortKey key) onSort;

  OrvainSortDirection _dir(OrvainCompactSortKey k) => sortKey != k
      ? OrvainSortDirection.none
      : asc
          ? OrvainSortDirection.ascending
          : OrvainSortDirection.descending;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    Widget passive(String s) => Text(s,
        maxLines: 1,
        overflow: TextOverflow.ellipsis,
        style: theme.text.labelSmMedium.copyWith(color: c.contentMuted));
    return SizedBox(
      height: 48,
      child: Row(children: [
        SizedBox(
          width: _checkW,
          child: Align(
            alignment: AlignmentDirectional.centerStart,
            child: Semantics(
              label: 'Select all shown',
              child: OrvainCheckbox(
                value: tri,
                onChanged: onToggleAll == null ? null : (_) => onToggleAll!(),
              ),
            ),
          ),
        ),
        Expanded(
          flex: _flex[0],
          child: Align(
            alignment: AlignmentDirectional.centerStart,
            child: OrvainTableSortHeader(
              label: 'Project',
              sort: _dir(OrvainCompactSortKey.name),
              bold: sortKey == OrvainCompactSortKey.name,
              onSort: () => onSort(OrvainCompactSortKey.name),
            ),
          ),
        ),
        Expanded(flex: _flex[1], child: passive('Description')),
        Expanded(flex: _flex[2], child: passive('Team')),
        Expanded(
          flex: _flex[3],
          child: Align(
            alignment: AlignmentDirectional.centerStart,
            child: OrvainTableSortHeader(
              label: 'Deadline',
              sort: _dir(OrvainCompactSortKey.due),
              bold: sortKey == OrvainCompactSortKey.due,
              onSort: () => onSort(OrvainCompactSortKey.due),
            ),
          ),
        ),
        Expanded(
          flex: _flex[4],
          child: Align(
            alignment: AlignmentDirectional.centerStart,
            child: OrvainTableSortHeader(
              label: 'Owner',
              sort: _dir(OrvainCompactSortKey.owner),
              bold: sortKey == OrvainCompactSortKey.owner,
              onSort: () => onSort(OrvainCompactSortKey.owner),
            ),
          ),
        ),
        const SizedBox(width: _actsW),
      ]),
    );
  }
}

class _SortChips extends StatelessWidget {
  const _SortChips({
    required this.current,
    required this.asc,
    required this.tri,
    required this.onToggleAll,
    required this.onSort,
  });

  final OrvainCompactSortKey? current;
  final bool asc;
  final bool? tri;
  final VoidCallback? onToggleAll;
  final void Function(OrvainCompactSortKey key) onSort;

  @override
  Widget build(BuildContext context) {
    const names = {
      OrvainCompactSortKey.name: 'Project',
      OrvainCompactSortKey.due: 'Deadline',
      OrvainCompactSortKey.owner: 'Owner',
    };
    return Row(children: [
      Semantics(
        label: 'Select all shown',
        child: OrvainCheckbox(
          value: tri,
          onChanged: onToggleAll == null ? null : (_) => onToggleAll!(),
        ),
      ),
      const SizedBox(width: OrvainSpacing.space3),
      Expanded(
        child: SingleChildScrollView(
          scrollDirection: Axis.horizontal,
          child: Row(children: [
            for (final e in names.entries) ...[
              OrvainTag(
                label: current == e.key
                    ? '${e.value} ${asc ? '↑' : '↓'}'
                    : e.value,
                size: OrvainTagSize.md,
                rounded: true,
                selected: current == e.key,
                onSelectedChange: (_) => onSort(e.key),
              ),
              const SizedBox(width: OrvainSpacing.space2),
            ],
          ]),
        ),
      ),
    ]);
  }
}

class _SortMenu extends StatelessWidget {
  const _SortMenu({
    required this.current,
    required this.asc,
    required this.onPick,
  });

  final OrvainCompactSortKey? current;
  final bool asc;
  final void Function(OrvainCompactSortKey key, bool asc) onPick;

  @override
  Widget build(BuildContext context) {
    final c = context.orvain.colors;
    const items = [
      (OrvainCompactSortKey.name, true, 'Project, A to Z'),
      (OrvainCompactSortKey.name, false, 'Project, Z to A'),
      (OrvainCompactSortKey.due, true, 'Deadline, soonest first'),
      (OrvainCompactSortKey.due, false, 'Deadline, latest first'),
      (OrvainCompactSortKey.owner, true, 'Owner, A to Z'),
      (OrvainCompactSortKey.owner, false, 'Owner, Z to A'),
    ];
    return Semantics(
      label: 'Sort',
      container: true,
      child: Container(
        width: 240,
        padding: const EdgeInsets.all(OrvainSpacing.space1p5),
        decoration: BoxDecoration(
          color: c.surfaceLight,
          borderRadius: BorderRadius.circular(OrvainRadius.lg),
          border: Border.all(color: c.borderMuted),
          boxShadow: context.orvain.shadows.soft,
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            for (final (k, a, label) in items)
              OrvainSelectOption(
                label: label,
                selected: current == k && asc == a,
                onPressed: () => onPick(k, a),
              ),
          ],
        ),
      ),
    );
  }
}

class _Row extends StatelessWidget {
  const _Row({
    super.key,
    required this.row,
    required this.wide,
    required this.last,
    required this.selected,
    required this.shared,
    required this.onToggle,
    required this.onDelete,
    required this.onShare,
  });

  final OrvainCompactProject row;
  final bool wide, last, selected, shared;
  final VoidCallback onToggle, onDelete, onShare;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final body = wide ? theme.text.bodyMd : theme.text.bodySm;
    final faint = theme.text.bodyXs.copyWith(color: c.contentMuted);
    Widget blank(OrvainCompactBlank b, String what) => Semantics(
          label: b == OrvainCompactBlank.none ? 'No $what' : '$what not set',
          excludeSemantics: true,
          child: b == OrvainCompactBlank.none
              ? Text('—', style: body.copyWith(color: c.contentMuted))
              : Text('Not set', style: faint),
        );
    Widget text(String s, TextStyle st) =>
        Text(s, maxLines: 1, overflow: TextOverflow.ellipsis, style: st);

    final due = row.due != null
        ? text(_date(row.due!), body.copyWith(color: c.contentPrimary))
        : blank(row.dueBlank, 'deadline');
    final owner = row.owner != null
        ? text(row.owner!, body.copyWith(color: c.contentPrimary))
        : blank(row.ownerBlank, 'owner');
    final team = '${row.team} ${row.team == 1 ? 'person' : 'people'}';
    final check = Semantics(
      label: 'Select ${row.name}',
      child: OrvainCheckbox(value: selected, onChanged: (_) => onToggle()),
    );
    final acts = Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        OrvainButton.icon(
          icon: const _Glyph(_G.trash),
          semanticLabel: 'Delete ${row.name}',
          variant: OrvainButtonVariant.quiet,
          size: OrvainButtonSize.xs,
          pill: true,
          onPressed: onDelete,
        ),
        OrvainButton.icon(
          icon: _Glyph(shared ? _G.check : _G.share),
          semanticLabel: shared ? 'Link copied' : 'Copy link to ${row.name}',
          variant: OrvainButtonVariant.quiet,
          size: OrvainButtonSize.xs,
          pill: true,
          onPressed: onShare,
        ),
      ],
    );
    final divider = BoxDecoration(
      color: selected ? c.surfaceSofter : null,
      border: last ? null : Border(bottom: BorderSide(color: c.borderMuted)),
    );

    if (!wide) {
      return Container(
        decoration: divider,
        padding: const EdgeInsets.symmetric(vertical: OrvainSpacing.space3),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Padding(padding: const EdgeInsets.only(top: 2), child: check),
            const SizedBox(width: OrvainSpacing.space3),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  text(
                      row.name,
                      theme.text.labelLMedium
                          .copyWith(color: c.contentPrimary)),
                  text(row.description,
                      theme.text.bodySm.copyWith(color: c.contentMuted)),
                  const SizedBox(height: OrvainSpacing.space1p5),
                  Wrap(
                    spacing: OrvainSpacing.space2,
                    runSpacing: 2,
                    crossAxisAlignment: WrapCrossAlignment.center,
                    children: [
                      Text(team,
                          style: theme.text.bodySm
                              .copyWith(color: c.contentSecondary)),
                      Text('·', style: faint),
                      due,
                      Text('·', style: faint),
                      owner,
                    ],
                  ),
                ],
              ),
            ),
            acts,
          ],
        ),
      );
    }
    return Container(
      height: 56,
      decoration: divider,
      child: Row(children: [
        SizedBox(
            width: _checkW,
            child: Align(
                alignment: AlignmentDirectional.centerStart, child: check)),
        Expanded(
          flex: _flex[0],
          child: Semantics(
            header: true,
            child: text(row.name,
                theme.text.labelLMedium.copyWith(color: c.contentPrimary)),
          ),
        ),
        Expanded(
            flex: _flex[1],
            child: text(row.description, body.copyWith(color: c.contentMuted))),
        Expanded(
            flex: _flex[2],
            child: text(team, body.copyWith(color: c.contentMuted))),
        Expanded(
            flex: _flex[3],
            child:
                Align(alignment: AlignmentDirectional.centerStart, child: due)),
        Expanded(
            flex: _flex[4],
            child: Align(
                alignment: AlignmentDirectional.centerStart, child: owner)),
        SizedBox(
            width: _actsW,
            child:
                Align(alignment: AlignmentDirectional.centerEnd, child: acts)),
      ]),
    );
  }
}

class _SkeletonRow extends StatelessWidget {
  const _SkeletonRow({required this.wide});

  final bool wide;

  @override
  Widget build(BuildContext context) {
    final c = context.orvain.colors;
    Widget bar(double w) => Container(
          height: 10,
          width: w,
          decoration: BoxDecoration(
            color: c.surfaceMutedStrong,
            borderRadius: BorderRadius.circular(OrvainRadius.full),
          ),
        );
    return Semantics(
      label: 'Loading',
      child: Container(
        height: wide ? 56 : 72,
        decoration: BoxDecoration(
            border: Border(bottom: BorderSide(color: c.borderMuted))),
        child: Row(children: [
          SizedBox(
              width: _checkW,
              child: Align(
                  alignment: AlignmentDirectional.centerStart, child: bar(18))),
          Expanded(
              child: Align(
                  alignment: AlignmentDirectional.centerStart,
                  child: bar(120))),
          if (wide) ...[
            Expanded(
                child: Align(
                    alignment: AlignmentDirectional.centerStart,
                    child: bar(100))),
            Expanded(
                child: Align(
                    alignment: AlignmentDirectional.centerStart,
                    child: bar(60))),
            Expanded(
                child: Align(
                    alignment: AlignmentDirectional.centerStart,
                    child: bar(80))),
          ],
        ]),
      ),
    );
  }
}

enum _G { search, sort, chevron, refresh, trash, share, check }

class _Glyph extends StatelessWidget {
  const _Glyph(this.glyph);

  final _G glyph;

  @override
  Widget build(BuildContext context) {
    final icon = IconTheme.of(context);
    final s = icon.size ?? 18;
    return SizedBox.square(
      dimension: s,
      child: CustomPaint(
        painter: _GlyphPainter(
          glyph,
          icon.color ??
              DefaultTextStyle.of(context).style.color ??
              context.orvain.colors.contentSecondary,
        ),
      ),
    );
  }
}

class _GlyphPainter extends CustomPainter {
  _GlyphPainter(this.glyph, this.color);

  final _G glyph;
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
    void line(double x1, double y1, double x2, double y2) =>
        canvas.drawLine(Offset(x1, y1), Offset(x2, y2), p);
    void poly(List<double> xy) {
      final path = Path()..moveTo(xy[0], xy[1]);
      for (var i = 2; i < xy.length; i += 2) {
        path.lineTo(xy[i], xy[i + 1]);
      }
      canvas.drawPath(path, p);
    }

    switch (glyph) {
      case _G.search:
        canvas.drawCircle(const Offset(9, 9), 5.5, p);
        line(13, 13, 16.5, 16.5);
      case _G.sort:
        line(7, 4, 7, 16);
        poly([4, 7, 7, 4, 10, 7]);
        line(13, 4, 13, 16);
        poly([10, 13, 13, 16, 16, 13]);
      case _G.chevron:
        poly([5.5, 8, 10, 12.5, 14.5, 8]);
      case _G.refresh:
        canvas.drawArc(
            Rect.fromCircle(center: const Offset(10, 10), radius: 6.5),
            -math.pi / 2 + 0.5,
            math.pi * 2 - 1.0,
            false,
            p);
        poly([11.5, 2.2, 13.5, 3.8, 11.8, 5.8]);
      case _G.trash:
        line(3.5, 5.5, 16.5, 5.5);
        poly([8, 5.5, 8, 3.5, 12, 3.5, 12, 5.5]);
        poly([5, 5.5, 6, 16.5, 14, 16.5, 15, 5.5]);
      case _G.share:
        poly([10, 12, 10, 3]);
        poly([6.5, 6.5, 10, 3, 13.5, 6.5]);
        poly([5, 10, 5, 16.5, 15, 16.5, 15, 10]);
      case _G.check:
        poly([4.5, 10.5, 8.5, 14.5, 15.5, 6]);
    }
  }

  @override
  bool shouldRepaint(_GlyphPainter old) =>
      old.glyph != glyph || old.color != color;
}
