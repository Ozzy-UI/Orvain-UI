// ignore: deprecated_member_use
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:orvain_ui/material.dart';

void main() {
  group('tokens match @orvain/tokens', () {
    test('colour roles, light and dark', () {
      expect(OrvainColors.light.surfacePage, const Color(0xFFF6F6F7));
      expect(OrvainColors.light.surfaceSofter, const Color(0xFFF8F8F9));
      expect(OrvainColors.light.contentPrimary, const Color(0xFF2A2A2A));
      expect(OrvainColors.light.brandSurfaceBase, const Color(0xFF005CF8));
      expect(OrvainColors.dark.surfacePage, const Color(0xFF0B0B0C));
      expect(OrvainColors.dark.contentPrimary, const Color(0xFFFCFCFC));
      expect(OrvainColors.dark.surfaceSofter, const Color(0xFF1A1A1C));
    });

    test('scales', () {
      expect(OrvainSpacing.space4, 16);
      expect(OrvainSpacing.space0p5, 2);
      expect(OrvainRadius.lg, 12);
      expect(OrvainRadius.full, 9999);
      expect(OrvainBorderWidth.sm, 1);
      expect(OrvainMotion.durationBase, const Duration(milliseconds: 250));
      expect(OrvainMotion.standard, const Cubic(0.22, 1, 0.36, 1));
    });

    test('text styles: Satoshi, letter spacing in pixels', () {
      final h2 = OrvainTextStyles.mobile.h2;
      expect(h2.fontFamily, 'Satoshi');
      expect(h2.fontSize, 32);
      expect(h2.fontWeight, FontWeight.w700);
      expect(h2.letterSpacing, closeTo(-0.32, 0.001));
      expect(OrvainTextStyles.desktop.h2.fontSize, greaterThan(h2.fontSize!));
    });

    test('one soft shadow, two layers', () {
      expect(OrvainShadows.light.soft, hasLength(2));
      expect(OrvainShadows.light.soft.last.offset, const Offset(0, 8));
      expect(OrvainShadows.light.soft.last.spreadRadius, -8);
    });
  });

  group('OrvainTheme', () {
    test('light and dark', () {
      expect(OrvainThemeData.light.brightness, Brightness.light);
      expect(OrvainThemeData.dark.colors, same(OrvainColors.dark));
      expect(
          OrvainThemeData.light
              .lerp(OrvainThemeData.dark, 1)
              .colors
              .surfacePage,
          OrvainColors.dark.surfacePage);
    });

    testWidgets('context.orvain reads the nearest OrvainTheme', (tester) async {
      late OrvainThemeData data;
      await tester.pumpWidget(OrvainTheme(
        data: OrvainThemeData.dark,
        child: Builder(builder: (context) {
          data = context.orvain;
          return const SizedBox();
        }),
      ));
      expect(data.colors.surfacePage, OrvainColors.dark.surfacePage);
    });

    testWidgets('without OrvainTheme, follows the phone setting',
        (tester) async {
      tester.platformDispatcher.platformBrightnessTestValue = Brightness.dark;
      addTearDown(tester.platformDispatcher.clearPlatformBrightnessTestValue);
      late OrvainThemeData data;
      await tester.pumpWidget(MediaQuery.fromView(
        view: tester.view,
        child: Builder(builder: (context) {
          data = context.orvain;
          return const SizedBox();
        }),
      ));
      expect(data.brightness, Brightness.dark);
    });

    test('Material theme', () {
      final light = OrvainThemeData.light.toMaterialTheme();
      final dark = OrvainThemeData.dark.toMaterialTheme();
      expect(light.scaffoldBackgroundColor, OrvainColors.light.surfacePage);
      expect(dark.scaffoldBackgroundColor, OrvainColors.dark.surfacePage);
      expect(dark.brightness, Brightness.dark);
      expect(light.colorScheme.primary, OrvainColors.light.brandSurfaceBase);
      expect(
          light.textTheme.bodyMedium!.color, OrvainColors.light.contentPrimary);
    });
  });
}
