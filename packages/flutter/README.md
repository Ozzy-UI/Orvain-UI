# orvain

[Orvain UI](https://orvain.dev) for Flutter: the same colours, spacing, corner
radius, soft shadow, text styles and motion as the Orvain React and Vue
libraries, in light and dark, and the first ten components built on them.

[Website](https://orvain.dev) · [Docs](https://orvain.dev/docs) · [Icons for Flutter](https://pub.dev/packages/orvain_icons)

Every value is generated from `@orvain/tokens`, so web and Flutter never drift apart.
Works with any Flutter app: Material, Cupertino or plain widgets. The components
are built from plain widgets, with no Material dependency.

## Install

```bash
flutter pub add orvain
```

## Use it

### Any app

Wrap your app (or one screen) in `OrvainTheme`, then read the theme with
`context.orvain`:

```dart
import 'package:orvain/orvain.dart';

OrvainTheme(
  data: OrvainThemeData.light, // or OrvainThemeData.dark
  child: MyApp(),
);

// Anywhere below it:
final o = context.orvain;
Container(
  padding: const EdgeInsets.all(OrvainSpacing.space4),
  decoration: BoxDecoration(
    color: o.colors.surfaceRaised,
    borderRadius: BorderRadius.circular(OrvainRadius.xlPlus),
    border: Border.all(color: o.colors.borderSubtle),
    boxShadow: o.shadows.soft,
  ),
  child: Text('Project Atlas', style: o.text.labelMdBold),
);
```

Without an `OrvainTheme` above it, `context.orvain` follows the phone's light or
dark setting.

### Material apps

```dart
import 'package:orvain/material.dart';

MaterialApp(
  theme: OrvainThemeData.light.toMaterialTheme(),
  darkTheme: OrvainThemeData.dark.toMaterialTheme(),
  home: const MyHome(),
);
```

`toMaterialTheme()` maps the Orvain colours onto the Material colour scheme and
sets the page colour, the text styles and the hairline divider.

## Components

Button, text field, checkbox, switch, segmented control, badge, card, avatar,
dialog and toast. They follow the Orvain web look: pill shapes, hairline
borders, one soft shadow and calm motion. Each one has hover, press, keyboard
focus and disabled states, follows light and dark, and turns its animation off
when the phone asks for reduced motion.

```dart
OrvainButton(label: 'Save', onPressed: save)

OrvainButton(
  label: 'Delete',
  variant: OrvainButtonVariant.secondary,
  intent: OrvainButtonIntent.error,
  onPressed: delete,
)

OrvainTextField(
  label: 'Email',
  placeholder: 'you@example.com',
  keyboardType: TextInputType.emailAddress,
  onChanged: (v) => email = v,
)

OrvainCheckbox(value: agreed, label: 'I agree', onChanged: (v) => setState(() => agreed = v))

OrvainSwitch(value: wifi, label: 'Wi-Fi', onChanged: (v) => setState(() => wifi = v))

OrvainSegmentedControl<String>(
  value: view,
  onChanged: (v) => setState(() => view = v),
  segments: const [
    OrvainSegment(value: 'day', label: 'Day'),
    OrvainSegment(value: 'week', label: 'Week'),
  ],
)

OrvainBadge(label: 'Paid', intent: OrvainBadgeIntent.success)

OrvainCard(onPressed: open, child: Text('Plan: Pro'))

OrvainAvatar(name: 'Ada Lovelace', presence: OrvainPresence.online)

showOrvainDialog(
  context: context,
  builder: (context) => OrvainDialog(
    title: 'Delete project?',
    tone: OrvainDialogTone.error,
    actions: [/* buttons */],
  ),
);

OrvainToast.show(context, title: 'Saved', intent: OrvainToastIntent.success);
```

| Component | Options |
|---|---|
| `OrvainButton`, `OrvainButton.icon` | variants primary, secondary, tertiary, soft, quiet, white; intents brand, neutral, success, warning, error; sizes xxs to xl (default md, 48 high); pill, loading, leading and trailing icons |
| `OrvainTextField` | label, placeholder, message, error and success states, leading and trailing widgets, sizes xs to lg (default md, 44 high), password, read-only |
| `OrvainCheckbox` | checked, unchecked or partly checked; label and description; brand fill; invalid |
| `OrvainSwitch` | grey or brand; md or sm; label |
| `OrvainSegmentedControl` | text or icon segments; sliding pill; sm, md, lg; full width |
| `OrvainBadge` | six intents; tint, fill, lighter, outline; four sizes; icon |
| `OrvainCard` | bordered, elevated, soft, flat, ink; tappable; selected |
| `OrvainAvatar` | picture or initials; any size; four tones; presence dot |
| `OrvainDialog` | title, description, status tile, scrolling body, actions; closes on Escape or a tap outside |
| `OrvainToast` | info, success, warning, error; action button; timer that pauses on hover; up to five at once |

Run the example app to see them all, in light and dark side by side:

```bash
cd example && flutter run
```

## Foundations

| Part | Example | Light and dark |
|---|---|---|
| Colour roles (surface, content, border, overlay, focus, brand, success, warning, error) | `context.orvain.colors.surfaceSofter` | Yes |
| The soft shadow | `context.orvain.shadows.soft` | Yes |
| Text styles (26 styles; phone, tablet and desktop sizes) | `context.orvain.text.h2` | |
| Spacing | `OrvainSpacing.space4` (16) | |
| Corner radius | `OrvainRadius.lg` (12), `OrvainRadius.full` (pill) | |
| Border widths | `OrvainBorderWidth.sm` (1, the hairline) | |
| Motion | `OrvainMotion.durationBase`, `OrvainMotion.standard` | |
| Breakpoints | `OrvainBreakpoints.tabletMin` (768) | |

Tablet or desktop text sizes:

```dart
OrvainThemeData.light.copyWith(text: OrvainTextStyles.desktop)
```

Your own brand colour:

```dart
OrvainThemeData.light.copyWith(
  colors: OrvainColors.light.copyWith(brandSurfaceBase: const Color(0xFF7C3AED)),
)
```

## Typeface

For the intended look, add Satoshi from Fontshare (free). This package does not
include it: the font's licence does not allow handing the font file to others,
so each app adds it itself. Without it, everything works and renders in the
platform font.

1. Download Satoshi from [fontshare.com/fonts/satoshi](https://www.fontshare.com/fonts/satoshi).
2. Copy the `.otf` files you need into your app, for example `fonts/`.
3. Register them in your app's `pubspec.yaml` under the family name `Satoshi`:

```yaml
flutter:
  fonts:
    - family: Satoshi
      fonts:
        - asset: fonts/Satoshi-Regular.otf
          weight: 400
        - asset: fonts/Satoshi-Medium.otf
          weight: 500
        - asset: fonts/Satoshi-Bold.otf
          weight: 700
        - asset: fonts/Satoshi-Black.otf
          weight: 900
```

Check the font's licence at [fontshare.com](https://www.fontshare.com) for your use.

## Licence

The foundations are MIT. The components are under the Orvain UI Free Components
Licence: free in personal and commercial apps; you may not resell them or
publish them as your own UI kit. Both are in [LICENSE](LICENSE).
