import type { OrvainMessages } from '../types';
import { calendarMonth } from './calendar';
import { color } from './color';
import { common } from './common';
import { dataSignIn } from './dataSignIn';
import { data } from './data';
import { dataFormStacked } from './dataFormStacked';
import { arDataFilterTable } from './filterTable';
import { arDataPopoverContext } from './popoverContext';
import { arPopoversLinks } from './popoversLinks';
import { arDataPopoverData } from './popoverData';
import { arDataMetricPopover } from './metricPopover';
import { arDataKpiMetricBlocksB } from './kpiMetricBlocksB';
import { arPopoverPassword } from './popoverPassword';
import { breadcrumbFolded } from './breadcrumbFolded';
import { dataBreadcrumbGlide } from './breadcrumbGlide';
import { breadcrumbMenus } from './breadcrumbMenus';
import { arDataCommandMenus } from './commandMenus';
import { dates } from './dates';
import { editor } from './editor';
import { forms } from './forms';
import { formApplication } from './formApplication';
import { general } from './general';
import { aiBlocks } from './aiBlocks';
import { aiPanelState } from './aiPanelState';
import { billing } from './billing';
import { media } from './media';
import { marketing } from './marketing';
import { navigation } from './navigation';
import { map } from './map';
import { buttonGroups } from './buttonGroups';
import { dataProgress } from './progress';
import { timePickers } from './timePickers';
import { dataTables } from './tablesShared';
import { tablesTb } from './tablesTb';

/** Every interface word in Arabic. The tests check it has every English key. */
export const orvainMessagesAr: OrvainMessages = {
  ...common,
  ...forms,
  ...dates,
  ...editor,
  ...data,
  ...dataFormStacked,
  ...formApplication,
  ...arDataFilterTable,
  ...arDataPopoverContext,
  ...arPopoversLinks,
  ...arDataPopoverData,
  ...arDataMetricPopover,
  ...arDataKpiMetricBlocksB,
  ...arPopoverPassword,
  ...breadcrumbFolded,
  ...breadcrumbMenus,
  ...dataBreadcrumbGlide,
  ...arDataCommandMenus,
  ...calendarMonth,
  ...dataProgress,
  ...timePickers,
  ...color,
  ...navigation,
  ...buttonGroups,
  ...general,
  ...map,
  ...aiBlocks,
  ...aiPanelState,
  ...billing,
  ...media,
  ...marketing,
  ...dataSignIn,
  ...dataTables,
  ...tablesTb,
};
