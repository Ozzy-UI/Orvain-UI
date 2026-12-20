import 'dart:math' as math;

import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:orvain_ui/orvain_ui.dart';

/// The tint of a menu row's icon square in an [OrvainMarketingNavbarBlock].
enum OrvainNavbarTone {
  /// Blue.
  brand,

  /// Violet.
  violet,

  /// Green.
  success,

  /// Orange.
  warning,
}

/// The glyphs a navbar menu row can show.
enum OrvainNavbarIcon {
  /// A grid of four squares.
  grid,

  /// A star.
  star,

  /// A drop.
  drop,

  /// Two overlapping swatches.
  swatch,

  /// A pen nib.
  pen,

  /// Two stacked pages.
  copy,

  /// An open book.
  book,

  /// A route between two points.
  route,

  /// A clock.
  clock,

  /// A speech bubble.
  chat,

  /// One person.
  user,

  /// Two people.
  users,
}

/// One row of a navbar menu panel.
@immutable
class OrvainNavbarRow {
  /// A row titled [title].
  const OrvainNavbarRow({
    required this.title,
    required this.icon,
    this.description,
    this.tone = OrvainNavbarTone.brand,
    this.isNew = false,
  });

  /// The row's name.
  final String title;

  /// The quiet line under it.
  final String? description;

  /// The glyph in its square.
  final OrvainNavbarIcon icon;

  /// The square's tint.
  final OrvainNavbarTone tone;

  /// Shows a "New" badge beside the title.
  final bool isNew;
}

/// A labelled column of rows in the Products panel.
@immutable
class OrvainNavbarColumn {
  /// A column headed [label].
  const OrvainNavbarColumn({required this.label, required this.rows});

  /// The small heading.
  final String label;

  /// The rows.
  final List<OrvainNavbarRow> rows;
}

/// An article card in the Resources panel.
@immutable
class OrvainNavbarArticle {
  /// An article titled [title].
  const OrvainNavbarArticle({required this.title, required this.meta});

  /// The headline.
  final String title;

  /// Reading time and date.
  final String meta;
}

/// A plan in the Pricing panel.
@immutable
class OrvainNavbarPlan {
  /// A plan titled [title].
  const OrvainNavbarPlan({
    required this.title,
    required this.icon,
    required this.monthly,
    required this.yearly,
    required this.features,
    this.current = false,
    this.perSeat = false,
  });

  /// The plan's name.
  final String title;

  /// Its glyph.
  final OrvainNavbarIcon icon;

  /// Price per month, billed monthly. 0 is free.
  final int monthly;

  /// Price per month, billed yearly.
  final int yearly;

  /// Its ticks.
  final List<String> features;

  /// Marks the plan the visitor is on.
  final bool current;

  /// The price is per seat.
  final bool perSeat;
}

/// Everything an [OrvainMarketingNavbarBlock] says.
@immutable
class OrvainNavbarContent {
  /// The demo content unless given.
  const OrvainNavbarContent({
    this.brandName = 'Orvain UI',
    this.home = 'Home',
    this.products = 'Products',
    this.resources = 'Resources',
    this.pricing = 'Pricing',
    this.login = 'Log in',
    this.signup = 'Sign up',
    this.userName = 'Ethan Brooks',
    this.userEmail = 'ethan@northwind.dev',
    this.productColumns = const [
      OrvainNavbarColumn(label: 'Build', rows: [
        OrvainNavbarRow(
            icon: OrvainNavbarIcon.grid,
            title: 'Blocks',
            description: '212 page sections, responsive'),
        OrvainNavbarRow(
            icon: OrvainNavbarIcon.star,
            title: 'Icons',
            description: '1,400 glyphs on one 20px grid',
            isNew: true),
        OrvainNavbarRow(
            icon: OrvainNavbarIcon.drop,
            title: 'Tokens',
            description: 'Colour, type and spacing as one source'),
      ]),
      OrvainNavbarColumn(label: 'Design', rows: [
        OrvainNavbarRow(
            icon: OrvainNavbarIcon.swatch,
            tone: OrvainNavbarTone.violet,
            title: 'Themes',
            description: 'Light, dark and your own palette'),
        OrvainNavbarRow(
            icon: OrvainNavbarIcon.pen,
            tone: OrvainNavbarTone.violet,
            title: 'Figma library',
            description: 'The file every block is drawn from',
            isNew: true),
        OrvainNavbarRow(
            icon: OrvainNavbarIcon.copy,
            tone: OrvainNavbarTone.violet,
            title: 'Templates',
            description: 'Whole pages, ready to fork'),
      ]),
    ],
    this.release = 'Latest release v2.4 · 3 days ago',
    this.articles = const [
      OrvainNavbarArticle(
          title: 'Ship a first screen in an afternoon',
          meta: '6 min read · 4 Nov'),
      OrvainNavbarArticle(
          title: 'How the Figma file and the code stay in step',
          meta: '9 min read · 29 Oct'),
    ],
    this.learnLabel = 'Learn',
    this.links = const [
      OrvainNavbarRow(
          icon: OrvainNavbarIcon.book,
          title: 'Documentation',
          description: 'Every prop, slot and token'),
      OrvainNavbarRow(
          icon: OrvainNavbarIcon.route,
          tone: OrvainNavbarTone.violet,
          title: 'Guides',
          description: 'Migrations, theming, accessibility'),
      OrvainNavbarRow(
          icon: OrvainNavbarIcon.clock,
          tone: OrvainNavbarTone.success,
          title: 'Changelog',
          description: 'Every release and what it breaks'),
      OrvainNavbarRow(
          icon: OrvainNavbarIcon.chat,
          tone: OrvainNavbarTone.warning,
          title: 'Community',
          description: 'A shared Slack with the maintainers'),
    ],
    this.plansLabel = 'Plans',
    this.monthlyLabel = 'Monthly',
    this.yearlyLabel = 'Yearly',
    this.saveLabel = '−20%',
    this.currentLabel = 'Current',
    this.freeLabel = 'Free',
    this.monthLabel = 'per month',
    this.seatMonthLabel = 'per seat / month',
    this.compareLabel = 'Compare every plan',
    this.plans = const [
      OrvainNavbarPlan(
          icon: OrvainNavbarIcon.user,
          title: 'Free',
          monthly: 0,
          yearly: 0,
          features: ['Every free block', 'Community support']),
      OrvainNavbarPlan(
          icon: OrvainNavbarIcon.star,
          title: 'Pro',
          monthly: 24,
          yearly: 19,
          features: ['All 212 blocks', 'The Figma file'],
          current: true),
      OrvainNavbarPlan(
          icon: OrvainNavbarIcon.users,
          title: 'Team',
          monthly: 59,
          yearly: 48,
          features: ['Pro for five seats', 'Shared tokens'],
          perSeat: true),
    ],
    this.footer = const ['Changelog', 'All systems normal', 'Docs'],
  });

