// ============================================================================
// Free tier — the curated component subset available on the free plan.
// Mirrors the "Free Components" grouping in Storybook (apps/storybook-vue).
//
// This file imports from the component folders directly, not through the
// `./primitives` / `./blocks` barrels. That keeps the free build to exactly the
// components listed here (see `pnpm build:free`): a barrel would pull every
// component into the build graph.
// ============================================================================

// Language
export { OrvainProvider } from './components/OrvainProvider';
export { orvainMessagesEn, orvainMessagesFr, orvainMessagesAr, formatMessage } from '@orvain/utils';
export type { OrvainMessages, OrvainMessageKey, OrvainMessageValues } from '@orvain/utils';

// Actions
export { FlatButton } from './components/FlatButton';
export { Link } from './components/Link';
/** @deprecated Use `Link` with `variant="standalone"`. */
export { LinkButton } from './components/LinkButton';
export { SkeuomorphicButton } from './components/SkeuomorphicButton';

// Displaying Data
export { Avatar } from './components/Avatar';
export { AvatarGroup } from './components/AvatarGroup';
export { CompactAvatarGroup } from './components/CompactAvatarGroup';
export { ContentLabelWithIconNames as ContentLabel } from './components/ContentLabel';
export { Badge } from './components/Badge';
export { AvatarStatusBadge } from './components/AvatarStatusBadge';
export { AvatarButton } from './components/AvatarButton';
export { Tag } from './components/Tag';
export { TableSortHeader } from './components/TableSortHeader';
export { ContentDivider } from './components/ContentDivider';
export { KbdKey } from './components/KbdKey';
export { KbdShortcutGroup } from './components/KbdShortcutGroup';
export { RatingBar } from './components/RatingBar';

// Feedback
export { TooltipWithIconNames as Tooltip, TooltipTriggerWithIconNames as TooltipTrigger } from './components/Tooltip';
export { Alert } from './components/Alert';
export { Banner } from './components/Banner';
export { default as ToastProvider, useToast } from './components/blocks/overlay/Toast/Toast.vue';

// Form
export { Checkbox } from './components/Checkbox';
export { CheckboxWithLabel } from './components/CheckboxWithLabel';
export { Radio } from './components/Radio';
export { DatePicker, DatePickerInput } from './components/DatePicker';
export { OtpInput } from './components/OtpInput';
export { FileDropZone } from './components/FileDropZone';
export { FileTypeIcon } from './components/FileTypeIcon';
export { FieldHintText } from './components/FieldHintText';
export { FieldLabel } from './components/FieldLabel';
export { SelectOptionWithIconNames as SelectOption } from './components/SelectOption';
export { Slider } from './components/Slider';
export { RangeSlider } from './components/RangeSlider';
export { Switch } from './components/Switch';
export { SwitchWithLabel } from './components/SwitchWithLabel';
export { TextAreaWithIconNames as TextArea } from './components/TextArea';
export { Input } from './components/Input';

// Layout
export { BreadcrumbsWithIconNames as Breadcrumbs } from './components/Breadcrumbs';
export { SegmentedControlWithIconNames as SegmentedControl } from './components/SegmentedControl';
export { HorizontalTabMenuWithIconNames as HorizontalTabMenu } from './components/HorizontalTabMenu';
export { VerticalTabMenuWithIconNames as VerticalTabMenu } from './components/VerticalTabMenu';

// Navigation
export { StepIndicatorWithIconNames as StepIndicator } from './components/StepIndicator';

// Overlays
export { default as ContextPopover } from './components/blocks/overlay/Popover/ContextPopover.public';

