# orvain

[Orvain UI](https://orvain.dev) foundations for Flutter: the same colours, spacing,
corner radius, soft shadow, text styles and motion as the Orvain React and Vue
libraries, in light and dark.

[Website](https://orvain.dev) · [Docs](https://orvain.dev/docs) · [Icons for Flutter](https://pub.dev/packages/orvain_icons)

Every value is generated from `@orvain/tokens`, so web and Flutter never drift apart.
Works with any Flutter app: Material, Cupertino or plain widgets.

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

## What's inside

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

MIT. See [LICENSE](LICENSE).