  /// The name beside the mark.
  final String brandName;

  /// The Home link.
  final String home;

  /// The Products menu.
  final String products;

  /// The Resources menu.
  final String resources;

  /// The Pricing menu.
  final String pricing;

  /// The Log in button.
  final String login;

  /// The Sign up button.
  final String signup;

  /// The signed-in person.
  final String userName;

  /// The signed-in person's email.
  final String userEmail;

  /// The Products panel.
  final List<OrvainNavbarColumn> productColumns;

  /// The line at the top of the Resources panel.
  final String release;

  /// The Resources panel's articles.
  final List<OrvainNavbarArticle> articles;

  /// The heading over [links].
  final String learnLabel;

  /// The Resources panel's links.
  final List<OrvainNavbarRow> links;

  /// The Pricing panel's heading.
  final String plansLabel;

  /// The billing switch's monthly side.
  final String monthlyLabel;

  /// The billing switch's yearly side.
  final String yearlyLabel;

  /// The saving shown beside [yearlyLabel].
  final String saveLabel;

  /// The badge on the current plan.
  final String currentLabel;

  /// The price of a free plan.
  final String freeLabel;

  /// After a plan's price.
  final String monthLabel;

  /// After a per-seat plan's price.
  final String seatMonthLabel;

  /// The Pricing panel's link.
  final String compareLabel;

  /// The Pricing panel's plans.
  final List<OrvainNavbarPlan> plans;

  /// The quiet links along a panel's foot.
  final List<String> footer;
}

/// Marketing navbar, refined: a white bar with the brand, Home and three
/// menus (Products, Resources, Pricing) that open one shared panel under
/// the bar, and Log in / Sign up (an account chip once signed in). On a
/// phone the links fold into a menu button that opens a floating sheet with
/// the same rows in sections.
///
/// ```dart
/// OrvainMarketingNavbarBlock(
///   onNavigate: (label) => router.go(label),
///   onSignedInChange: (signedIn) => setState(() => _in = signedIn),
/// )
/// ```
class OrvainMarketingNavbarBlock extends StatefulWidget {
  /// The bar with the demo content unless given.
  const OrvainMarketingNavbarBlock({
    super.key,
    this.content = const OrvainNavbarContent(),
    this.defaultSignedIn = false,
    this.onNavigate,
    this.onSignedInChange,
    this.showPage = true,
    this.height = 560,
    this.menuLabel = 'Menu',
    this.openMenuLabel = 'Open menu',
    this.closeMenuLabel = 'Close menu',
    this.signOutLabel = 'Sign out',
  });

  /// Everything the bar says.
  final OrvainNavbarContent content;

  /// Starts signed in.
  final bool defaultSignedIn;

  /// A link or menu row was chosen, with its label.
  final ValueChanged<String>? onNavigate;

  /// The visitor signed in or out.
  final ValueChanged<bool>? onSignedInChange;

  /// Draws the grey placeholder page under the bar. Without it the block is
  /// as tall as the bar (panels then float over what is below).
  final bool showPage;

  /// The block's height with [showPage].
  final double height;

  /// Names the phone sheet.
  final String menuLabel;

  /// The menu button's name while the sheet is closed.
  final String openMenuLabel;

  /// The sheet's × name.
  final String closeMenuLabel;

  /// The account menu's sign out.
  final String signOutLabel;

  @override
  State<OrvainMarketingNavbarBlock> createState() =>
      _OrvainMarketingNavbarBlockState();
}

enum _Menu { products, resources, pricing, account }