// Prop types for the free components only. The full package exports the types of
// every component; the free package must not mention the paid ones.
export type * from './components/FlatButton';
export type * from './components/Link';
export type * from './components/LinkButton';
export type * from './components/SkeuomorphicButton';
export type * from './components/Avatar';
export type * from './components/AvatarGroup';
export type * from './components/CompactAvatarGroup';
export type * from './components/ContentLabel';
export type * from './components/Badge';
export type * from './components/AvatarStatusBadge';
export type * from './components/AvatarButton';
export type * from './components/Tag';
export type * from './components/TableSortHeader';
export type * from './components/ContentDivider';
export type * from './components/KbdKey';
export type * from './components/KbdShortcutGroup';
export type * from './components/RatingBar';
export type * from './components/Tooltip';
export type * from './components/Alert';
export type * from './components/Banner';
export type * from './components/blocks/overlay/Toast/Toast.vue';
export type * from './components/OrvainProvider';
export type * from './components/Checkbox';
export type * from './components/CheckboxWithLabel';
export type * from './components/Radio';
export type * from './components/DatePicker';
export type * from './components/OtpInput';
export type * from './components/FileDropZone';
export type * from './components/FileTypeIcon';
export type * from './components/FieldHintText';
export type * from './components/FieldLabel';
export type * from './components/SelectOption';
export type * from './components/Slider';
export type * from './components/RangeSlider';
export type * from './components/Switch';
export type * from './components/SwitchWithLabel';
export type * from './components/TextArea';
export type * from './components/Input';
export type * from './components/Breadcrumbs';
export type * from './components/SegmentedControl';
export type * from './components/HorizontalTabMenu';
export type * from './components/VerticalTabMenu';
export type * from './components/StepIndicator';
export type * from './components/blocks/overlay/Popover/ContextPopover.public';

// Everyday blocks — whole blocks on the free plan (approved 2026-11-19). The
// exports match ./blocks so a project moving to the full package changes only
// the import path.
export { default as AccordionItemsBlock } from './components/blocks/data/AccordionItemsBlock/AccordionItemsBlock.vue';
export type { AccordionItemsBlockProps } from './components/blocks/data/AccordionItemsBlock/AccordionItemsBlock.vue';
export type { AccordionItem, AccordionItemsDress, AccordionItemsMark, AccordionItemsVariant, AccordionItemTag, AccordionItemTagTone } from '@orvain/utils';
export { PhoneSignInBlock } from './components/blocks/auth/PhoneSignInBlock';
export type { PhoneSignInBlockProps } from './components/blocks/auth/PhoneSignInBlock';
export { ContactFormBlock } from './components/blocks/forms/ContactFormBlock';
export type { ContactFormBlockProps, ContactFormTeamMember, ContactFormValues } from './components/blocks/forms/ContactFormBlock';
export { default as WorkspaceSettingsBlock } from './components/blocks/lists/WorkspaceSettingsBlock/WorkspaceSettingsBlock.public';
export type { WorkspaceSettingsBlockProps } from './components/blocks/lists/WorkspaceSettingsBlock/WorkspaceSettingsBlock.vue';
export { default as KpiCardRowMetric } from './components/blocks/metrics/KpiCardRowMetric/KpiCardRowMetric.vue';
export type { KpiCardRowMetricProps } from './components/blocks/metrics/types';
export { AreaTrendBlock } from './components/blocks/metrics/AreaTrendBlock';
export type { AreaTrendBlockProps } from './components/blocks/metrics/AreaTrendBlock';
export { TabbedInboxBlock } from './components/blocks/notifications/TabbedInboxBlock';
export type { TabbedInboxBlockProps } from './components/blocks/notifications/TabbedInboxBlock';
export type { NfItem, NfStack, NfReaction, NfFile, NfEventType } from '@orvain/utils';
export { default as EventRowsBlock } from './components/blocks/activityFeed/EventRowsBlock/EventRowsBlock.public';
export type { EventRowsBlockProps } from './components/blocks/activityFeed/EventRowsBlock/EventRowsBlock.vue';
export { default as TaskBoardBlock } from './components/blocks/kanban/TaskBoardBlock/TaskBoardBlock.vue';
export type { TaskBoardBlockProps } from './components/blocks/kanban/TaskBoardBlock/TaskBoardBlock.vue';
export type { TaskBoardAddDetail, TaskBoardColumn, TaskBoardFilters, TaskBoardMoveDetail, TaskBoardPerson, TaskBoardPriority, TaskBoardStatus, TaskBoardTask, TaskBoardUpdateDetail } from '@orvain/utils';
export { default as GettingStartedBlock } from './components/blocks/lists/GettingStartedBlock/GettingStartedBlock.vue';
export type { GettingStartedBlockProps } from './components/blocks/lists/GettingStartedBlock/GettingStartedBlock.vue';
export type { GettingStartedStepData, GettingStartedTaskData, GettingStartedProgress } from './components/blocks/lists/ListParts/types';
export { TourSpotlightBlockWithIconNames as TourSpotlightBlock } from './components/blocks/onboarding/TourSpotlightBlock';
export type { TourSpotlightBlockProps } from './components/blocks/onboarding/TourSpotlightBlock';

