import { render } from '@testing-library/vue';
import { describe, expect, it } from 'vitest';
import { iconBreadcrumbSepArrow, iconMegaChevronRight, iconRocket, registerIcons, type IconDefinition } from '@orvain/icons';
import BreadcrumbSeparator from '../components/BreadcrumbSeparator/BreadcrumbSeparator.vue';
import { websiteIcons as c } from '../../../../tests/cases/WebsiteIcons';

/** First path `d` of an icon definition: enough to tell which glyph rendered. */
const d = (icon: IconDefinition) => /d="([^"]+)"/.exec(icon.body)![1]!;
const has = (el: Element, icon: IconDefinition) => el.innerHTML.includes(d(icon));

// The Calendar case passes the event icon by name, which an app registers.
registerIcons(iconRocket);

describe(c.name, () => {
  it(c.separatorChevron, () => {
    const { container } = render(BreadcrumbSeparator, { props: { type: 'chevron' } });
    expect(has(container, iconMegaChevronRight)).toBe(true);
  });

  it(c.separatorArrow, () => {
    const { container } = render(BreadcrumbSeparator, { props: { type: 'arrow' } });
    expect(has(container, iconBreadcrumbSepArrow)).toBe(true);
  });

});
