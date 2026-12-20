import 'dart:async';

import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

import 'package:orvain_ui/orvain_ui.dart';

/// A country in an [OrvainPhoneSignInBlock]'s code menu.
@immutable
class OrvainPhoneCountry {
  /// A country with dial code [dial] (digits only, "44").
  const OrvainPhoneCountry({
    required this.code,
    required this.name,
    required this.dial,
    required this.groups,
    required this.example,
    this.short,
  });

  /// ISO 3166-1 alpha-2 code, lower case ("gb").
  final String code;

  /// The name ("United Kingdom").
  final String name;

  /// A shorter name for messages ("UK").
  final String? short;

  /// The dial code's digits ("44").
  final String dial;

  /// How the national number is grouped: `[4, 6]` writes "7400 123456".
  final List<int> groups;

  /// The national number the placeholder shows.
  final String example;

  /// How many digits a national number has.
  int get digits => groups.fold(0, (a, b) => a + b);

  /// Groups [raw] digits the way this country writes them.
  String format(String raw) {
    final out = <String>[];
    var i = 0;
    for (final n in groups) {
      if (i >= raw.length) break;
      out.add(raw.substring(i, (i + n).clamp(0, raw.length)));
      i += n;
    }
    if (i < raw.length) out.add(raw.substring(i));
    return out.join(' ');
  }
}

/// The countries the demo offers.
const List<OrvainPhoneCountry> orvainPhoneCountries = [
  OrvainPhoneCountry(
      code: 'us',
      name: 'United States',
      dial: '1',
      groups: [3, 3, 4],
      example: '415 555 0134'),
  OrvainPhoneCountry(
      code: 'gb',
      name: 'United Kingdom',
      short: 'UK',
      dial: '44',
      groups: [4, 6],
      example: '7400 123456'),
  OrvainPhoneCountry(
      code: 'ca',
      name: 'Canada',
      dial: '1',
      groups: [3, 3, 4],
      example: '604 555 0198'),
  OrvainPhoneCountry(
      code: 'fr',
      name: 'France',
      dial: '33',
      groups: [1, 2, 2, 2, 2],
      example: '6 12 34 56 78'),
  OrvainPhoneCountry(
      code: 'de',
      name: 'Germany',
      dial: '49',
      groups: [4, 7],
      example: '1512 3456789'),
  OrvainPhoneCountry(
      code: 'es',
      name: 'Spain',
      dial: '34',
      groups: [3, 3, 3],
      example: '612 345 678'),
  OrvainPhoneCountry(
      code: 'it',
      name: 'Italy',
      dial: '39',
      groups: [3, 3, 4],
      example: '312 345 6789'),
  OrvainPhoneCountry(
      code: 'nl',
      name: 'Netherlands',
      dial: '31',
      groups: [1, 8],
      example: '6 12345678'),
  OrvainPhoneCountry(
      code: 'ie',
      name: 'Ireland',
      dial: '353',
      groups: [2, 3, 4],
      example: '85 123 4567'),
  OrvainPhoneCountry(
      code: 'in',
      name: 'India',
      dial: '91',
      groups: [5, 5],
      example: '98765 43210'),
  OrvainPhoneCountry(
      code: 'jp',
      name: 'Japan',
      dial: '81',
      groups: [2, 4, 4],
      example: '90 1234 5678'),
  OrvainPhoneCountry(
      code: 'au',
      name: 'Australia',
      dial: '61',
      groups: [3, 3, 3],
      example: '412 345 678'),
];

/// How someone signed in with an [OrvainPhoneSignInBlock].
enum OrvainSignInMethod {
  /// Phone number and password, or a texted code.
  phone,

  /// A passkey.
  passkey,

  /// Google.
  google,

  /// Apple.
  apple,
}