// AI blocks, and the lite versions of four Pro blocks (agent plan, agent
// monitor, flow connector, interactive map).
export { default as AiThinking } from './components/blocks/ai/AiThinking/AiThinking.public';
export type { AiThinkingProps, AiThinkingStatus, AiThinkingStep, AiThinkingStepState, AiThinkingAppearance, AiThinkingSource } from './components/blocks/ai/AiThinking/AiThinking.vue';
export { default as AiFeedback } from './components/blocks/ai/AiFeedback/AiFeedback.vue';
export type { AiFeedbackProps, AiFeedbackReason, AiFeedbackStatus, AiFeedbackValue } from './components/blocks/ai/AiFeedback/AiFeedback.vue';
export { default as AiContext } from './components/blocks/ai/AiContext/AiContext.vue';
export type { AiContextProps, AiContextPart, AiContextPerson, AiContextFile, AiContextTurns, AiContextSummary, AiContextSummaryLine, AiContextAppearance, AiContextRow } from './components/blocks/ai/AiContext/AiContext.vue';
export { default as AiToolCalls } from './components/blocks/ai/AiToolCalls/AiToolCalls.vue';
export type { AiToolCallsProps, AiToolCallsStatus, AiToolCallsCall, AiToolCallsAsk } from './components/blocks/ai/AiToolCalls/AiToolCalls.vue';
export { default as AgentMonitorLite } from './components/blocks/agent/AgentMonitorLite/AgentMonitorLite.vue';
export type { AgentMonitorLiteProps, AgentMonitorLiteStep, AgentMonitorLiteStatus, AgentMonitorLiteStepStatus } from './components/blocks/agent/AgentMonitorLite/AgentMonitorLite.vue';
export { default as AgentPlanLite } from './components/blocks/agent/AgentPlanLite/AgentPlanLite.public';
export type { AgentPlanLiteProps, AgentPlanLiteStep, AgentPlanLiteStepStatus } from './components/blocks/agent/AgentPlanLite/AgentPlanLite.vue';
export { default as AiRecommendation } from './components/blocks/ai/AiRecommendation/AiRecommendation.vue';
export type { AiRecommendationProps, AiRecommendationStatus, AiRecommendationChart, AiRecommendationBasis, AiRecommendationWay, AiRecommendationOutcome } from './components/blocks/ai/AiRecommendation/AiRecommendation.vue';
export { default as InteractiveMapLite } from './components/blocks/map/InteractiveMapLite/InteractiveMapLite.vue';
export type { InteractiveMapLiteProps, InteractiveMapLitePlace } from './components/blocks/map/InteractiveMapLite/InteractiveMapLite.vue';
export { default as FlowConnectorLite } from './components/blocks/canvas/FlowConnectorLite/FlowConnectorLite.vue';
export type { FlowConnectorLiteProps, FlowConnectorLiteStep, FlowConnectorLiteStepStatus } from './components/blocks/canvas/FlowConnectorLite/FlowConnectorLite.vue';
export { default as ModelPickerBlock } from './components/blocks/dropdowns/ModelPickerBlock/ModelPickerBlock.vue';
export type { ModelPickerBlockProps } from './components/blocks/dropdowns/ModelPickerBlock/ModelPickerBlock.vue';

