import {
  Box,
  createVarsResolver,
  getAutoContrastValue,
  getRadius,
  getThemeColor,
  useProps,
  useRandomClassName,
  useMantineTheme,
  useStyles,
  type BoxProps,
  type MantineColor,
  type MantineRadius,
  type StyleProp,
} from '@mantine/core';
import { useMergedRef, useReducedMotion } from '@mantine/hooks';
import React, { useState, useSyncExternalStore } from 'react';
import type { GlassFactory, GlassProps } from './Glass';
import type { GlassLensProps } from './GlassLens';
import { GlassMediaVariables, isResponsive, toPx } from './GlassMediaVariables';
import { useGlassFilter } from './use-glass-filter';
import { useGlassLight } from './use-glass-light';
import classes from './Glass.module.css';

export type GlassStylesNames = 'root' | 'surface' | 'refraction' | 'backdrop' | 'tint' | 'rim';
export type GlassCssVariables = {
  root:
    | '--glass-radius'
    | '--glass-bezel'
    | '--glass-frost'
    | '--glass-tint'
    | '--glass-tint-opacity'
    | '--glass-angle'
    | '--glass-rim-size'
    | '--glass-shadow'
    | '--glass-color';
};
/** The pointer, a lamp above the page (the element's position), a fixed angle in degrees, or no light. */
export type GlassSpecular = 'pointer' | 'position' | number | false;

export interface GlassBaseProps extends BoxProps {
  /** Content displayed on the glass, as direct children of the root */
  children?: React.ReactNode;
  /** Corner radius: a theme key or any CSS length, responsive. @default xl */
  radius?: StyleProp<MantineRadius>;
  /** Width in px of the band, from the edge inward, where the surface bends; at most a third of the short side, responsive. @default 22 */
  bezel?: StyleProp<number>;
  /** How far the bezel bends what is behind it, from 0 (flat) to 1. @default 0.6 */
  refraction?: number;
  /** Colour fringe in the bezel, from 0 (none, and a single displacement pass) to 1. @default 0.15 */
  dispersion?: number;
  /** Blur of what is behind, in px, responsive; the frosted tier adds 10 px. @default 2 */
  frost?: StyleProp<number>;
  /** Colour laid over the glass at 30% (42% in the frosted tier); without it, a neutral veil of the color scheme. It does not change the text colour */
  tint?: MantineColor;
  /** Where the rim light comes from: `pointer`, `position` (a lamp above the page, so the light turns as the element scrolls), a fixed angle in degrees (0 is up, clockwise), or `false` for no light. @default pointer */
  specular?: GlassSpecular;
  /** Raises the neutral veil so the color scheme's text keeps 4.5:1 over any backdrop; no effect with `tint`. @default theme.autoContrast */
  autoContrast?: boolean;
}

const glassDefaultProps = {
  radius: 'xl',
  bezel: 22,
  refraction: 0.6,
  dispersion: 0.15,
  frost: 2,
  specular: 'pointer',
} as const;

const varsResolver = createVarsResolver<GlassFactory>(
  (theme, { radius, bezel, frost, tint, specular }) => {
    // Responsive dimensions belong to GlassMediaVariables, which inline styles would override.
    const responsive = isResponsive({ radius, bezel, frost });
    return {
      root: {
        '--glass-radius':
          responsive || radius === undefined ? undefined : getRadius(radius as MantineRadius),
        '--glass-bezel': responsive ? undefined : toPx(bezel as number | undefined),
        '--glass-frost': responsive ? undefined : toPx(frost as number | undefined),
        '--glass-tint': tint ? getThemeColor(tint, theme) : undefined,
        // Declared for the Styles API, set by the stylesheet or the user, never by a prop.
        '--glass-tint-opacity': undefined,
        '--glass-rim-size': undefined,
        '--glass-shadow': undefined,
        '--glass-color': undefined,
        '--glass-angle':
          typeof specular === 'number' && Number.isFinite(specular) ? `${specular}deg` : undefined,
      },
    };
  }
);

