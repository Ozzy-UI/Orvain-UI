// Every Orvain block, each showing its built-in demo. The gallery in
// main.dart lists them.

import 'package:flutter/widgets.dart';
import 'package:orvain_ui/orvain_ui.dart';

/// A block and the widget that shows its demo.
class BlockDemo {
  /// A demo of the block [widget] titled [title].
  const BlockDemo({
    required this.id,
    required this.group,
    required this.title,
    required this.widget,
    required this.builder,
  });

  /// A stable id, such as `AiThinking`.
  final String id;

  /// The group the block belongs to, such as "AI and agents".
  final String group;

  /// The display name.
  final String title;

  /// The Flutter class name.
  final String widget;

  /// Builds the block with its demo content.
  final WidgetBuilder builder;
}

/// Every block, in the order of the docs.
final List<BlockDemo> blockDemos = [
  BlockDemo(
    id: 'AiThinking',
    group: 'AI and agents',
    title: 'AI thinking',
    widget: 'OrvainAiThinking',
    builder: (context) => const OrvainAiThinking(),
  ),
  BlockDemo(
    id: 'AiFeedback',
    group: 'AI and agents',
    title: 'AI feedback',
    widget: 'OrvainAiFeedback',
    builder: (context) => const OrvainAiFeedback(),
  ),
  BlockDemo(
    id: 'AiContext',
    group: 'AI and agents',
    title: 'AI context',
    widget: 'OrvainAiContext',
    builder: (context) => const OrvainAiContext(),
  ),
  BlockDemo(
    id: 'AiToolCalls',
    group: 'AI and agents',
    title: 'AI tool calls',
    widget: 'OrvainAiToolCalls',
    builder: (context) => const OrvainAiToolCalls(),
  ),
  BlockDemo(
    id: 'AiRecommendation',
    group: 'AI and agents',
    title: 'AI recommendation',
    widget: 'OrvainAiRecommendation',
    builder: (context) => const OrvainAiRecommendation(),
  ),
  BlockDemo(
    id: 'AgentMonitorLite',
    group: 'AI and agents',
    title: 'Agent monitor (lite)',
    widget: 'OrvainAgentMonitorLite',
    builder: (context) => const OrvainAgentMonitorLite(),
  ),
  BlockDemo(
    id: 'AgentPlanLite',
    group: 'AI and agents',
    title: 'Agent plan (lite)',
    widget: 'OrvainAgentPlanLite',
    builder: (context) => const OrvainAgentPlanLite(),
  ),
  BlockDemo(
    id: 'FlowConnectorLite',
    group: 'AI and agents',
    title: 'Flow connector (lite)',
    widget: 'OrvainFlowConnectorLite',
    builder: (context) => const OrvainFlowConnectorLite(),
  ),
  BlockDemo(
    id: 'ModelPickerBlock',
    group: 'AI and agents',
    title: 'Model picker',
    widget: 'OrvainModelPickerBlock',
    builder: (context) => const OrvainModelPickerBlock(),
  ),
  BlockDemo(
    id: 'PhoneSignInBlock',
    group: 'Forms and input',
    title: 'Phone sign-in',
    widget: 'OrvainPhoneSignInBlock',
    builder: (context) => const OrvainPhoneSignInBlock(),
  ),
  BlockDemo(
    id: 'ContactFormBlock',
    group: 'Forms and input',
    title: 'Contact form',
    widget: 'OrvainContactFormBlock',
    builder: (context) => const OrvainContactFormBlock(),
  ),
  BlockDemo(
    id: 'DropdownFieldBlock',
    group: 'Forms and input',
    title: 'Dropdown field',
    widget: 'OrvainDropdownFieldBlock',
    builder: (context) => const OrvainDropdownFieldBlock(),
  ),
  BlockDemo(
    id: 'RadioCardChoiceBlock',
    group: 'Forms and input',
    title: 'Radio cards',
    widget: 'OrvainRadioCardChoiceBlock',
    builder: (context) => const OrvainRadioCardChoiceBlock(),
  ),
  BlockDemo(
    id: 'DropzoneBlock',
    group: 'Forms and input',
    title: 'Dropzone',
    widget: 'OrvainDropzoneBlock',
    builder: (context) => const OrvainDropzoneBlock(),
  ),
  BlockDemo(
    id: 'UploadFieldBlock',
    group: 'Forms and input',
    title: 'Upload field',
    widget: 'OrvainUploadFieldBlock',
    builder: (context) => const OrvainUploadFieldBlock(),
  ),
  BlockDemo(
    id: 'ColorPickerBlock',
    group: 'Forms and input',
    title: 'Colour picker',
    widget: 'OrvainColorPickerBlock',
    builder: (context) => const OrvainColorPickerBlock(),
  ),
  BlockDemo(
    id: 'ButtonGroupBlock',
    group: 'Forms and input',
    title: 'Button group',
    widget: 'OrvainButtonGroupBlock',
    builder: (context) => const OrvainButtonGroupBlock(),
  ),
  BlockDemo(
    id: 'KpiCardRowMetric',
    group: 'Data and metrics',
    title: 'KPI card row',
    widget: 'OrvainKpiCardRowMetric',
    builder: (context) => const OrvainKpiCardRowMetric(),
  ),
  BlockDemo(
    id: 'AreaTrendBlock',
    group: 'Data and metrics',
    title: 'Area trend chart',
    widget: 'OrvainAreaTrendBlock',
    builder: (context) => const OrvainAreaTrendBlock(),
  ),
  BlockDemo(
    id: 'GaugeBlock',
    group: 'Data and metrics',
    title: 'Gauge',
    widget: 'OrvainGaugeBlock',
    builder: (context) => const OrvainGaugeBlock(),
  ),
  BlockDemo(
    id: 'UsageTargetBlock',
    group: 'Data and metrics',
    title: 'Usage target',
    widget: 'OrvainUsageTargetBlock',
    builder: (context) => const OrvainUsageTargetBlock(),
  ),
  BlockDemo(
    id: 'CompactRowsBlock',
    group: 'Data and metrics',
    title: 'Compact table rows',
    widget: 'OrvainCompactRowsBlock',
    builder: (context) => const OrvainCompactRowsBlock(),
  ),
  BlockDemo(
    id: 'InteractiveMapLite',
    group: 'Data and metrics',
    title: 'Interactive map (lite)',
    widget: 'OrvainInteractiveMapLite',
    builder: (context) => const OrvainInteractiveMapLite(),
  ),
  BlockDemo(
    id: 'AccordionItemsBlock',
    group: 'Lists and feeds',
    title: 'Accordion items',
    widget: 'OrvainAccordionItemsBlock',
    builder: (context) => const OrvainAccordionItemsBlock(),
  ),
  BlockDemo(
    id: 'WorkspaceSettingsBlock',
    group: 'Lists and feeds',
    title: 'Settings list',
    widget: 'OrvainWorkspaceSettingsBlock',
    builder: (context) => const OrvainWorkspaceSettingsBlock(),
  ),
  BlockDemo(
    id: 'GettingStartedBlock',
    group: 'Lists and feeds',
    title: 'Getting started checklist',
    widget: 'OrvainGettingStartedBlock',
    builder: (context) => const OrvainGettingStartedBlock(),
  ),
  BlockDemo(
    id: 'TabbedInboxBlock',
    group: 'Lists and feeds',
    title: 'Tabbed inbox',
    widget: 'OrvainTabbedInboxBlock',
    builder: (context) => OrvainTabbedInboxBlock(),
  ),
  BlockDemo(
    id: 'EventRowsBlock',
    group: 'Lists and feeds',
    title: 'Activity rows',
    widget: 'OrvainEventRowsBlock',
    builder: (context) => OrvainEventRowsBlock(),
  ),
  BlockDemo(
    id: 'TaskBoardBlock',
    group: 'Lists and feeds',
    title: 'Task board',
    widget: 'OrvainTaskBoardBlock',
    builder: (context) => const OrvainTaskBoardBlock(),
  ),
  BlockDemo(
    id: 'MarketingNavbarBlock',
    group: 'Navigation and overlays',
    title: 'Marketing navbar',
    widget: 'OrvainMarketingNavbarBlock',
    builder: (context) => const OrvainMarketingNavbarBlock(),
  ),
  BlockDemo(
    id: 'ChevronEndsBlock',
    group: 'Navigation and overlays',
    title: 'Pagination',
    widget: 'OrvainChevronEndsBlock',
    builder: (context) => const OrvainChevronEndsBlock(),
  ),
  BlockDemo(
    id: 'CommandMenusSuggestedBlock',
    group: 'Navigation and overlays',
    title: 'Command menu',
    widget: 'OrvainCommandMenusSuggestedBlock',
    builder: (context) => const OrvainCommandMenusSuggestedBlock(),
  ),
  BlockDemo(
    id: 'StatusModalBlock',
    group: 'Navigation and overlays',
    title: 'Status modal',
    widget: 'OrvainStatusModalBlock',
    builder: (context) => const OrvainStatusModalBlock(),
  ),
  BlockDemo(
    id: 'SimpleAlertBlock',
    group: 'Navigation and overlays',
    title: 'Simple alert',
    widget: 'OrvainSimpleAlertBlock',
    builder: (context) => const OrvainSimpleAlertBlock(),
  ),
  BlockDemo(
    id: 'TourSpotlightBlock',
    group: 'Navigation and overlays',
    title: 'Tour spotlight',
    widget: 'OrvainTourSpotlightBlock',
    builder: (context) => const OrvainTourSpotlightBlock(),
  ),
];