/// Sign in with a phone number: the number with its country code, a
/// password with "Forgot password?" on its label row, a Sign in button that
/// is always live (it checks on press and marks what is missing), and
/// Passkey, Google and Apple. A wrong password ("password" in the demo)
/// keeps the typing and offers "Text me a code", which turns the number
/// field into six code cells. A success card closes the flow.
///
/// ```dart
/// OrvainPhoneSignInBlock(
///   onSignIn: (phone, password) async => api.signIn(phone, password),
///   onSignedIn: (how) => goHome(),
/// )
/// ```
class OrvainPhoneSignInBlock extends StatefulWidget {
  /// A phone sign-in card.
  const OrvainPhoneSignInBlock({
    super.key,
    this.name = 'Priya Raman',
    this.email = 'priya@orvain.dev',
    this.countries = orvainPhoneCountries,
    this.defaultCountry = 'gb',
    this.title = 'Sign in',
    this.subtitle = 'Welcome back. Use the number on your account.',
    this.logo,
    this.onSignIn,
    this.onVerifyCode,
    this.onProvider,
    this.onSignedIn,
    this.onForgotPassword,
    this.onCreateAccount,
    this.onTerms,
    this.onPrivacy,
    this.onContinue,
  });

  /// The person who signs in: the success card names them.
  final String name;

  /// Their email: the success card shows it after Google or Apple.
  final String email;

  /// The countries in the code menu.
  final List<OrvainPhoneCountry> countries;

  /// The [OrvainPhoneCountry.code] picked at the start.
  final String defaultCountry;

  /// The card title.
  final String title;

  /// The line under the title.
  final String subtitle;

  /// Replaces the drawn mark over the title.
  final Widget? logo;

  /// Checks a number ("+44 7400 123456") and password; return false for a
  /// wrong pair. Without it, the demo rejects the password "password".
  final Future<bool> Function(String phone, String password)? onSignIn;

  /// Checks a texted code; return false for a wrong one. Without it, the
  /// demo rejects "000000".
  final Future<bool> Function(String phone, String code)? onVerifyCode;

  /// Runs Passkey, Google or Apple sign-in; return false if it failed.
  /// Without it, the demo waits a moment and succeeds.
  final Future<bool> Function(OrvainSignInMethod method)? onProvider;

  /// Called once someone is signed in.
  final ValueChanged<OrvainSignInMethod>? onSignedIn;

  /// Called with the number a reset link goes to.
  final ValueChanged<String>? onForgotPassword;

  /// "Create an account" was pressed.
  final VoidCallback? onCreateAccount;

  /// The Terms link was pressed.
  final VoidCallback? onTerms;

  /// The Privacy policy link was pressed.
  final VoidCallback? onPrivacy;

  /// "Continue" on the success card was pressed.
  final VoidCallback? onContinue;

  @override
  State<OrvainPhoneSignInBlock> createState() => _OrvainPhoneSignInBlockState();
}

enum _Slot { none, reset, mismatch }

class _OrvainPhoneSignInBlockState extends State<OrvainPhoneSignInBlock> {
  late OrvainPhoneCountry _country = widget.countries.firstWhere(
    (c) => c.code == widget.defaultCountry,
    orElse: () => widget.countries.first,
  );
  final _phone = TextEditingController();
  final _password = TextEditingController();
  final _code = TextEditingController();
  final _phoneFocus = FocusNode();
  final _passwordFocus = FocusNode();
  bool _menu = false;
  bool _codeStep = false;
  bool _show = false;
  bool _busy = false;
  bool _checking = false;
  bool _codeWrong = false;
  int _shake = 0;
  OrvainSignInMethod? _provider;
  OrvainSignInMethod? _won;
  String? _phoneErr;
  String? _passwordErr;
  _Slot _slot = _Slot.none;
  String _said = '';

  @override
  void dispose() {
    _phone.dispose();
    _password.dispose();
    _code.dispose();
    _phoneFocus.dispose();
    _passwordFocus.dispose();
    super.dispose();
  }

  String get _digits => _phone.text.replaceAll(RegExp(r'\D'), '');
  String get _dial => '+${_country.dial}';
  String get _number => '$_dial ${_country.format(_digits)}';

  String? _checkPhone() {
    if (_digits.isEmpty) return 'Enter your phone number.';
    if (_digits.length != _country.digits) {
      final where =
          _country.short == null ? _country.name : 'the ${_country.short}';
      return 'Numbers in $where have ${_country.digits} digits after $_dial.';
    }
    return null;
  }

  void _say(String s) => setState(() => _said = s);

  void _win(OrvainSignInMethod how) {
    setState(() => _won = how);
    _say('You are signed in');
    widget.onSignedIn?.call(how);
  }

