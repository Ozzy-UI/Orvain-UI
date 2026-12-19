import 'package:flutter/widgets.dart';

import '../generated/foundations.g.dart';
import 'field_hint_text.dart';
import 'field_label.dart';

/// Groups `OrvainRadio`s under one title and one selected value.
///
/// Every radio inside whose `value` has the same type reads the selection,
/// the change callback and the disabled, read-only and error flags from the
/// group.
///
/// ```dart
/// OrvainRadioGroup<String>(
///   label: 'Notifications',
///   description: 'You can change this later.',
///   value: channel,
///   onChanged: (v) => setState(() => channel = v),
///   children: const [
///     OrvainRadio(value: 'email', label: 'Email me'),
///     OrvainRadio(value: 'sms', label: 'Text me'),
///   ],
/// )
/// ```
class OrvainRadioGroup<T> extends StatelessWidget {
  /// A group of radios.
  const OrvainRadioGroup({
    super.key,
    required this.label,
    required this.value,
    required this.onChanged,
    required this.children,
    this.hideLabel = false,
    this.description,
    this.errorText,
    this.invalid = false,
    this.required = false,
    this.optional = false,
    this.direction = Axis.vertical,
    this.enabled = true,
    this.readOnly = false,
  });

  /// The group's title, also its name for screen readers.
  final String label;

  /// Keeps [label] for screen readers but hides it.
  final bool hideLabel;

  /// A quieter line under the title.
  final String? description;

  /// An error line under the radios. Marks every radio as invalid.
  final String? errorText;

  /// Error rings on every radio, without a message.
  final bool invalid;

  /// Shows a red asterisk after the title.
  final bool required;

  /// Shows a muted "(Optional)" after the title. Ignored when [required].
  final bool optional;

  /// The selected value, or null when none is chosen.
  final T? value;

  /// Called with the value of the radio the user chooses. Null disables the
  /// group.
  final ValueChanged<T>? onChanged;

  /// Stacks the radios down (default) or across, wrapping when narrow.
  final Axis direction;

  /// When false, every radio is disabled.
  final bool enabled;

  /// Every radio stays focusable but the choice never changes.
  final bool readOnly;

  /// The radios.
  final List<Widget> children;

  @override
  Widget build(BuildContext context) {
    final on = enabled && onChanged != null;
    final header = OrvainFieldLabel(
      label: label,
      required: required,
      optional: optional,
      hint: description,
      enabled: on,
    );
    final items = direction == Axis.vertical
        ? Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            mainAxisSize: MainAxisSize.min,
            spacing: OrvainSpacing.space3,
            children: children,
          )
        : Wrap(
            crossAxisAlignment: WrapCrossAlignment.center,
            spacing: OrvainSpacing.space4,
            runSpacing: OrvainSpacing.space3,
            children: children,
          );

    return Semantics(
      container: true,
      explicitChildNodes: true,
      label: label,
      child: OrvainRadioGroupScope<T>(
        value: value,
        onChanged: on ? onChanged : null,
        readOnly: readOnly,
        invalid: invalid || errorText != null,
        required: required,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          mainAxisSize: MainAxisSize.min,
          spacing: OrvainSpacing.space2,
          children: [
            if (hideLabel)
              const SizedBox.shrink()
            else
              ExcludeSemantics(child: header),
            items,
            if (errorText != null)
              OrvainFieldHintText(
                state: OrvainHintState.error,
                hint: errorText,
              ),
          ],
        ),
      ),
    );
  }
}

/// Passes an [OrvainRadioGroup]'s state down to its radios. Read it with
/// [OrvainRadioGroupScope.maybeOf].
class OrvainRadioGroupScope<T> extends InheritedWidget {
  /// Shares the group state with [child].
  const OrvainRadioGroupScope({
    super.key,
    required this.value,
    required this.onChanged,
    required this.readOnly,
    required this.invalid,
    required this.required,
    required super.child,
  });

  /// The selected value.
  final T? value;

  /// Called with the chosen value; null when the group is disabled.
  final ValueChanged<T>? onChanged;

  /// Whether the choice is locked.
  final bool readOnly;

  /// Whether the radios draw the error ring.
  final bool invalid;

  /// Whether a choice is required.
  final bool required;

  /// The nearest group whose values are of type [T], if any.
  static OrvainRadioGroupScope<T>? maybeOf<T>(BuildContext context) =>
      context.dependOnInheritedWidgetOfExactType<OrvainRadioGroupScope<T>>();

  @override
  bool updateShouldNotify(OrvainRadioGroupScope<T> old) =>
      old.value != value ||
      old.onChanged != onChanged ||
      old.readOnly != readOnly ||
      old.invalid != invalid ||
      old.required != required;
}