// CSS.supports alone also succeeds in engines that parse an SVG backdrop filter and ignore it.
let backdropSupport: boolean | undefined;
const detectBackdrop = () =>
  (backdropSupport ??=
    'chrome' in window && !!window.CSS?.supports?.('backdrop-filter', 'url(#glass)'));
const subscribe = () => () => {};
// Once per page; the server render and hydration see the frosted tier.
const useBackdropSupport = (check: boolean) =>
  useSyncExternalStore(
    subscribe,
    () => check && detectBackdrop(),
    () => false
  );

type SurfaceProps = GlassProps &
  Partial<Pick<GlassLensProps, 'backdrop' | 'offsetX' | 'offsetY' | 'zoom'>> & {
    lens?: boolean;
    ref?: React.Ref<HTMLElement>;
  };

/** The shared body of Glass and Glass.Lens. */
export function GlassSurface(input: SurfaceProps) {
  const name = input.lens ? 'GlassLens' : 'Glass';
  const props = useProps(name, { ...glassDefaultProps, mode: 'auto' } as const, input);
  const {
    lens,
    ref,
    children,
    radius,
    bezel,
    refraction,
    dispersion,
    frost,
    tint,
    specular,
    autoContrast,
    mode,
    backdrop,
    offsetX = 0,
    offsetY = 0,
    zoom = 1,
    className,
    classNames,
    style,
    styles,
    unstyled,
    vars,
    attributes,
    mod,
    ...others
  } = props;
  const theme = useMantineTheme();
  const responsive = isResponsive({ radius, bezel, frost });
  const scope = useRandomClassName();
  const getStyles = useStyles<GlassFactory>({
    name,
    props,
    classes,
    className: [className, responsive ? scope : undefined].filter(Boolean).join(' ') || undefined,
    classNames,
    style,
    styles,
    unstyled,
    vars,
    attributes,
    varsResolver,
  });
  const reduceMotion = useReducedMotion();
  const supported = useBackdropSupport(!lens && mode === 'auto');
  const optics = useGlassFilter<HTMLSpanElement>({
    refraction,
    dispersion,
    // Radius and bezel are read from the element's CSS, which knows the breakpoint.
    deps: [radius, bezel],
    enabled: !unstyled && (lens || mode === 'refract' || (mode === 'auto' && supported)),
  });
  const [surface, setSurface] = useState<HTMLSpanElement | null>(null);
  const surfaceRef = useMergedRef(optics.ref, setSurface);
  useGlassLight(surface, specular, reduceMotion);
  const tinted = !!tint;
  const light = specular === false ? undefined : typeof specular === 'number' ? 'fixed' : specular;
  const tier = lens ? 'lens' : optics.filter ? 'refract' : 'frosted';
  return (
    <Box
      {...getStyles('root', { focusable: true })}
      {...others}
      ref={ref as React.Ref<HTMLDivElement>}
      mod={[
        {
          'glass-mode': tier,
          tinted,
          specular: light,
          'auto-contrast': !tinted && getAutoContrastValue(autoContrast, theme),
        },
        mod,
      ]}
    >
      {responsive && (
        <GlassMediaVariables selector={`.${scope}`} radius={radius} bezel={bezel} frost={frost} />
      )}
      {optics.defs}
      <Box
        component="span"
        {...getStyles('surface')}
        ref={surfaceRef}
        aria-hidden="true"
        inert
        __vars={{ '--glass-filter': optics.filter }}
      >
        <span {...getStyles('refraction')}>
          {lens && (
            <Box
              component="span"
              {...getStyles('backdrop')}
              __vars={{ '--glass-zoom': String(Math.max(0.01, zoom)) }}
            >
              <span
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  transform: `translate(${-offsetX}px, ${-offsetY}px)`,
                }}
              >
                {backdrop}
              </span>
            </Box>
          )}
        </span>
        <span {...getStyles('tint')} />
        {specular !== false && <span {...getStyles('rim')} />}
      </Box>
      {children}
    </Box>
  );
}