  void _forgot() {
    final e = _checkPhone();
    if (e != null) {
      setState(() => _phoneErr =
          'Enter your number first, so we know where to send the link.');
      _phoneFocus.requestFocus();
      _say('Enter your phone number first, so we know where to send the link.');
      return;
    }
    setState(() => _slot = _Slot.reset);
    widget.onForgotPassword?.call(_number);
  }

  Future<void> _submit() async {
    if (_busy) return;
    final pe = _checkPhone();
    final we = _password.text.isEmpty ? 'Enter your password.' : null;
    setState(() {
      _phoneErr = pe;
      _passwordErr = we;
    });
    if (pe != null || we != null) {
      (pe != null ? _phoneFocus : _passwordFocus).requestFocus();
      _say('Check the highlighted fields.');
      return;
    }
    setState(() => _busy = true);
    final ok = widget.onSignIn != null
        ? await widget.onSignIn!(_number, _password.text)
        : await Future<bool>.delayed(const Duration(milliseconds: 900),
            () => _password.text.toLowerCase() != 'password');
    if (!mounted) return;
    setState(() => _busy = false);
    if (!ok) {
      setState(() => _slot = _Slot.mismatch);
      _passwordFocus.requestFocus();
      _password.selection =
          TextSelection(baseOffset: 0, extentOffset: _password.text.length);
      _say('That number and password do not match');
      return;
    }
    _win(OrvainSignInMethod.phone);
  }

  Future<void> _verify(String code) async {
    setState(() {
      _checking = true;
      _codeWrong = false;
    });
    final ok = widget.onVerifyCode != null
        ? await widget.onVerifyCode!(_number, code)
        : await Future<bool>.delayed(
            const Duration(milliseconds: 900), () => code != '000000');
    if (!mounted) return;
    setState(() => _checking = false);
    if (!ok) {
      setState(() {
        _codeWrong = true;
        _shake++;
      });
      _say('That code is not right. Check the message and try again.');
      return;
    }
    _win(OrvainSignInMethod.phone);
  }

  Future<void> _useProvider(OrvainSignInMethod m) async {
    if (_provider != null) return;
    setState(() => _provider = m);
    _say(m == OrvainSignInMethod.passkey
        ? 'Waiting for your passkey'
        : 'Opening ${_providerName(m)}');
    final ok = widget.onProvider != null
        ? await widget.onProvider!(m)
        : await Future<bool>.delayed(
            const Duration(milliseconds: 1400), () => true);
    if (!mounted) return;
    setState(() => _provider = null);
    if (ok) _win(m);
  }

  String _providerName(OrvainSignInMethod m) => switch (m) {
        OrvainSignInMethod.passkey => 'Passkey',
        OrvainSignInMethod.google => 'Google',
        OrvainSignInMethod.apple => 'Apple',
        OrvainSignInMethod.phone => 'your phone',
      };

