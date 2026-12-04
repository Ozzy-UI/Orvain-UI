import type { OrvainTranslate } from '../i18n';
import type { AlertBlockLabels } from './alertCopy';
import type { InsightBlockLabels } from './insightMachines';
import type { ToastBlockLabels } from './toastBlock';

/** The chrome words of the alert blocks, read from the active language (the demo content stays as authored). */
export function alertBlockLabels(t: OrvainTranslate): Partial<AlertBlockLabels> {
  return {
    statusGroup: t('data.alertBlocks.statusGroup'),
    success: t('data.alertBlocks.success'),
    info: t('data.alertBlocks.info'),
    warning: t('data.alertBlocks.warning'),
    error: t('data.alertBlocks.error'),
    dismiss: t('data.alertBlocks.dismiss'),
    showDetails: t('data.alertBlocks.showDetails'),
    hideDetails: t('data.alertBlocks.hideDetails'),
    staysOpen: t('data.alertBlocks.staysOpen'),
    closesIn: t('data.alertBlocks.closesIn'),
    seconds: t('data.alertBlocks.seconds'),
    paused: t('data.alertBlocks.paused'),
    pausedOpen: t('data.alertBlocks.pausedOpen'),
    working: t('data.alertBlocks.working'),
    cancel: t('data.alertBlocks.cancel'),
    closed: t('data.alertBlocks.closed'),
    showAgain: t('data.alertBlocks.showAgain'),
    pinned: t('data.alertBlocks.pinned'),
    secondsLeft: t('data.alertBlocks.secondsLeft'),
    secondLeft: t('data.alertBlocks.secondLeft'),
    timerNote: t('data.alertBlocks.timerNote'),
  };
}

export function toastBlockLabels(t: OrvainTranslate): Partial<ToastBlockLabels> {
  return {
    dismiss: t('data.alertBlocks.dismiss'),
    region: t('data.alertBlocks.region'),
    earlier: t('data.alertBlocks.earlier'),
    more: t('data.alertBlocks.more'),
    moreOne: t('data.alertBlocks.moreOne'),
    moreMany: t('data.alertBlocks.moreMany'),
    info: t('data.alertBlocks.info'),
    warning: t('data.alertBlocks.warning'),
    success: t('data.alertBlocks.success'),
    error: t('data.alertBlocks.error'),
    update: t('data.alertBlocks.update'),
    cancel: t('data.alertBlocks.cancel'),
    showFiles: t('data.alertBlocks.showFiles'),
    hideFiles: t('data.alertBlocks.hideFiles'),
    closeTray: t('data.alertBlocks.closeTray'),
    uploads: t('data.alertBlocks.uploads'),
    peek: t('data.alertBlocks.peek'),
    hide: t('data.alertBlocks.hide'),
    view: t('data.alertBlocks.view'),
    retry: t('data.alertBlocks.retry'),
  };
}

export function insightBlockLabels(t: OrvainTranslate): Partial<InsightBlockLabels> {
  return {
    dismiss: t('data.alertBlocks.dismissInsight'),
    dismissThis: t('data.alertBlocks.dismissThis'),
    hidden: t('data.alertBlocks.insightHidden'),
    hiddenUndo: t('data.alertBlocks.insightHiddenUndo'),
    restored: t('data.alertBlocks.insightRestored'),
    undo: t('data.alertBlocks.undo'),
    volume: t('data.alertBlocks.volume'),
    card: t('data.alertBlocks.card'),
    strip: t('data.alertBlocks.strip'),
    solid: t('data.alertBlocks.solid'),
    insightLast7: t('data.alertBlocks.insightLast7'),
    seeBreakdown: t('data.alertBlocks.seeBreakdown'),
    notUseful: t('data.alertBlocks.notUseful'),
    thanksNoted: t('data.alertBlocks.thanksNoted'),
    insights: t('data.alertBlocks.insights'),
    previous: t('data.alertBlocks.previous'),
    next: t('data.alertBlocks.next'),
    pause: t('data.alertBlocks.pause'),
    play: t('data.alertBlocks.play'),
    caughtUp: t('data.alertBlocks.caughtUp'),
    showAgain: t('data.alertBlocks.insightsAgain'),
    rotationOn: t('data.alertBlocks.rotationOn'),
    rotationPaused: t('data.alertBlocks.rotationPaused'),
  };
}
