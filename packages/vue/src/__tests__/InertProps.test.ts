import { render, screen } from '@testing-library/vue';
import { defineComponent, h } from 'vue';
import { describe, expect, it } from 'vitest';

// Vue treats `inert` as a boolean (it sets the DOM property where the browser
// has one), so the components bind it directly
// (`:inert="open ? undefined : true"`); only React needs `inertProps`.
const Panel = defineComponent({
  props: { off: Boolean },
  setup: (props) => () => h('div', { 'data-testid': 'panel', inert: props.off ? true : undefined }),
});

describe('inertProps', () => {
  it('a true binding makes the element inert', () => {
    render(Panel, { props: { off: true } });
    expect(screen.getByTestId('panel')).toHaveAttribute('inert');
  });

  it('an undefined binding leaves inert out, also after it was on', async () => {
    const { rerender } = render(Panel, { props: { off: true } });
    await rerender({ off: false });
    expect(screen.getByTestId('panel')).not.toHaveAttribute('inert');
  });
});
