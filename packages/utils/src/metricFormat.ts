/**
 * Number text for the KPI metric blocks (latency, noise, score, week
 * comparison): fixed decimals and seconds, so a block never builds the string
 * by hand.
 */
import { metricSigned } from './metricBlocks';

/** 1.8 · 2.0: a figure with a fixed number of decimals. */
export const metricFixed = (n: number, dp = 1): string => n.toFixed(dp);

/** 1.8s: seconds with one decimal. */
export const metricSeconds = (n: number, dp = 1): string => `${metricFixed(n, dp)}s`;

/** +0.3s · −0.1s: a change in seconds, with a true minus. */
export const metricSignedSeconds = (n: number, dp = 1): string => `${metricSigned(n, dp)}s`;
