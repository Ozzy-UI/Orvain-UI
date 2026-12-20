import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

import 'package:orvain_ui/orvain_ui.dart';

/// One card of an [OrvainRadioCardChoiceBlock]: a face, a name, an optional
/// role line and badge, and a description.
@immutable
class OrvainRadioCardOption {
  /// A card that stands for [value].
  const OrvainRadioCardOption({
    required this.value,
    required this.label,
    required this.description,
    this.role,
    this.badge,
    this.initials,
    this.image,
  });

  /// The value the card selects.
  final String value;

  /// The bold title, usually a name.
  final String label;

  /// The muted line under the title, such as a job title.
  final String? role;

  /// A small brand badge after the title, such as "New".
  final String? badge;

  /// The text under the title.
  final String description;

  /// Initials for the face when there is no [image].
  final String? initials;

  /// A picture for the face.
  final ImageProvider? image;
}

/// The cards [OrvainRadioCardChoiceBlock] shows by default: a teammate and
/// "keep it with me".
const List<OrvainRadioCardOption> orvainRadioCardChoiceDemo = [
  OrvainRadioCardOption(
    value: 'amelia',
    label: 'Amelia Lawson',
    role: 'Head of design',
    badge: 'New',
    description:
        'Hands off approvals while you are away, for this project only.',
  ),
  OrvainRadioCardOption(
    value: 'me',
    label: 'Keep approvals with me',
    description: 'Requests wait until you are back.',
    initials: 'SR',
  ),
];

/// Radio cards: big cards that behave like one radio group (picking one
/// releases the other). One tab stop; the arrow keys move and select.
///
/// ```dart
/// OrvainRadioCardChoiceBlock(
///   onChanged: (v) => setState(() => cover = v),
/// )
/// ```
class OrvainRadioCardChoiceBlock extends StatefulWidget {
  /// A group of radio cards.
  const OrvainRadioCardChoiceBlock({
    super.key,
    this.options = orvainRadioCardChoiceDemo,
    this.initialValue = 'me',
    this.value,
    this.label = 'Who covers your approvals while you are away',
    this.onChanged,
  });

  /// The cards.
  final List<OrvainRadioCardOption> options;

  /// The card chosen at the start (when [value] is null).
  final String? initialValue;

  /// The chosen card, when the parent keeps the choice.
  final String? value;

  /// Names the group for screen readers.
  final String label;

  /// Called with the value of the card that was picked.
  final ValueChanged<String>? onChanged;

  @override
  State<OrvainRadioCardChoiceBlock> createState() =>
      _OrvainRadioCardChoiceBlockState();
}

class _OrvainRadioCardChoiceBlockState
    extends State<OrvainRadioCardChoiceBlock> {
  late String? _value = widget.value ?? widget.initialValue;
  final List<FocusNode> _nodes = [];
  String _said = '';

  String? get _current => widget.value ?? _value;

  void _syncNodes() {
    while (_nodes.length < widget.options.length) {
      _nodes.add(FocusNode());
    }
    while (_nodes.length > widget.options.length) {
      _nodes.removeLast().dispose();
    }
    final sel = widget.options.indexWhere((o) => o.value == _current);
    for (var i = 0; i < _nodes.length; i++) {
      // One tab stop: the chosen card, or the first when none is chosen.
      _nodes[i].skipTraversal = sel < 0 ? i != 0 : i != sel;
    }
  }

  @override
  void dispose() {
    for (final n in _nodes) {
      n.dispose();
    }
    super.dispose();
  }

  void _pick(int i) {
    final o = widget.options[i];
    setState(() {
      _value = o.value;
      _said = '${o.label} selected';
    });
    widget.onChanged?.call(o.value);
  }

  void _move(int delta) {
    if (widget.options.isEmpty) return;
    final at = widget.options.indexWhere((o) => o.value == _current);
    final n = widget.options.length;
    final next = ((at < 0 ? 0 : at + delta) % n + n) % n;
    _pick(next);
    _nodes[next].requestFocus();
  }

  @override
  Widget build(BuildContext context) {
    _syncNodes();
    return CallbackShortcuts(
      bindings: {
        const SingleActivator(LogicalKeyboardKey.arrowDown): () => _move(1),
        const SingleActivator(LogicalKeyboardKey.arrowRight): () => _move(1),
        const SingleActivator(LogicalKeyboardKey.arrowUp): () => _move(-1),
        const SingleActivator(LogicalKeyboardKey.arrowLeft): () => _move(-1),
      },
      child: Semantics(
        container: true,
        label: widget.label,
        explicitChildNodes: true,
        child: Stack(
          children: [
            Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              mainAxisSize: MainAxisSize.min,
              spacing: OrvainSpacing.space3,
              children: [
                for (var i = 0; i < widget.options.length; i++)
                  _RadioCard(
                    option: widget.options[i],
                    checked: widget.options[i].value == _current,
                    focusNode: _nodes[i],
                    onPressed: () {
                      _pick(i);
                      _nodes[i].requestFocus();
                    },
                  ),
              ],
            ),
            if (_said.isNotEmpty)
              Semantics(
                liveRegion: true,
                label: _said,
                child: const SizedBox.shrink(),
              ),
          ],
        ),
      ),
    );
  }
}

