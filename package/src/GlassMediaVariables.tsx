import {
  filterProps,
  getBaseValue,
  getRadius,
  getSortedBreakpoints,
  InlineStyles,
  keys,
  type MantineBreakpointsValues,
  type MantineRadius,
  type StyleProp,
  useMantineTheme,
} from '@mantine/core';
import React from 'react';

type Breakpoint = keyof MantineBreakpointsValues;
export interface GlassDimensions {
  radius?: StyleProp<MantineRadius>;
  bezel?: StyleProp<number>;
  frost?: StyleProp<number>;
}

const isObject = (value: unknown) => typeof value === 'object' && value !== null;

/** True when one of the dimensions changes with the breakpoint. */
export function isResponsive({ radius, bezel, frost }: GlassDimensions) {
  return isObject(radius) || isObject(bezel) || isObject(frost);
}

// Plain px, never rem(): the filter hook reads --glass-bezel back as a number.
// A fraction from 0 to 1; anything else, NaN included, is 0.
export const unit = (value: number) =>
  Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 0;

export const toPx = (value: number | undefined) =>
  value === undefined || !Number.isFinite(value) ? undefined : `${Math.max(0, value)}px`;

// The base value without a breakpoint, else only the value an object gives that breakpoint.
function at<T>(input: StyleProp<T> | undefined, breakpoint?: Breakpoint): T | undefined {
  if (!breakpoint) return getBaseValue(input);
  return isObject(input) ? (input as Partial<Record<Breakpoint, T>>)[breakpoint] : undefined;
}

export function GlassMediaVariables({
  selector,
  radius,
  bezel,
  frost,
}: GlassDimensions & { selector: string }) {
  const { breakpoints } = useMantineTheme();
  const variables = (breakpoint?: Breakpoint) => {
    const r = at(radius, breakpoint);
    return filterProps({
      '--glass-radius': r === undefined ? undefined : getRadius(r),
      '--glass-bezel': toPx(at(bezel, breakpoint)),
      '--glass-frost': toPx(at(frost, breakpoint)),
    }) as React.CSSProperties;
  };
  const media = getSortedBreakpoints(keys(breakpoints), breakpoints)
    .map(({ value }) => ({ query: `(min-width: ${breakpoints[value]})`, styles: variables(value) }))
    .filter(({ styles }) => keys(styles).length > 0);
  return <InlineStyles selector={selector} styles={variables()} media={media} />;
}