// Command menu, dropzone, upload field and radio card blocks: the closest new designs to the old free
// CommandMenuBlock, DropzoneField and RadioLabel they replace.
export { CommandMenusSuggestedBlock } from './components/blocks/commandMenus/CommandMenusSuggestedBlock';
export type { CommandMenusSuggestedBlockProps } from './components/blocks/commandMenus/CommandMenusSuggestedBlock';
export { default as DropzoneBlock } from './components/blocks/upload/DropzoneBlock/DropzoneBlock.vue';
export type { DropzoneBlockProps } from './components/blocks/upload/DropzoneBlock/DropzoneBlock.vue';
export { default as UploadFieldBlock } from './components/blocks/upload/UploadFieldBlock/UploadFieldBlock.vue';
export type { UploadFieldBlockProps } from './components/blocks/upload/UploadFieldBlock/UploadFieldBlock.vue';
export { RadioCardChoiceBlockWithIconNames as RadioCardChoiceBlock } from './components/blocks/radios/RadioCardChoiceBlock';
export type { RadioCardChoiceBlockProps } from './components/blocks/radios/RadioCardChoiceBlock';

// Closest new blocks for the old free Navbar, Table, InlineAlert, GaugeTrack, ProgressTrack,
// DropdownField, ButtonGroup, PaginationGroup and ConfirmModal they replace.
export { default as MarketingNavbarBlock } from './components/blocks/nav/MarketingNavbarBlock/MarketingNavbarBlock.vue';
export type { MarketingNavbarBlockProps, MarketingNavbarGlideBlockProps, MarketingNavbarInkBlockProps, CompactNavbarBlockProps, CompactNavbarGlideBlockProps, CompactNavbarInkBlockProps, AppTopBarBlockProps, AppTopBarGlideBlockProps, AppTopBarInkBlockProps } from './components/blocks/nav/NavbarParts/types';
export { default as CompactRowsBlock } from './components/blocks/tables/CompactRowsBlock/CompactRowsBlock.vue';
export type { CompactRowsBlockProps } from './components/blocks/tables/CompactRowsBlock/types';
export { default as SimpleAlertBlock } from './components/blocks/alerts/SimpleAlertBlock/SimpleAlertBlock.vue';
export type { SimpleAlertBlockProps } from './components/blocks/alerts/SimpleAlertBlock/SimpleAlertBlock.vue';
export { default as GaugeBlock } from './components/blocks/progress/GaugeBlock/GaugeBlock.vue';
export type { GaugeBlockProps } from './components/blocks/progress/GaugeBlock/GaugeBlock.vue';
export { default as UsageTargetBlock } from './components/blocks/progress/UsageTargetBlock/UsageTargetBlock.vue';
export type { UsageTargetBlockProps, UsageTargetMeter } from './components/blocks/progress/UsageTargetBlock/UsageTargetBlock.vue';
export { default as DropdownFieldBlock } from './components/blocks/dropdowns/DropdownFieldBlock/DropdownFieldBlock.vue';
export type { DropdownFieldBlockProps } from './components/blocks/dropdowns/DropdownFieldBlock/DropdownFieldBlock.vue';
export { ButtonGroupBlock } from './components/blocks/groups/ButtonGroupBlock';
export type { ButtonGroupBlockProps } from './components/blocks/groups/ButtonGroupBlock';
export { ChevronEndsBlock } from './components/blocks/nav/ChevronEndsBlock';
export type { ChevronEndsBlockProps } from './components/blocks/nav/ChevronEndsBlock';
export { default as StatusModalBlock } from './components/blocks/overlay/StatusModalBlock/StatusModalBlock.vue';
export type { StatusModalBlockProps } from './components/blocks/overlay/StatusModalBlock/StatusModalBlock.vue';
// Replaces the old standalone colour picker panel.
export { ColorPickerBlock } from './components/blocks/color/ColorPickerBlock';
export type { ColorPickerBlockProps } from './components/blocks/color/ColorPickerBlock';