class _RadioCard extends StatelessWidget {
  const _RadioCard({
    required this.option,
    required this.checked,
    required this.focusNode,
    required this.onPressed,
  });

  final OrvainRadioCardOption option;
  final bool checked;
  final FocusNode focusNode;
  final VoidCallback onPressed;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    final o = option;
    return Semantics(
      inMutuallyExclusiveGroup: true,
      child: OrvainInteractive(
        onPressed: onPressed,
        focusNode: focusNode,
        isButton: false,
        checked: checked,
        semanticLabel:
            [o.label, o.role, o.description].whereType<String>().join(', '),
        builder: (context, states) {
          final hovered = states.contains(WidgetState.hovered);
          final pressed = states.contains(WidgetState.pressed);
          final focused = states.contains(WidgetState.focused);
          final bg = checked
              ? c.surfaceSofter
              : hovered
                  ? c.surfaceSofter
                  : c.surfaceLight;
          final card = AnimatedScale(
            scale: pressed && !still ? 0.99 : 1,
            duration: still ? Duration.zero : OrvainMotion.durationFast,
            curve: OrvainMotion.standard,
            child: AnimatedContainer(
              duration: still ? Duration.zero : OrvainMotion.durationFast,
              curve: OrvainMotion.standard,
              padding: const EdgeInsets.symmetric(
                  horizontal: OrvainSpacing.space6,
                  vertical: OrvainSpacing.space5),
              decoration: BoxDecoration(
                color: bg,
                borderRadius: BorderRadius.circular(OrvainRadius.xl),
                border: Border.all(
                  color: checked ? c.borderSubtle : const Color(0x00000000),
                  width: OrvainBorderWidth.sm,
                ),
                boxShadow: checked ? null : theme.shadows.soft,
              ),
              child: ExcludeSemantics(
                child: Row(
                  spacing: OrvainSpacing.space4,
                  children: [
                    OrvainAvatar(
                      name: o.label,
                      initials: o.initials,
                      image: o.image,
                      size: 44,
                    ),
                    Expanded(child: _copy(theme)),
                    IgnorePointer(
                      child: ExcludeFocus(
                        child: OrvainRadio<bool>(
                          value: true,
                          groupValue: checked,
                          onChanged: (_) {},
                          brand: true,
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            ),
          );
          return OrvainFocusRing(
            visible: focused,
            color: c.focusRing,
            radius: OrvainRadius.xl,
            child: card,
          );
        },
      ),
    );
  }

  Widget _copy(OrvainThemeData theme) {
    final c = theme.colors;
    final o = option;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      mainAxisSize: MainAxisSize.min,
      spacing: 2,
      children: [
        Wrap(
          spacing: OrvainSpacing.space2,
          runSpacing: OrvainSpacing.space1,
          crossAxisAlignment: WrapCrossAlignment.center,
          children: [
            Text(
              o.label,
              style: theme.text.labelMdMedium.copyWith(
                fontSize: o.role == null ? 15 : 16,
                fontWeight: FontWeight.w600,
                height: 1.35,
                color: c.contentPrimary,
              ),
            ),
            if (o.badge != null)
              OrvainBadge(label: o.badge!, size: OrvainBadgeSize.sm),
          ],
        ),
        if (o.role != null)
          Text(
            o.role!,
            style: theme.text.bodySm.copyWith(
              fontSize: 13,
              fontWeight: FontWeight.w500,
              color: c.contentMuted,
            ),
          ),
        Text(
          o.description,
          style: theme.text.bodySm.copyWith(
            fontSize: 15,
            height: 1.5,
            fontWeight: FontWeight.w500,
            color: c.contentSecondary,
          ),
        ),
      ],
    );
  }
}