  void _again() {
    _phone.clear();
    _password.clear();
    _code.clear();
    setState(() {
      _won = null;
      _codeStep = false;
      _slot = _Slot.none;
      _phoneErr = null;
      _passwordErr = null;
      _codeWrong = false;
      _show = false;
    });
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted) _phoneFocus.requestFocus();
    });
  }

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    return LayoutBuilder(builder: (context, box) {
      final narrow = box.maxWidth < 440;
      final pad = narrow ? OrvainSpacing.space4 : OrvainSpacing.space10 + 8;
      return Center(
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 480),
          child: Container(
            padding: EdgeInsets.symmetric(
                horizontal: pad,
                vertical:
                    narrow ? OrvainSpacing.space6 : OrvainSpacing.space12),
            decoration: BoxDecoration(
              color: c.surfaceLight,
              borderRadius: BorderRadius.circular(OrvainRadius.xxl),
              border: Border.all(
                  color: c.borderSubtle, width: OrvainBorderWidth.sm),
              boxShadow: theme.shadows.soft,
            ),
            child: AnimatedSwitcher(
              duration: still ? Duration.zero : OrvainMotion.durationBase,
              child: _won != null ? _done(theme) : _form(theme, narrow),
            ),
          ),
        ),
      );
    });
  }

  Widget _head(OrvainThemeData theme) {
    final c = theme.colors;
    return Column(
      children: [
        widget.logo ??
            Container(
              width: 48,
              height: 48,
              alignment: Alignment.center,
              decoration: BoxDecoration(
                color: c.surfaceLight,
                borderRadius: BorderRadius.circular(OrvainRadius.lg),
                border: Border.all(color: c.borderSubtle),
                boxShadow: theme.shadows.soft,
              ),
              child: CustomPaint(
                size: const Size.square(26),
                painter: _MarkPainter(c.contentPrimary),
              ),
            ),
        const SizedBox(height: OrvainSpacing.space5),
        Semantics(
          header: true,
          child: Text(
            widget.title,
            textAlign: TextAlign.center,
            style: theme.text.h4.copyWith(
              fontSize: 24,
              fontWeight: FontWeight.w600,
              color: c.contentPrimary,
            ),
          ),
        ),
        const SizedBox(height: OrvainSpacing.space2),
        Text(
          widget.subtitle,
          textAlign: TextAlign.center,
          style: theme.text.bodySm.copyWith(
            fontSize: 15,
            fontWeight: FontWeight.w500,
            color: c.contentSecondary,
          ),
        ),
      ],
    );
  }

  Widget _form(OrvainThemeData theme, bool narrow) {
    final c = theme.colors;
    final small = theme.text.bodySm.copyWith(
      fontSize: 14,
      fontWeight: FontWeight.w500,
      color: c.contentSecondary,
    );
    return Column(
      key: const ValueKey('form'),
      crossAxisAlignment: CrossAxisAlignment.stretch,
      mainAxisSize: MainAxisSize.min,
      children: [
        _head(theme),
        const SizedBox(height: OrvainSpacing.space8),
        if (_codeStep) _codeField(theme) else _phoneField(theme),
        const SizedBox(height: OrvainSpacing.space5),
        _passwordField(theme),
        AnimatedSize(
          duration: (MediaQuery.maybeDisableAnimationsOf(context) ?? false)
              ? Duration.zero
              : OrvainMotion.durationBase,
          curve: OrvainMotion.standard,
          child: _slotWidget(),
        ),
        const SizedBox(height: OrvainSpacing.space8),
        OrvainButton(
          label: _busy ? 'Signing in' : 'Sign in',
          intent: OrvainButtonIntent.neutral,
          size: OrvainButtonSize.md,
          expand: true,
          loading: _busy,
          onPressed: _submit,
        ),
        const SizedBox(height: OrvainSpacing.space6),
        const OrvainContentDivider(
          type: OrvainContentDividerType.centerLabel,
          label: 'or',
        ),
        const SizedBox(height: OrvainSpacing.space6),
        _providers(narrow),
        const SizedBox(height: OrvainSpacing.space6),
        Wrap(
          alignment: WrapAlignment.center,
          crossAxisAlignment: WrapCrossAlignment.center,
          spacing: OrvainSpacing.space1,
          children: [
            Text('New here?', style: small.copyWith(fontSize: 15)),
            OrvainLink(
              label: 'Create an account',
              fontSize: 15,
              onPressed: widget.onCreateAccount ??
                  () => _say('This would open Sign up'),
            ),
          ],
        ),
        const SizedBox(height: OrvainSpacing.space4),
        Wrap(
          alignment: WrapAlignment.center,
          crossAxisAlignment: WrapCrossAlignment.center,
          spacing: 4,
          children: [
            Text('By continuing you agree to the', style: small),
            OrvainLink(
              label: 'Terms',
              tone: OrvainLinkTone.muted,
              fontSize: 14,
              onPressed: widget.onTerms ?? () {},
            ),
            Text('and', style: small),
            OrvainLink(
              label: 'Privacy policy',
              tone: OrvainLinkTone.muted,
              fontSize: 14,
              onPressed: widget.onPrivacy ?? () {},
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
    );
  }

  Widget _phoneField(OrvainThemeData theme) {
    final c = theme.colors;
    final label = theme.text.labelMdMedium.copyWith(
      fontSize: 15,
      fontWeight: FontWeight.w500,
      color: c.contentPrimary,
    );
    final countryButton = OrvainInteractive(
      onPressed: () => setState(() => _menu = !_menu),
      semanticLabel: 'Country code: ${_country.name} $_dial',
      builder: (context, states) => OrvainFocusRing(
        visible: states.contains(WidgetState.focused),
        color: c.focusRing,
        radius: OrvainRadius.md,
        child: Container(
          padding: const EdgeInsetsDirectional.only(end: OrvainSpacing.space3),
          decoration: BoxDecoration(
            border: BorderDirectional(
                end: BorderSide(color: c.borderSubtle, width: 1)),
          ),
          child: Row(
            mainAxisSize: MainAxisSize.min,
            spacing: OrvainSpacing.space2,
            children: [
              _CountryDisc(_country.code),
              Text(_dial, style: label.copyWith(fontSize: 16)),
              AnimatedRotation(
                turns: _menu ? 0.5 : 0,
                duration: OrvainMotion.durationFast,
                child: CustomPaint(
                  size: const Size.square(16),
                  painter: _ChevronPainter(c.contentPrimary),
                ),
              ),
            ],
          ),
        ),
      ),
    );
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      mainAxisSize: MainAxisSize.min,
      spacing: OrvainSpacing.space2,
      children: [
        Text('Phone number', style: label),
        OrvainTextField(
          controller: _phone,
          focusNode: _phoneFocus,
          size: OrvainFieldSize.lg,
          placeholder: _country.example,
          leading: countryButton,
          keyboardType: TextInputType.phone,
          autofillHints: const [AutofillHints.telephoneNumberNational],
          textInputAction: TextInputAction.next,
          state: _phoneErr == null
              ? OrvainFieldState.none
              : OrvainFieldState.error,
          message: _phoneErr,
          inputFormatters: [_GroupFormatter(_country)],
          onChanged: (_) {
            if (_phoneErr != null && _checkPhone() == null) {
              setState(() => _phoneErr = null);
            }
          },
          onSubmitted: (_) => _passwordFocus.requestFocus(),
        ),
        if (_menu)
          Container(
            constraints: const BoxConstraints(maxHeight: 264),
            decoration: BoxDecoration(
              color: c.surfaceLight,
              borderRadius: BorderRadius.circular(OrvainRadius.xl),
              border: Border.all(color: c.borderSubtle),
              boxShadow: theme.shadows.soft,
            ),
            child: SingleChildScrollView(
              padding: const EdgeInsets.all(OrvainSpacing.space1),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  for (final k in widget.countries)
                    OrvainSelectOption(
                      label: k.name,
                      subLabel: '+${k.dial}',
                      icon: _CountryDisc(k.code),
                      selected: k == _country,
                      onPressed: () {
                        setState(() {
                          _country = k;
                          _menu = false;
                          _phone.text = k.format(_digits);
                        });
                        _phoneFocus.requestFocus();
                      },
                    ),
                ],
              ),
            ),
          ),
      ],
    );
  }

  Widget _codeField(OrvainThemeData theme) {
    // Six 48px cells and their gaps need 328; a narrower card scales them.
    const need = 6 * 48.0 + 5 * 8;
    return LayoutBuilder(builder: (context, box) {
      final otp = _otp();
      if (box.maxWidth >= need) return otp;
      return FittedBox(
        fit: BoxFit.scaleDown,
        alignment: AlignmentDirectional.centerStart,
        child: SizedBox(width: need, child: otp),
      );
    });
  }

  Widget _otp() {
    return OrvainOtpInput(
      controller: _code,
      size: OrvainOtpSize.md,
      label: '6-digit code',
      hint: 'Enter the code we sent to $_number',
      message: _codeWrong
          ? 'That code is not right. Check the message and try again.'
          : _checking
              ? 'Checking the code…'
              : 'Any six digits work here; 000000 shows the error.',
      error: _codeWrong,
      busy: _checking,
      shake: _shake,
      autofocus: true,
      onChanged: (_) {
        if (_codeWrong) setState(() => _codeWrong = false);
      },
      onCompleted: _verify,
    );
  }

  Widget _passwordField(OrvainThemeData theme) {
    final c = theme.colors;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      mainAxisSize: MainAxisSize.min,
      spacing: OrvainSpacing.space2,
      children: [
        Row(
          children: [
            Expanded(
              child: Text(
                'Password',
                style: theme.text.labelMdMedium.copyWith(
                  fontSize: 15,
                  fontWeight: FontWeight.w500,
                  color: c.contentPrimary,
                ),
              ),
            ),
            OrvainLink(
              label: 'Forgot password?',
              tone: OrvainLinkTone.muted,
              fontSize: 15,
              onPressed: _forgot,
            ),
          ],
        ),
        OrvainTextField(
          controller: _password,
          focusNode: _passwordFocus,
          size: OrvainFieldSize.lg,
          placeholder: 'Enter your password',
          obscureText: !_show,
          autofillHints: const [AutofillHints.password],
          textInputAction: TextInputAction.done,
          state: _passwordErr == null
              ? OrvainFieldState.none
              : OrvainFieldState.error,
          message: _passwordErr,
          trailing: OrvainInteractive(
            onPressed: () => setState(() => _show = !_show),
            semanticLabel: _show ? 'Hide password' : 'Show password',
            builder: (context, states) => OrvainFocusRing(
              visible: states.contains(WidgetState.focused),
              color: c.focusRing,
              radius: 14,
              child: SizedBox.square(
                dimension: 28,
                child: Center(
                  child: CustomPaint(
                    size: const Size.square(20),
                    painter: _EyePainter(c.contentSecondary, crossed: _show),
                  ),
                ),
              ),
            ),
          ),
          onChanged: (v) {
            if (_slot != _Slot.none || (_passwordErr != null && v.isNotEmpty)) {
              setState(() {
                _slot = _Slot.none;
                if (v.isNotEmpty) _passwordErr = null;
              });
            }
          },
          onSubmitted: (_) => _submit(),
        ),
      ],
    );
  }

  Widget _slotWidget() {
    switch (_slot) {
      case _Slot.none:
        return const SizedBox(width: double.infinity);
      case _Slot.reset:
        return Padding(
          padding: const EdgeInsets.only(top: OrvainSpacing.space4),
          child: OrvainAlert(
            live: true,
            title: 'Reset link sent',
            body: 'We texted a link to $_number. It works for 15 minutes.',
          ),
        );
      case _Slot.mismatch:
        return Padding(
          padding: const EdgeInsets.only(top: OrvainSpacing.space4),
          child: OrvainAlert(
            live: true,
            intent: OrvainAlertIntent.error,
            title: 'That number and password do not match',
            body: 'Your typing is kept. Try again, or sign in with a code '
                'instead.',
            actions: [
              OrvainButton(
                label: 'Text me a code',
                variant: OrvainButtonVariant.secondary,
                intent: OrvainButtonIntent.neutral,
                size: OrvainButtonSize.xs,
                pill: true,
                onPressed: () => setState(() {
                  _slot = _Slot.none;
                  _codeStep = true;
                }),
              ),
            ],
          ),
        );
    }
  }

  Widget _providers(bool narrow) {
    Widget button(OrvainSignInMethod m) => OrvainButton(
          label: _providerName(m),
          variant: OrvainButtonVariant.soft,
          size: OrvainButtonSize.md,
          expand: true,
          loading: _provider == m,
          leading: CustomPaint(
            size: const Size.square(20),
            painter: _ProviderPainter(m, context.orvain.colors.contentPrimary),
          ),
          onPressed: _provider == null || _provider == m
              ? () => _useProvider(m)
              : null,
        );
    const ms = [
      OrvainSignInMethod.passkey,
      OrvainSignInMethod.google,
      OrvainSignInMethod.apple,
    ];
    return Semantics(
      label: 'Sign in another way',
      explicitChildNodes: true,
      child: narrow
          ? Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              spacing: OrvainSpacing.space2,
              children: [for (final m in ms) button(m)],
            )
          : Row(
              spacing: OrvainSpacing.space3,
              children: [for (final m in ms) Expanded(child: button(m))],
            ),
    );
  }

  Widget _done(OrvainThemeData theme) {
    final c = theme.colors;
    final how = _won!;
    final viaPhone = how == OrvainSignInMethod.phone;
    return Column(
      key: const ValueKey('done'),
      crossAxisAlignment: CrossAxisAlignment.stretch,
      mainAxisSize: MainAxisSize.min,
      spacing: OrvainSpacing.space5,
      children: [
        Center(
          child: Container(
            width: 56,
            height: 56,
            alignment: Alignment.center,
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              color: c.successSurfaceTint,
            ),
            child: OrvainGlyphIcon(OrvainGlyph.check,
                size: 28, color: c.successContentDefault),
          ),
        ),
        Semantics(
          header: true,
          liveRegion: true,
          child: Text(
            'You are signed in',
            textAlign: TextAlign.center,
            style: theme.text.h4.copyWith(
              fontSize: 24,
              fontWeight: FontWeight.w600,
              color: c.contentPrimary,
            ),
          ),
        ),
        Text(
          viaPhone
              ? 'Welcome back. This device is now trusted.'
              : 'Signed in with ${_providerName(how)}. This device is now '
                  'trusted.',
          textAlign: TextAlign.center,
          style: theme.text.bodySm.copyWith(
            fontSize: 15,
            fontWeight: FontWeight.w500,
            color: c.contentSecondary,
          ),
        ),
        Container(
          padding: const EdgeInsets.all(OrvainSpacing.space3),
          decoration: BoxDecoration(
            color: c.surfaceSofter,
            borderRadius: BorderRadius.circular(OrvainRadius.lg),
          ),
          child: Row(
            spacing: OrvainSpacing.space3,
            children: [
              OrvainAvatar(name: widget.name, size: 40),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(widget.name,
                        style: theme.text.labelMdMedium.copyWith(
                          fontWeight: FontWeight.w600,
                          color: c.contentPrimary,
                        )),
                    Text(viaPhone ? _number : widget.email,
                        style: theme.text.bodyXs.copyWith(
                          fontSize: 13,
                          color: c.contentSecondary,
                        )),
                  ],
                ),
              ),
            ],
          ),
        ),
        OrvainButton(
          label: 'Continue',
          intent: OrvainButtonIntent.neutral,
          size: OrvainButtonSize.md,
          expand: true,
          autofocus: true,
          onPressed: widget.onContinue ?? () {},
        ),
        OrvainButton(
          label: 'Start over',
          variant: OrvainButtonVariant.quiet,
          intent: OrvainButtonIntent.neutral,
          size: OrvainButtonSize.sm,
          onPressed: _again,
        ),
      ],
    );
  }
}

