/** Figma "Skeuomorphic Buttons" instance used for row actions (node 8483:4869)
 *  is 28px / radius-12 with a 20px glyph — off SkeuomorphicButton's own
 *  viewport-driven ladder (24 → 32 → …), so it's pinned via the CSS custom
 *  properties the button exposes. Shared by the `button` (More) and
 *  `buttonGroup` (Delete / Edit) widgets. */
export const ROW_ACTION_BUTTON_STYLE = {
  '--skb-only-icon-size': '28px',
  '--skb-radius': '12px',
  '--skb-icon-size': '20px',
};
