// ============================================================================
// Free tier — the curated component subset available on the free plan.
// Mirrors the "Free Components" grouping in Storybook (apps/storybook-vue).
//
// This file imports from the component folders directly, not through the
// `./primitives` / `./blocks` barrels. That keeps the free build to exactly the
// components listed here (see `pnpm build:free`): a barrel would pull every
// component into the build graph.
// ============================================================================

// Actions
export { FlatButton } from './components/FlatButton';
export { LinkButton } from './components/LinkButton';
export { FlatTertiaryButton } from './components/FlatTertiaryButton';
export { SkeuomorphicButton } from './components/SkeuomorphicButton';
export { ButtonGroup, ButtonGroupItem } from './components/ButtonGroup';

// Displaying Data
export { Avatar } from './components/Avatar';
export { AvatarGroup } from './components/AvatarGroup';
export { CompactAvatarGroup } from './components/CompactAvatarGroup';
export { ContentLabelWithIconNames as ContentLabel } from './components/ContentLabel';
export { Badge } from './components/Badge';
export { AvatarStatusBadge } from './components/AvatarStatusBadge';
export { Tag } from './components/Tag';
export { SkeuomorphicTag } from './components/SkeuomorphicTag';
export { Table, TableRow } from './components/Table';
export { TableHeaderCell } from './components/TableHeaderCell';
export { TableCell } from './components/TableCell';
export { ContentDivider } from './components/ContentDivider';
export { KbdKey } from './components/KbdKey';
export { KbdShortcutGroup } from './components/KbdShortcutGroup';
export { ProgressTrack } from './components/ProgressTrack';
export { GaugeTrack } from './components/GaugeTrack';
export { RatingBar } from './components/RatingBar';

// Feedback
export { TooltipWithIconNames as Tooltip, TooltipTriggerWithIconNames as TooltipTrigger } from './components/Tooltip';
export { Banner } from './components/Banner';
export { default as InlineAlert } from './components/blocks/overlay/InlineAlert/InlineAlert.vue';
export { default as ToastProvider, useToast } from './components/blocks/overlay/Toast/Toast.vue';

// Form
export { Checkbox } from './components/Checkbox';
export { CheckboxWithLabel } from './components/CheckboxWithLabel';
export { Radio } from './components/Radio';
export { RadioLabel } from './components/RadioLabel';
export { ColorPicker } from './components/ColorPicker';
export { DatePicker, DatePickerInput } from './components/DatePicker';
export { OtpInput } from './components/OtpInput';
export { DropzoneField } from './components/DropzoneField';
export { FileDropZone } from './components/FileDropZone';
export { FileTypeIcon } from './components/FileTypeIcon';
export { FieldHintText } from './components/FieldHintText';
export { DropdownField, SelectGroup } from './components/DropdownField';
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
export { Navbar } from './components/Navbar';
export { StepIndicatorWithIconNames as StepIndicator } from './components/StepIndicator';
export { PaginationGroup } from './components/PaginationGroup';

// Overlays
export { default as CommandMenuBlock } from './components/blocks/overlay/CommandMenuBlock/CommandMenuBlock.vue';
export { default as CommandMenuItem } from './components/blocks/overlay/CommandMenuBlock/CommandMenuItem.vue';
export { default as CommandMenuFooter } from './components/blocks/overlay/CommandMenuBlock/CommandMenuFooter.vue';
export { default as CommandMenuSearch } from './components/blocks/overlay/CommandMenuBlock/CommandMenuSearch.vue';
export { default as CommandMenuFilterTags } from './components/blocks/overlay/CommandMenuBlock/CommandMenuFilterTags.vue';
export { default as CommandMenuGroup } from './components/blocks/overlay/CommandMenuBlock/CommandMenuGroup.vue';
export { default as ConfirmModal } from './components/blocks/overlay/ConfirmModal/ConfirmModal.vue';
export { default as ContextPopover } from './components/blocks/overlay/Popover/ContextPopover.public';

// Layout: the free tier ships the V1 accordion only (the full package keeps v2 and v3).
export { default as Accordion } from './components/Accordion/variants/AccordionV1.vue';

// Prop types for the free components only. The full package exports the types of
// every component; the free package must not mention the paid ones.
export type * from './components/FlatButton';
export type * from './components/LinkButton';
export type * from './components/FlatTertiaryButton';
export type * from './components/SkeuomorphicButton';
export type * from './components/ButtonGroup';
export type * from './components/Avatar';
export type * from './components/AvatarGroup';
export type * from './components/CompactAvatarGroup';
export type * from './components/ContentLabel';
export type * from './components/Badge';
export type * from './components/AvatarStatusBadge';
export type * from './components/Tag';
export type * from './components/SkeuomorphicTag';
export type * from './components/Table';
export type * from './components/TableHeaderCell';
export type * from './components/TableCell';
export type * from './components/ContentDivider';
export type * from './components/KbdKey';
export type * from './components/KbdShortcutGroup';
export type * from './components/ProgressTrack';
export type * from './components/GaugeTrack';
export type * from './components/RatingBar';
export type * from './components/Tooltip';
export type * from './components/Banner';
export type * from './components/blocks/overlay/InlineAlert/InlineAlert.vue';
export type * from './components/blocks/overlay/Toast/Toast.vue';
export type * from './components/Checkbox';
export type * from './components/CheckboxWithLabel';
export type * from './components/Radio';
export type * from './components/RadioLabel';
export type * from './components/ColorPicker';
export type * from './components/DatePicker';
export type * from './components/OtpInput';
export type * from './components/DropzoneField';
export type * from './components/FileDropZone';
export type * from './components/FileTypeIcon';
export type * from './components/FieldHintText';
export type * from './components/DropdownField';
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
export type * from './components/Navbar';
export type * from './components/StepIndicator';
export type * from './components/PaginationGroup';
export type * from './components/blocks/overlay/CommandMenuBlock/CommandMenuBlock.vue';
export type * from './components/blocks/overlay/CommandMenuBlock/CommandMenuItem.vue';
export type * from './components/blocks/overlay/CommandMenuBlock/CommandMenuFooter.vue';
export type * from './components/blocks/overlay/CommandMenuBlock/CommandMenuSearch.vue';
export type * from './components/blocks/overlay/CommandMenuBlock/CommandMenuFilterTags.vue';
export type * from './components/blocks/overlay/CommandMenuBlock/CommandMenuGroup.vue';
export type * from './components/blocks/overlay/ConfirmModal/ConfirmModal.vue';
export type * from './components/blocks/overlay/Popover/ContextPopover.public';
export type * from './components/Accordion/variants/AccordionV1.vue';