/// Keeps digits only and groups them the way [country] writes numbers.
class _GroupFormatter extends TextInputFormatter {
  _GroupFormatter(this.country);
  final OrvainPhoneCountry country;

  @override
  TextEditingValue formatEditUpdate(
      TextEditingValue oldValue, TextEditingValue newValue) {
    var digits = newValue.text.replaceAll(RegExp(r'\D'), '');
    // A pasted "+44 7400…" or "07400…" keeps the national digits.
    if (newValue.text.trim().startsWith('+') &&
        digits.startsWith(country.dial)) {
      digits = digits.substring(country.dial.length);
    }
    if (digits.length > country.digits && digits.startsWith('0')) {
      digits = digits.substring(1);
    }
    if (digits.length > country.digits) {
      digits = digits.substring(0, country.digits);
    }
    final text = country.format(digits);
    return TextEditingValue(
      text: text,
      selection: TextSelection.collapsed(offset: text.length),
    );
  }
}

/// A round chip with the country's letters, standing in for a flag.
class _CountryDisc extends StatelessWidget {
  const _CountryDisc(this.code);
  final String code;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    return ExcludeSemantics(
      child: Container(
        width: 24,
        height: 24,
        alignment: Alignment.center,
        decoration: BoxDecoration(
          shape: BoxShape.circle,
          color: c.surfaceMuted,
          border: Border.all(color: c.borderSubtle, width: 0.5),
        ),
        child: Text(
          code.toUpperCase(),
          style: theme.text.labelSmSemiBold.copyWith(
            fontSize: 9,
            fontWeight: FontWeight.w700,
            height: 1,
            color: c.contentSecondary,
          ),
        ),
      ),
    );
  }
}

