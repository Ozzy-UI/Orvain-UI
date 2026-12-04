/** Shared test-case titles for packages/{react,vue}/src/__tests__/SwitchToggleVariants.test.*
 *  (SwitchCheckIndicator, SwitchWithLabel, SwitchCard, IntegrationCard). */
export const switchToggleItem = {
  name: 'SwitchCheckIndicator',
  decorative: 'decorative without a name (aria-hidden, no role)',
  named: 'aria-label makes it role="img" with that name',
} as const;

export const switchToggleLabel = {
  name: 'SwitchWithLabel',
  role: 'renders a switch named by its label and described by its description',
  titleClick: 'clicking the title toggles the switch and reports the next state',
  readOnly: 'read-only: stays focusable, aria-readonly, and does not toggle',
  disabled: 'disabled: the switch is disabled and the link is hidden',
  disabledRoot: 'disabled marks the whole row aria-disabled; read-only does not',
  link: 'the link renders as an anchor with href, or a button that reports clicks',
  axe: 'has no axe violations',
} as const;

export const switchToggleCard = {
  name: 'SwitchCard',
  role: 'renders a switch named by the card label and described by its description',
  cardClick: 'clicking anywhere on the card toggles the switch once',
  switchAriaLabel: 'switchAriaLabel overrides the switch name',
  controlled: 'controlled: reports the next state without toggling itself',
  disabled: 'disabled / read-only: card clicks do not toggle',
  disabledRoot: 'disabled marks the card content (title, description) aria-disabled; read-only does not',
} as const;

export const integrationToggle = {
  name: 'IntegrationCard',
  role: 'renders a switch named by the brand label and a "Manage <label>" button',
  toggle: 'uncontrolled: the switch toggles and reports the next state',
  manage: 'Manage reports clicks',
  disabled: 'disabled: switch and Manage are disabled',
  disabledRoot: 'disabled marks the whole card aria-disabled',
  manageName: 'the manage button name starts with its visible label ("Configure Slack")',
} as const;
