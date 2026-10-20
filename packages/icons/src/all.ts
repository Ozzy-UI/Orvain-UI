// `import '@orvain/icons/all'`: registers every icon, so any icon name renders
// synchronously (and in server-rendered HTML). This puts all icons in the
// bundle (~100 KB gzipped); `registerIcons(…)` with the icons an app uses by
// name is the small alternative, and `import('@orvain/icons/all')` loads them
// lazily (names then draw once the chunk lands). Listed in package.json
// `sideEffects`.
import { iconRegistry } from './generated/registry';
import { registerIcons } from './name-store';

registerIcons(iconRegistry);