Paint _stroke(Color color, [double w = 1.6]) => Paint()
  ..color = color
  ..style = PaintingStyle.stroke
  ..strokeWidth = w
  ..strokeCap = StrokeCap.round
  ..strokeJoin = StrokeJoin.round;

class _ChevronPainter extends CustomPainter {
  _ChevronPainter(this.color);
  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    final s = size.width / 20;
    canvas.scale(s, s);
    canvas.drawPath(
        Path()
          ..moveTo(5.5, 8)
          ..lineTo(10, 12.5)
          ..lineTo(14.5, 8),
        _stroke(color, 1.8));
  }

  @override
  bool shouldRepaint(_ChevronPainter old) => old.color != color;
}

class _EyePainter extends CustomPainter {
  _EyePainter(this.color, {required this.crossed});
  final Color color;
  final bool crossed;

  @override
  void paint(Canvas canvas, Size size) {
    final s = size.width / 20;
    canvas.scale(s, s);
    final p = _stroke(color, 1.5);
    canvas.drawPath(
        Path()
          ..moveTo(2.5, 10)
          ..quadraticBezierTo(10, 1.5, 17.5, 10)
          ..quadraticBezierTo(10, 18.5, 2.5, 10),
        p);
    canvas.drawCircle(const Offset(10, 10), 2.6, p);
    if (crossed) {
      canvas.drawLine(const Offset(4, 3.5), const Offset(16, 16.5), p);
    }
  }