class _OrvainMarketingNavbarBlockState
    extends State<OrvainMarketingNavbarBlock> {
  late bool _signed = widget.defaultSignedIn;
  late String _current = widget.content.home;
  _Menu? _open;
  bool _yearly = true;

  OrvainNavbarContent get _c => widget.content;

  void _go(String label) {
    setState(() {
      _open = null;
      if (label == _c.home) _current = label;
    });
    widget.onNavigate?.call(label);
  }

  void _toggle(_Menu menu) =>
      setState(() => _open = _open == menu ? null : menu);

  void _setSigned(bool v) {
    setState(() {
      _signed = v;
      _open = null;
    });
    widget.onSignedInChange?.call(v);
  }

  Future<void> _openSheet() async {
    setState(() => _open = null);
    final colors = context.orvain.colors;
    final result =
        await Navigator.of(context, rootNavigator: true).push<String>(
      _SheetRoute(
        theme: OrvainTheme.of(context),
        barrierColor: colors.overlayMedium,
        barrierLabel: widget.closeMenuLabel,
        builder: (context) => _NavSheet(
          content: _c,
          signed: _signed,
          label: widget.menuLabel,
          closeLabel: widget.closeMenuLabel,
          signOutLabel: widget.signOutLabel,
          yearly: _yearly,
        ),
      ),
    );
    if (!mounted || result == null) return;
    if (result == _signInResult) {
      _setSigned(true);
    } else if (result == _signOutResult) {
      _setSigned(false);
    } else {
      _go(result);
    }
  }

  @override
  Widget build(BuildContext context) {
    return LayoutBuilder(builder: (context, box) {
      final phone = box.maxWidth < 768;
      final tight = box.maxWidth < 960;
      final bar = _bar(phone, tight);
      final panel = _open == null || phone ? null : _panel(box.maxWidth);
      final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
      final floating = panel == null
          ? null
          : Align(
              alignment: _open == _Menu.account
                  ? AlignmentDirectional.topEnd
                  : Alignment.topCenter,
              child: Padding(
                padding: const EdgeInsets.symmetric(horizontal: 16),
                child: TweenAnimationBuilder<double>(
                  key: ValueKey(_open),
                  tween: Tween(begin: still ? 1 : 0, end: 1),
                  duration: OrvainMotion.durationBase,
                  curve: OrvainMotion.standard,
                  builder: (context, t, child) => Opacity(
                    opacity: t,
                    child: Transform.translate(
                      offset: Offset(0, (1 - t) * -OrvainMotion.distanceMd),
                      child: child,
                    ),
                  ),
                  child: panel,
                ),
              ),
            );
      final Widget body;
      if (!widget.showPage) {
        body = Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            bar,
            if (floating != null)
              Padding(
                padding: const EdgeInsets.only(top: 16),
                child: floating,
              ),
          ],
        );
      } else {
        body = SizedBox(
          height: widget.height,
          child: Stack(
            children: [
              Positioned.fill(
                top: _barHeight,
                child: _ghost(phone),
              ),
              if (_open != null)
                Positioned.fill(
                  child: GestureDetector(
                    behavior: HitTestBehavior.opaque,
                    onTap: () => setState(() => _open = null),
                  ),
                ),
              Positioned(top: 0, left: 0, right: 0, child: bar),
              if (floating != null)
                Positioned(
                  top: _barHeight + 16,
                  left: 0,
                  right: 0,
                  child: floating,
                ),
            ],
          ),
        );
      }
      return CallbackShortcuts(
        bindings: {
          const SingleActivator(LogicalKeyboardKey.escape): () {
            if (_open != null) setState(() => _open = null);
          },
        },
        child: body,
      );
    });
  }

  TextStyle _text(double size, FontWeight weight, Color color,
          [double height = 1.3]) =>
      context.orvain.text.labelMdMedium.copyWith(
        fontSize: size,
        fontWeight: weight,
        height: height,
        letterSpacing: 0,
        color: color,
      );

  Widget _bar(bool phone, bool tight) {
    final theme = context.orvain;
    final c = theme.colors;
    final nav = Row(
      mainAxisSize: MainAxisSize.min,
      spacing: tight ? 0 : OrvainSpacing.space2,
      children: [
        _NavLink(
          label: _c.home,
          current: _current == _c.home,
          onPressed: () => _go(_c.home),
        ),
        for (final (menu, label) in [
          (_Menu.products, _c.products),
          (_Menu.resources, _c.resources),
          (_Menu.pricing, _c.pricing),
        ])
          _NavLink(
            label: label,
            menu: true,
            expanded: _open == menu,
            onPressed: () => _toggle(menu),
          ),
      ],
    );

    final Widget actions;
    if (phone) {
      actions = _IconButton(
        icon: _Ico.menu,
        semanticLabel: widget.openMenuLabel,
        onPressed: _openSheet,
      );
    } else if (_signed) {
      actions = _AccountChip(
        name: _c.userName,
        expanded: _open == _Menu.account,
        onPressed: () => _toggle(_Menu.account),
      );
    } else {
      actions = Row(
        mainAxisSize: MainAxisSize.min,
        spacing: OrvainSpacing.space2,
        children: [
          if (!tight)
            OrvainButton(
              label: _c.login,
              variant: OrvainButtonVariant.quiet,
              intent: OrvainButtonIntent.neutral,
              size: OrvainButtonSize.sm,
              pill: true,
              onPressed: () => _setSigned(true),
            ),
          OrvainButton(
            label: _c.signup,
            intent: OrvainButtonIntent.neutral,
            size: OrvainButtonSize.sm,
            pill: true,
            onPressed: () => _setSigned(true),
          ),
        ],
      );
    }

    return Semantics(
      container: true,
      explicitChildNodes: true,
      label: 'Primary',
      child: Container(
        height: _barHeight,
        padding: EdgeInsets.symmetric(horizontal: phone ? 12 : 14),
        decoration: BoxDecoration(
          color: c.surfaceLight,
          borderRadius: BorderRadius.circular(OrvainRadius.xlPlus),
          boxShadow: theme.shadows.soft,
        ),
        child: Row(
          children: [
            _Brand(
              name: _c.brandName,
              onPressed: () => _go(_c.home),
            ),
            if (!phone)
              Expanded(
                child: Center(
                  child: FittedBox(fit: BoxFit.scaleDown, child: nav),
                ),
              )
            else
              const Spacer(),
            actions,
          ],
        ),
      ),
    );
  }

  Widget _panel(double width) {
    final theme = context.orvain;
    final c = theme.colors;
    final maxWidth = math.min(width - 32, 760.0);
    final Widget body = switch (_open!) {
      _Menu.products => _products(maxWidth),
      _Menu.resources => _resources(maxWidth),
      _Menu.pricing => _pricing(maxWidth),
      _Menu.account => _account(),
    };
    return ConstrainedBox(
      constraints:
          BoxConstraints(maxWidth: _open == _Menu.account ? 280 : maxWidth),
      child: Container(
        decoration: BoxDecoration(
          color: c.surfaceRaised,
          borderRadius: BorderRadius.circular(OrvainRadius.xlPlus),
          boxShadow: theme.shadows.soft,
        ),
        foregroundDecoration: BoxDecoration(
          borderRadius: BorderRadius.circular(OrvainRadius.xlPlus),
          border: Border.all(color: c.borderSubtle, width: 0.5),
        ),
        clipBehavior: Clip.antiAlias,
        child: body,
      ),
    );
  }

  Widget _footer() {
    final c = context.orvain.colors;
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 12),
      decoration: BoxDecoration(
        color: c.surfaceSofter,
        border: Border(top: BorderSide(color: c.borderSubtle, width: 0.5)),
      ),
      child: Wrap(
        spacing: OrvainSpacing.space4,
        runSpacing: OrvainSpacing.space1,
        crossAxisAlignment: WrapCrossAlignment.center,
        children: [
          for (var i = 0; i < _c.footer.length; i++)
            Row(
              mainAxisSize: MainAxisSize.min,
              spacing: OrvainSpacing.space1p5,
              children: [
                if (i == 1)
                  Container(
                    width: 6,
                    height: 6,
                    decoration: BoxDecoration(
                      color: c.successSurfaceSolid,
                      shape: BoxShape.circle,
                    ),
                  ),
                Text(_c.footer[i],
                    style: _text(13, FontWeight.w500, c.contentSecondary)),
              ],
            ),
        ],
      ),
    );
  }

  Widget _label(String text) {
    final c = context.orvain.colors;
    return Padding(
      padding: const EdgeInsets.fromLTRB(12, 0, 12, 6),
      child: Semantics(
        header: true,
        child: Text(text, style: _text(12, FontWeight.w600, c.contentMuted)),
      ),
    );
  }

  Widget _products(double width) {
    final cols = _c.productColumns;
    final wide = width >= 560;
    final columns = [
      for (final col in cols)
        Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          mainAxisSize: MainAxisSize.min,
          children: [
            _label(col.label),
            for (final r in col.rows)
              _MenuRow(row: r, onPressed: () => _go(r.title)),
          ],
        ),
    ];
    return Column(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Padding(
          padding: const EdgeInsets.all(14),
          child: wide
              ? Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  spacing: OrvainSpacing.space2,
                  children: [for (final c in columns) Expanded(child: c)],
                )
              : Column(
                  spacing: OrvainSpacing.space3,
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: columns,
                ),
        ),
        _footer(),
      ],
    );
  }

  Widget _resources(double width) {
    final c = context.orvain.colors;
    final wide = width >= 560;
    final articles = Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      mainAxisSize: MainAxisSize.min,
      spacing: OrvainSpacing.space2,
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(4, 0, 4, 4),
          child: Text(_c.release,
              style: _text(12, FontWeight.w600, c.contentMuted)),
        ),
        for (var i = 0; i < _c.articles.length; i++)
          _ArticleCard(
            article: _c.articles[i],
            tint: i.isEven ? c.brandSurfaceTint : c.surfacePurpleClear,
            onPressed: () => _go(_c.articles[i].title),
          ),
      ],
    );
    final links = Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      mainAxisSize: MainAxisSize.min,
      children: [
        _label(_c.learnLabel),
        for (final r in _c.links)
          _MenuRow(row: r, onPressed: () => _go(r.title)),
      ],
    );
    return Column(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Padding(
          padding: const EdgeInsets.all(14),
          child: wide
              ? Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  spacing: OrvainSpacing.space3,
                  children: [
                    Expanded(child: articles),
                    Expanded(child: links),
                  ],
                )
              : Column(
                  spacing: OrvainSpacing.space3,
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [articles, links],
                ),
        ),
        _footer(),
      ],
    );
  }

  Widget _pricing(double width) {
    final c = context.orvain.colors;
    final wide = width >= 560;
    final cards = [
      for (final p in _c.plans)
        _PlanCard(
          plan: p,
          content: _c,
          yearly: _yearly,
          onPressed: () => _go(p.title),
        ),
    ];
    return Column(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(20, 16, 16, 4),
          child: Row(
            children: [
              Expanded(
                child: Text(_c.plansLabel,
                    style: _text(13, FontWeight.w600, c.contentMuted)),
              ),
              OrvainSegmentedControl<bool>(
                size: OrvainSegmentedSize.sm,
                value: _yearly,
                onChanged: (v) => setState(() => _yearly = v),
                segments: [
                  OrvainSegment(value: false, label: _c.monthlyLabel),
                  OrvainSegment(
                      value: true, label: '${_c.yearlyLabel} ${_c.saveLabel}'),
                ],
              ),
            ],
          ),
        ),
        Padding(
          padding: const EdgeInsets.all(14),
          child: wide
              ? IntrinsicHeight(
                  child: Row(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    spacing: OrvainSpacing.space2,
                    children: [for (final w in cards) Expanded(child: w)],
                  ),
                )
              : Column(
                  spacing: OrvainSpacing.space2,
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: cards,
                ),
        ),
        Padding(
          padding: const EdgeInsets.fromLTRB(20, 0, 20, 16),
          child: Align(
            alignment: AlignmentDirectional.centerStart,
            child: OrvainLink(
              label: _c.compareLabel,
              onPressed: () => _go(_c.compareLabel),
            ),
          ),
        ),
      ],
    );
  }

  Widget _account() {
    final c = context.orvain.colors;
    return Padding(
      padding: const EdgeInsets.all(8),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Padding(
            padding: const EdgeInsets.all(10),
            child: Row(
              spacing: OrvainSpacing.space3,
              children: [
                OrvainAvatar(name: _c.userName, size: 36),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(_c.userName,
                          style: _text(14, FontWeight.w600, c.contentPrimary)),
                      Text(_c.userEmail,
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: _text(12, FontWeight.w500, c.contentMuted)),
                    ],
                  ),
                ),
              ],
            ),
          ),
          OrvainButton(
            label: widget.signOutLabel,
            variant: OrvainButtonVariant.secondary,
            intent: OrvainButtonIntent.neutral,
            size: OrvainButtonSize.xs,
            pill: true,
            expand: true,
            onPressed: () => _setSigned(false),
          ),
        ],
      ),
    );
  }

  Widget _ghost(bool phone) {
    final c = context.orvain.colors;
    Widget bar(double width, double height) => FractionallySizedBox(
          widthFactor: width,
          child: Container(
            height: height,
            decoration: BoxDecoration(
              color: c.surfaceSofter,
              borderRadius: BorderRadius.circular(OrvainRadius.lg),
            ),
          ),
        );
    return ExcludeSemantics(
      child: ClipRect(
        child: OverflowBox(
          alignment: Alignment.topCenter,
          maxHeight: double.infinity,
          child: Padding(
            padding: EdgeInsets.fromLTRB(
                phone ? 24 : 0, phone ? 48 : 96, phone ? 24 : 0, 0),
            child: Center(
              child: SizedBox(
                width: phone ? 360 : 690,
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  spacing: 18,
                  children: [
                    bar(1, 48),
                    bar(0.7, 48),
                    const SizedBox(height: 12),
                    bar(0.83, 24),
                    bar(0.65, 24),
                  ],
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}

const double _barHeight = 68;

const _signInResult = '\u0000sign-in';
const _signOutResult = '\u0000sign-out';

Color _toneBg(OrvainColors c, OrvainNavbarTone t) => switch (t) {
      OrvainNavbarTone.brand => c.brandSurfaceTint,
      OrvainNavbarTone.violet => c.surfacePurpleClear,
      OrvainNavbarTone.success => c.successSurfaceTint,
      OrvainNavbarTone.warning => c.warningSurfaceTint,
    };

Color _toneFg(OrvainColors c, OrvainNavbarTone t) => switch (t) {
      OrvainNavbarTone.brand => c.brandContentDefault,
      OrvainNavbarTone.violet => c.contentPurple,
      OrvainNavbarTone.success => c.successContentDefault,
      OrvainNavbarTone.warning => c.warningContentDefault,
    };

TextStyle _style(
        BuildContext context, double size, FontWeight weight, Color color,
        [double height = 1.3]) =>
    context.orvain.text.labelMdMedium.copyWith(
      fontSize: size,
      fontWeight: weight,
      height: height,
      letterSpacing: 0,
      color: color,
    );

class _Brand extends StatelessWidget {
  const _Brand({required this.name, required this.onPressed});

  final String name;
  final VoidCallback onPressed;

  @override
  Widget build(BuildContext context) {
    final c = context.orvain.colors;
    return OrvainInteractive(
      onPressed: onPressed,
      semanticLabel: '$name home',
      builder: (context, states) => OrvainFocusRing(
        visible: states.contains(WidgetState.focused),
        color: c.focusRing,
        radius: OrvainRadius.md,
        child: ExcludeSemantics(
          child: Row(
            mainAxisSize: MainAxisSize.min,
            spacing: 10,
            children: [
              const _BrandMark(size: 36),
              Text(name,
                  style:
                      _style(context, 18, FontWeight.w600, c.contentPrimary)),
            ],
          ),
        ),
      ),
    );
  }
}

class _BrandMark extends StatelessWidget {
  const _BrandMark({required this.size});

  final double size;

  @override
  Widget build(BuildContext context) {
    final c = context.orvain.colors;
    return Container(
      width: size,
      height: size,
      padding: EdgeInsets.all(size * 0.2),
      decoration: BoxDecoration(
        color: c.successSurfaceSolid,
        borderRadius: BorderRadius.circular(size * 0.28),
      ),
      child: CustomPaint(painter: _Draw(_Ico.spark, c.contentOnSolid)),
    );
  }
}

class _NavLink extends StatelessWidget {
  const _NavLink({
    required this.label,
    required this.onPressed,
    this.current = false,
    this.menu = false,
    this.expanded = false,
  });

  final String label;
  final VoidCallback onPressed;
  final bool current;
  final bool menu;
  final bool expanded;

  @override
  Widget build(BuildContext context) {
    final c = context.orvain.colors;
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    return Semantics(
      expanded: menu ? expanded : null,
      child: OrvainInteractive(
        onPressed: onPressed,
        selected: current ? true : null,
        builder: (context, states) {
          final hover = states.contains(WidgetState.hovered) ||
              states.contains(WidgetState.pressed);
          final on = current || expanded || hover;
          return OrvainFocusRing(
            visible: states.contains(WidgetState.focused),
            color: c.focusRing,
            radius: 20,
            child: AnimatedContainer(
              duration: still ? Duration.zero : OrvainMotion.durationFast,
              curve: OrvainMotion.standard,
              height: 40,
              padding: EdgeInsets.fromLTRB(14, 0, menu ? 10 : 14, 0),
              decoration: BoxDecoration(
                color: expanded || hover
                    ? c.surfaceSofter
                    : c.surfaceLight.withValues(alpha: 0),
                borderRadius: BorderRadius.circular(OrvainRadius.full),
              ),
              child: Row(
                mainAxisSize: MainAxisSize.min,
                spacing: 6,
                children: [
                  Text(label,
                      style: _style(context, 15, FontWeight.w500,
                          on ? c.contentPrimary : c.contentSecondary)),
                  if (menu)
                    AnimatedRotation(
                      turns: expanded ? 0.5 : 0,
                      duration:
                          still ? Duration.zero : OrvainMotion.durationBase,
                      curve: OrvainMotion.standard,
                      child: SizedBox.square(
                        dimension: 12,
                        child: CustomPaint(
                            painter: _Draw(_Ico.chevronDown, c.contentMuted)),
                      ),
                    ),
                ],
              ),
            ),
          );
        },
      ),
    );
  }
}

class _IconButton extends StatelessWidget {
  const _IconButton({
    required this.icon,
    required this.semanticLabel,
    required this.onPressed,
  });

  final _Ico icon;
  final String semanticLabel;
  final VoidCallback onPressed;

  @override
  Widget build(BuildContext context) {
    final c = context.orvain.colors;
    return OrvainInteractive(
      onPressed: onPressed,
      semanticLabel: semanticLabel,
      builder: (context, states) => OrvainFocusRing(
        visible: states.contains(WidgetState.focused),
        color: c.focusRing,
        radius: 20,
        child: Container(
          width: 40,
          height: 40,
          padding: const EdgeInsets.all(10),
          decoration: BoxDecoration(
            color: states.contains(WidgetState.hovered) ||
                    states.contains(WidgetState.pressed)
                ? c.surfaceSoft
                : c.surfaceSofter,
            shape: BoxShape.circle,
          ),
          child: CustomPaint(painter: _Draw(icon, c.contentPrimary)),
        ),
      ),
    );
  }
}

class _AccountChip extends StatelessWidget {
  const _AccountChip({
    required this.name,
    required this.expanded,
    required this.onPressed,
  });

  final String name;
  final bool expanded;
  final VoidCallback onPressed;

  @override
  Widget build(BuildContext context) {
    final c = context.orvain.colors;
    return Semantics(
      expanded: expanded,
      child: OrvainInteractive(
        onPressed: onPressed,
        semanticLabel: 'Account: $name',
        builder: (context, states) => OrvainFocusRing(
          visible: states.contains(WidgetState.focused),
          color: c.focusRing,
          radius: 22,
          child: Container(
            height: 44,
            padding: const EdgeInsets.fromLTRB(4, 4, 12, 4),
            decoration: BoxDecoration(
              color: expanded || states.contains(WidgetState.hovered)
                  ? c.surfaceSofter
                  : c.surfaceLight,
              borderRadius: BorderRadius.circular(OrvainRadius.full),
              border: Border.all(color: c.borderMuted, width: 0.5),
            ),
            child: ExcludeSemantics(
              child: Row(
                mainAxisSize: MainAxisSize.min,
                spacing: 8,
                children: [
                  OrvainAvatar(
                      name: name, size: 36, presence: OrvainPresence.online),
                  Text(name.split(' ').first,
                      style: _style(
                          context, 14, FontWeight.w600, c.contentPrimary)),
                  SizedBox.square(
                    dimension: 12,
                    child: CustomPaint(
                        painter: _Draw(_Ico.chevronDown, c.contentMuted)),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}

class _MenuRow extends StatelessWidget {
  const _MenuRow({required this.row, required this.onPressed});

  final OrvainNavbarRow row;
  final VoidCallback onPressed;

  @override
  Widget build(BuildContext context) {
    final c = context.orvain.colors;
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    return OrvainInteractive(
      onPressed: onPressed,
      semanticLabel:
          [row.title, if (row.description != null) row.description].join(', '),
      builder: (context, states) {
        final hover = states.contains(WidgetState.hovered) ||
            states.contains(WidgetState.pressed);
        return AnimatedContainer(
          duration: still ? Duration.zero : OrvainMotion.durationFast,
          curve: OrvainMotion.standard,
          padding: const EdgeInsets.all(10),
          decoration: BoxDecoration(
            color:
                hover ? c.surfaceSofter : c.surfaceRaised.withValues(alpha: 0),
            borderRadius: BorderRadius.circular(OrvainRadius.lg),
            border: states.contains(WidgetState.focused)
                ? Border.all(color: c.focusRing, width: 2)
                : null,
          ),
          child: ExcludeSemantics(
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              spacing: 12,
              children: [
                Container(
                  width: 36,
                  height: 36,
                  padding: const EdgeInsets.all(8),
                  decoration: BoxDecoration(
                    color: _toneBg(c, row.tone),
                    borderRadius: BorderRadius.circular(OrvainRadius.mdPlus),
                  ),
                  child: CustomPaint(
                      painter: _Draw(_iconOf(row.icon), _toneFg(c, row.tone))),
                ),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    spacing: 2,
                    children: [
                      Wrap(
                        spacing: 6,
                        crossAxisAlignment: WrapCrossAlignment.center,
                        children: [
                          Text(row.title,
                              style: _style(context, 14, FontWeight.w600,
                                  c.contentPrimary)),
                          if (row.isNew)
                            const OrvainBadge(
                              label: 'New',
                              size: OrvainBadgeSize.xs,
                            ),
                        ],
                      ),
                      if (row.description != null)
                        Text(row.description!,
                            style: _style(context, 13, FontWeight.w500,
                                c.contentMuted, 1.4)),
                    ],
                  ),
                ),
              ],
            ),
          ),
        );
      },
    );
  }
}

class _ArticleCard extends StatelessWidget {
  const _ArticleCard({
    required this.article,
    required this.tint,
    required this.onPressed,
  });

  final OrvainNavbarArticle article;
  final Color tint;
  final VoidCallback onPressed;

  @override
  Widget build(BuildContext context) {
    final c = context.orvain.colors;
    return OrvainInteractive(
      onPressed: onPressed,
      semanticLabel: '${article.title}, ${article.meta}',
      builder: (context, states) => Container(
        padding: const EdgeInsets.all(8),
        decoration: BoxDecoration(
          color: states.contains(WidgetState.hovered)
              ? c.surfaceSofter
              : c.surfaceRaised.withValues(alpha: 0),
          borderRadius: BorderRadius.circular(OrvainRadius.lg),
          border: states.contains(WidgetState.focused)
              ? Border.all(color: c.focusRing, width: 2)
              : null,
        ),
        child: ExcludeSemantics(
          child: Row(
            spacing: 12,
            children: [
              Container(
                width: 72,
                height: 52,
                decoration: BoxDecoration(
                  color: tint,
                  borderRadius: BorderRadius.circular(OrvainRadius.md),
                ),
              ),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  spacing: 2,
                  children: [
                    Text(article.title,
                        maxLines: 2,
                        overflow: TextOverflow.ellipsis,
                        style: _style(
                            context, 14, FontWeight.w600, c.contentPrimary)),
                    Text(article.meta,
                        style: _style(
                            context, 12, FontWeight.w500, c.contentMuted)),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _PlanCard extends StatelessWidget {
  const _PlanCard({
    required this.plan,
    required this.content,
    required this.yearly,
    required this.onPressed,
  });

  final OrvainNavbarPlan plan;
  final OrvainNavbarContent content;
  final bool yearly;
  final VoidCallback onPressed;

  @override
  Widget build(BuildContext context) {
    final c = context.orvain.colors;
    final price = yearly ? plan.yearly : plan.monthly;
    final unit = price == 0
        ? ''
        : plan.perSeat
            ? content.seatMonthLabel
            : content.monthLabel;
    return OrvainInteractive(
      onPressed: onPressed,
      semanticLabel: plan.title,
      builder: (context, states) => Container(
        padding: const EdgeInsets.all(14),
        decoration: BoxDecoration(
          color: plan.current || states.contains(WidgetState.hovered)
              ? c.surfaceSofter
              : c.surfaceRaised,
          borderRadius: BorderRadius.circular(OrvainRadius.lg),
          border: Border.all(
            color: states.contains(WidgetState.focused)
                ? c.focusRing
                : c.borderSubtle,
            width: states.contains(WidgetState.focused) ? 2 : 0.5,
          ),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          spacing: 6,
          children: [
            Row(
              spacing: 8,
              children: [
                SizedBox.square(
                  dimension: 16,
                  child: CustomPaint(
                      painter: _Draw(_iconOf(plan.icon), c.contentPrimary)),
                ),
                Expanded(
                  child: Text(plan.title,
                      style: _style(
                          context, 14, FontWeight.w600, c.contentPrimary)),
                ),
                if (plan.current)
                  OrvainBadge(
                    label: content.currentLabel,
                    size: OrvainBadgeSize.xs,
                    intent: OrvainBadgeIntent.neutral,
                  ),
              ],
            ),
            Text.rich(
              TextSpan(children: [
                TextSpan(
                  text: price == 0 ? content.freeLabel : '\$$price',
                  style: _style(
                      context, 22, FontWeight.w700, c.contentPrimary, 1.2),
                ),
                if (unit.isNotEmpty)
                  TextSpan(
                    text: ' $unit',
                    style: _style(context, 12, FontWeight.w500, c.contentMuted),
                  ),
              ]),
            ),
            for (final f in plan.features)
              Row(
                spacing: 6,
                children: [
                  OrvainGlyphIcon(OrvainGlyph.check,
                      size: 14, color: c.contentSecondary),
                  Flexible(
                    child: Text(f,
                        style: _style(
                            context, 12, FontWeight.w500, c.contentSecondary)),
                  ),
                ],
              ),
          ],
        ),
      ),
    );
  }
}

/// The phone menu: a floating sheet with the links in sections.
class _NavSheet extends StatefulWidget {
  const _NavSheet({
    required this.content,
    required this.signed,
    required this.label,
    required this.closeLabel,
    required this.signOutLabel,
    required this.yearly,
  });

  final OrvainNavbarContent content;
  final bool signed;
  final String label;
  final String closeLabel;
  final String signOutLabel;
  final bool yearly;

  @override
  State<_NavSheet> createState() => _NavSheetState();
}

class _NavSheetState extends State<_NavSheet> {
  final Set<_Menu> _expanded = {_Menu.products};

  void _pop([String? result]) => Navigator.of(context).pop(result);

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final k = widget.content;
    final screen = MediaQuery.sizeOf(context);

    Widget section(_Menu menu, String label, List<Widget> rows) {
      final open = _expanded.contains(menu);
      final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
      return Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Semantics(
            expanded: open,
            child: OrvainInteractive(
              onPressed: () => setState(() {
                if (!_expanded.remove(menu)) _expanded.add(menu);
              }),
              builder: (context, states) => Container(
                height: 52,
                padding: const EdgeInsets.symmetric(horizontal: 12),
                decoration: BoxDecoration(
                  color: states.contains(WidgetState.hovered)
                      ? c.surfaceSofter
                      : c.surfaceRaised,
                  borderRadius: BorderRadius.circular(OrvainRadius.lg),
                  border: states.contains(WidgetState.focused)
                      ? Border.all(color: c.focusRing, width: 2)
                      : null,
                ),
                child: Row(
                  children: [
                    Expanded(
                      child: Text(label,
                          style: _style(
                              context, 16, FontWeight.w600, c.contentPrimary)),
                    ),
                    AnimatedRotation(
                      turns: open ? 0.5 : 0,
                      duration:
                          still ? Duration.zero : OrvainMotion.durationBase,
                      child: SizedBox.square(
                        dimension: 14,
                        child: CustomPaint(
                            painter: _Draw(_Ico.chevronDown, c.contentMuted)),
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ),
          AnimatedSize(
            duration: still ? Duration.zero : OrvainMotion.durationBase,
            curve: OrvainMotion.standard,
            alignment: Alignment.topCenter,
            child: open
                ? Padding(
                    padding: const EdgeInsets.only(bottom: 8),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: rows,
                    ),
                  )
                : const SizedBox(width: double.infinity),
          ),
        ],
      );
    }

    return Semantics(
      scopesRoute: true,
      namesRoute: true,
      explicitChildNodes: true,
      label: widget.label,
      child: Container(
        constraints: BoxConstraints(maxHeight: screen.height * 0.9),
        decoration: BoxDecoration(
          color: c.surfaceRaised,
          borderRadius: BorderRadius.circular(OrvainRadius.xxl),
          boxShadow: theme.shadows.soft,
        ),
        foregroundDecoration: BoxDecoration(
          borderRadius: BorderRadius.circular(OrvainRadius.xxl),
          border: Border.all(color: c.borderSubtle, width: 0.5),
        ),
        clipBehavior: Clip.antiAlias,
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Padding(
              padding: const EdgeInsets.fromLTRB(16, 14, 12, 8),
              child: Row(
                children: [
                  const _BrandMark(size: 32),
                  const SizedBox(width: 10),
                  Expanded(
                    child: Text(k.brandName,
                        style: _style(
                            context, 17, FontWeight.w600, c.contentPrimary)),
                  ),
                  _IconButton(
                    icon: _Ico.close,
                    semanticLabel: widget.closeLabel,
                    onPressed: _pop,
                  ),
                ],
              ),
            ),
            Flexible(
              child: SingleChildScrollView(
                padding: const EdgeInsets.symmetric(horizontal: 8),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    OrvainInteractive(
                      onPressed: () => _pop(k.home),
                      builder: (context, states) => Container(
                        height: 52,
                        alignment: AlignmentDirectional.centerStart,
                        padding: const EdgeInsets.symmetric(horizontal: 12),
                        decoration: BoxDecoration(
                          color: states.contains(WidgetState.hovered)
                              ? c.surfaceSofter
                              : c.surfaceRaised,
                          borderRadius: BorderRadius.circular(OrvainRadius.lg),
                          border: states.contains(WidgetState.focused)
                              ? Border.all(color: c.focusRing, width: 2)
                              : null,
                        ),
                        child: Text(k.home,
                            style: _style(context, 16, FontWeight.w600,
                                c.contentPrimary)),
                      ),
                    ),
                    section(_Menu.products, k.products, [
                      for (final col in k.productColumns)
                        for (final r in col.rows)
                          _MenuRow(row: r, onPressed: () => _pop(r.title)),
                    ]),
                    section(_Menu.resources, k.resources, [
                      for (final a in k.articles)
                        _ArticleCard(
                          article: a,
                          tint: c.brandSurfaceTint,
                          onPressed: () => _pop(a.title),
                        ),
                      for (final r in k.links)
                        _MenuRow(row: r, onPressed: () => _pop(r.title)),
                    ]),
                    section(_Menu.pricing, k.pricing, [
                      for (final p in k.plans)
                        Padding(
                          padding: const EdgeInsets.only(bottom: 8),
                          child: _PlanCard(
                            plan: p,
                            content: k,
                            yearly: widget.yearly,
                            onPressed: () => _pop(p.title),
                          ),
                        ),
                    ]),
                  ],
                ),
              ),
            ),
            Padding(
              padding: const EdgeInsets.fromLTRB(16, 12, 16, 12),
              child: widget.signed
                  ? Row(
                      spacing: 12,
                      children: [
                        OrvainAvatar(name: k.userName, size: 36),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(k.userName,
                                  style: _style(context, 14, FontWeight.w600,
                                      c.contentPrimary)),
                              Text(k.userEmail,
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                  style: _style(context, 12, FontWeight.w500,
                                      c.contentMuted)),
                            ],
                          ),
                        ),
                        OrvainButton(
                          label: widget.signOutLabel,
                          variant: OrvainButtonVariant.secondary,
                          intent: OrvainButtonIntent.neutral,
                          size: OrvainButtonSize.xs,
                          pill: true,
                          onPressed: () => _pop(_signOutResult),
                        ),
                      ],
                    )
                  : Row(
                      spacing: 8,
                      children: [
                        Expanded(
                          child: OrvainButton(
                            label: k.login,
                            variant: OrvainButtonVariant.secondary,
                            intent: OrvainButtonIntent.neutral,
                            size: OrvainButtonSize.sm,
                            pill: true,
                            expand: true,
                            onPressed: () => _pop(_signInResult),
                          ),
                        ),
                        Expanded(
                          child: OrvainButton(
                            label: k.signup,
                            intent: OrvainButtonIntent.neutral,
                            size: OrvainButtonSize.sm,
                            pill: true,
                            expand: true,
                            onPressed: () => _pop(_signInResult),
                          ),
                        ),
                      ],
                    ),
            ),
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 12),
              decoration: BoxDecoration(
                color: c.surfaceSofter,
                border:
                    Border(top: BorderSide(color: c.borderSubtle, width: 0.5)),
              ),
              child: Wrap(
                spacing: 16,
                runSpacing: 4,
                children: [
                  for (final f in k.footer)
                    Text(f,
                        style: _style(
                            context, 13, FontWeight.w500, c.contentSecondary)),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _SheetRoute extends PopupRoute<String> {
  _SheetRoute({
    required this.builder,
    required this.theme,
    required this.barrierColor,
    required this.barrierLabel,
  });

  final WidgetBuilder builder;
  final OrvainThemeData theme;

  @override
  final Color barrierColor;

  @override
  final String barrierLabel;

  @override
  bool get barrierDismissible => true;

  @override
  Duration get transitionDuration => OrvainMotion.durationSlow;

  @override
  Duration get reverseTransitionDuration => OrvainMotion.durationExit;

  @override
  Widget buildPage(BuildContext context, Animation<double> animation,
      Animation<double> secondaryAnimation) {
    return OrvainTheme(
      data: theme,
      child: Actions(
        actions: {
          DismissIntent: CallbackAction<DismissIntent>(
            onInvoke: (_) => Navigator.of(context).maybePop(),
          ),
        },
        child: Focus(
          autofocus: true,
          child: SafeArea(
            child: Align(
              alignment: Alignment.bottomCenter,
              child: Padding(
                padding: const EdgeInsets.all(8),
                child: ConstrainedBox(
                  constraints: const BoxConstraints(maxWidth: 560),
                  child: Builder(builder: builder),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }

  @override
  Widget buildTransitions(BuildContext context, Animation<double> animation,
      Animation<double> secondaryAnimation, Widget child) {
    if (MediaQuery.maybeDisableAnimationsOf(context) ?? false) return child;
    final curved =
        CurvedAnimation(parent: animation, curve: OrvainMotion.standard);
    return FadeTransition(
      opacity: curved,
      child: SlideTransition(
        position: Tween(begin: const Offset(0, 0.08), end: Offset.zero)
            .animate(curved),
        child: child,
      ),
    );
  }
}

enum _Ico {
  grid,
  star,
  drop,
  swatch,
  pen,
  copy,
  book,
  route,
  clock,
  chat,
  user,
  users,
  chevronDown,
  menu,
  close,
  spark,
}

_Ico _iconOf(OrvainNavbarIcon i) => switch (i) {
      OrvainNavbarIcon.grid => _Ico.grid,
      OrvainNavbarIcon.star => _Ico.star,
      OrvainNavbarIcon.drop => _Ico.drop,
      OrvainNavbarIcon.swatch => _Ico.swatch,
      OrvainNavbarIcon.pen => _Ico.pen,
      OrvainNavbarIcon.copy => _Ico.copy,
      OrvainNavbarIcon.book => _Ico.book,
      OrvainNavbarIcon.route => _Ico.route,
      OrvainNavbarIcon.clock => _Ico.clock,
      OrvainNavbarIcon.chat => _Ico.chat,
      OrvainNavbarIcon.user => _Ico.user,
      OrvainNavbarIcon.users => _Ico.users,
    };

/// Line icons on a 20 × 20 grid.
class _Draw extends CustomPainter {
  _Draw(this.icon, this.color);

  final _Ico icon;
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
    switch (icon) {
      case _Ico.grid:
        for (final o in const [
          Offset(3, 3),
          Offset(11, 3),
          Offset(3, 11),
          Offset(11, 11),
        ]) {
          canvas.drawRRect(
              RRect.fromLTRBR(
                  o.dx, o.dy, o.dx + 6, o.dy + 6, const Radius.circular(1.5)),
              p);
        }
      case _Ico.star:
        final path = Path();
        for (var i = 0; i < 10; i++) {
          final r = i.isEven ? 7.5 : 3.4;
          final a = -math.pi / 2 + i * math.pi / 5;
          final pt = Offset(10 + r * math.cos(a), 10.6 + r * math.sin(a));
          i == 0 ? path.moveTo(pt.dx, pt.dy) : path.lineTo(pt.dx, pt.dy);
        }
        canvas.drawPath(path..close(), p);
      case _Ico.drop:
        canvas.drawPath(
          Path()
            ..moveTo(10, 2.5)
            ..cubicTo(14, 7, 15.5, 9.5, 15.5, 12)
            ..arcToPoint(const Offset(4.5, 12),
                radius: const Radius.circular(5.5))
            ..cubicTo(4.5, 9.5, 6, 7, 10, 2.5)
            ..close(),
          p,
        );
      case _Ico.swatch:
        canvas.drawCircle(const Offset(7.5, 10), 4.5, p);
        canvas.drawCircle(const Offset(12.5, 10), 4.5, p);
      case _Ico.pen:
        canvas.drawPath(
          Path()
            ..moveTo(10, 2.5)
            ..lineTo(15.5, 9)
            ..lineTo(12, 17.5)
            ..lineTo(8, 17.5)
            ..lineTo(4.5, 9)
            ..close()
            ..moveTo(10, 2.5)
            ..lineTo(10, 10),
          p,
        );
        canvas.drawCircle(const Offset(10, 11), 1.2, p);
      case _Ico.copy:
        canvas.drawRRect(
            RRect.fromLTRBR(6.5, 6.5, 17, 17, const Radius.circular(2)), p);
        canvas.drawPath(
          Path()
            ..moveTo(13.5, 3)
            ..lineTo(4.5, 3)
            ..arcToPoint(const Offset(3, 4.5),
                radius: const Radius.circular(1.5), clockwise: false)
            ..lineTo(3, 13.5),
          p,
        );
      case _Ico.book:
        canvas.drawPath(
          Path()
            ..moveTo(10, 5)
            ..cubicTo(8, 3.5, 5, 3.5, 2.5, 4)
            ..lineTo(2.5, 15.5)
            ..cubicTo(5, 15, 8, 15, 10, 16.5)
            ..cubicTo(12, 15, 15, 15, 17.5, 15.5)
            ..lineTo(17.5, 4)
            ..cubicTo(15, 3.5, 12, 3.5, 10, 5)
            ..close()
            ..moveTo(10, 5)
            ..lineTo(10, 16.5),
          p,
        );
      case _Ico.route:
        canvas.drawCircle(const Offset(5, 15), 2, p);
        canvas.drawCircle(const Offset(15, 5), 2, p);
        canvas.drawPath(
          Path()
            ..moveTo(7, 15)
            ..lineTo(12, 15)
            ..arcToPoint(const Offset(12, 9.5),
                radius: const Radius.circular(2.75), clockwise: false)
            ..lineTo(8, 9.5)
            ..arcToPoint(const Offset(8, 5),
                radius: const Radius.circular(2.25))
            ..lineTo(13, 5),
          p,
        );
      case _Ico.clock:
        canvas.drawCircle(const Offset(10, 10), 7.5, p);
        canvas.drawPath(
          Path()
            ..moveTo(10, 6)
            ..lineTo(10, 10)
            ..lineTo(12.8, 11.8),
          p,
        );
      case _Ico.chat:
        canvas.drawPath(
          Path()
            ..moveTo(4.5, 3.5)
            ..lineTo(15.5, 3.5)
            ..arcToPoint(const Offset(17.5, 5.5),
                radius: const Radius.circular(2))
            ..lineTo(17.5, 12)
            ..arcToPoint(const Offset(15.5, 14),
                radius: const Radius.circular(2))
            ..lineTo(8, 14)
            ..lineTo(4.5, 17)
            ..lineTo(4.5, 14)
            ..arcToPoint(const Offset(2.5, 12),
                radius: const Radius.circular(2))
            ..lineTo(2.5, 5.5)
            ..arcToPoint(const Offset(4.5, 3.5),
                radius: const Radius.circular(2))
            ..close(),
          p,
        );
      case _Ico.user:
        canvas.drawCircle(const Offset(10, 6.5), 3.5, p);
        canvas.drawPath(
          Path()
            ..moveTo(3.5, 17.5)
            ..cubicTo(3.5, 12.5, 16.5, 12.5, 16.5, 17.5),
          p,
        );
      case _Ico.users:
        canvas.drawCircle(const Offset(8, 6.5), 3, p);
        canvas.drawPath(
          Path()
            ..moveTo(2.5, 16.5)
            ..cubicTo(2.5, 12.5, 13.5, 12.5, 13.5, 16.5)
            ..moveTo(13, 3.8)
            ..cubicTo(16, 4, 16, 9, 13, 9.2)
            ..moveTo(15.5, 12.5)
            ..cubicTo(17, 13, 17.5, 14.5, 17.5, 16.5),
          p,
        );
      case _Ico.chevronDown:
        canvas.drawPath(
          Path()
            ..moveTo(5, 8)
            ..lineTo(10, 13)
            ..lineTo(15, 8),
          p..strokeWidth = 2,
        );
      case _Ico.menu:
        canvas.drawLine(const Offset(3.5, 7), const Offset(16.5, 7), p);
        canvas.drawLine(const Offset(3.5, 13), const Offset(16.5, 13), p);
      case _Ico.close:
        canvas.drawLine(const Offset(5, 5), const Offset(15, 15), p);
        canvas.drawLine(const Offset(15, 5), const Offset(5, 15), p);
      case _Ico.spark:
        final s = p..strokeWidth = 2.2;
        for (var i = 0; i < 6; i++) {
          final a = -math.pi / 2 + i * math.pi / 3;
          canvas.drawLine(
            Offset(10 + 3.2 * math.cos(a), 10 + 3.2 * math.sin(a)),
            Offset(10 + 8 * math.cos(a), 10 + 8 * math.sin(a)),
            s,
          );
        }
    }
  }

  @override
  bool shouldRepaint(_Draw old) => old.icon != icon || old.color != color;
}