  @override
  bool shouldRepaint(_EyePainter old) =>
      old.color != color || old.crossed != crossed;
}

/// A simple two-stroke mark standing in for the product logo.
class _MarkPainter extends CustomPainter {
  _MarkPainter(this.color);
  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    final s = size.width / 20;
    canvas.scale(s, s);
    final p = _stroke(color, 3.2);
    canvas.drawPath(
        Path()
          ..moveTo(4.5, 5)
          ..lineTo(14.5, 5)
          ..lineTo(7, 11),
        p);
    canvas.drawPath(
        Path()
          ..moveTo(3.5, 15.5)
          ..quadraticBezierTo(10, 9.5, 16.5, 15.5),
        p);
  }

  @override
  bool shouldRepaint(_MarkPainter old) => old.color != color;
}

/// Passkey, Google and Apple marks, drawn in one ink.
class _ProviderPainter extends CustomPainter {
  _ProviderPainter(this.method, this.color);
  final OrvainSignInMethod method;
  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    final s = size.width / 20;
    canvas.scale(s, s);
    final p = _stroke(color, 1.5);
    switch (method) {
      case OrvainSignInMethod.passkey:
      case OrvainSignInMethod.phone:
        // Fingerprint arcs.
        for (final r in [2.5, 5.0, 7.5]) {
          canvas.drawArc(
              Rect.fromCircle(center: const Offset(10, 11), radius: r),
              3.4,
              2.6,
              false,
              p);
        }
        canvas.drawLine(const Offset(10, 11), const Offset(10, 17), p);
        canvas.drawLine(const Offset(5, 11), const Offset(5, 16), p);
        canvas.drawLine(const Offset(15, 11), const Offset(15, 16), p);
      case OrvainSignInMethod.google:
        final r = Rect.fromCircle(center: const Offset(10, 10), radius: 7);
        canvas.drawArc(r, 0.15, 5.6, false, _stroke(color, 2.4));
        canvas.drawLine(
            const Offset(10.5, 10), const Offset(17, 10), _stroke(color, 2.4));
      case OrvainSignInMethod.apple:
        final fill = Paint()..color = color;
        canvas.drawPath(
            Path()
              ..moveTo(10, 6.5)
              ..cubicTo(8, 5, 4, 5.5, 4, 10)
              ..cubicTo(4, 14, 6.5, 17.5, 8, 17.5)
              ..cubicTo(9, 17.5, 9.3, 17, 10, 17)
              ..cubicTo(10.7, 17, 11, 17.5, 12, 17.5)
              ..cubicTo(13.5, 17.5, 16, 14, 16, 10)
              ..cubicTo(16, 5.5, 12, 5, 10, 6.5)
              ..close(),
            fill);
        canvas.drawPath(
            Path()
              ..moveTo(10, 6)
              ..quadraticBezierTo(10.2, 3, 13, 2.5)
              ..quadraticBezierTo(12.8, 5.5, 10, 6)
              ..close(),
            fill);
    }
  }

  @override
  bool shouldRepaint(_ProviderPainter old) =>
      old.method != method || old.color != color;
}
