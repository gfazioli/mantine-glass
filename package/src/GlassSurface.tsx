import {
  Box,
  createVarsResolver,
  getRadius,
  getThemeColor,
  useProps,
  useStyles,
  type BoxProps,
  type MantineColor,
  type MantineRadius,
} from '@mantine/core';
import { useMergedRef } from '@mantine/hooks';
import React, { useEffect, useState } from 'react';
import type { GlassFactory, GlassProps } from './Glass';
import type { GlassLensProps } from './GlassLens';
import { useGlassFilter, type GlassOptics } from './use-glass-filter';
import classes from './Glass.module.css';

export type GlassStylesNames = 'root' | 'surface' | 'filter' | 'backdrop' | 'tint' | 'rim';
export type GlassCssVariables = {
  root: '--glass-radius' | '--glass-tint' | '--glass-frost' | '--glass-fallback-frost';
};
export type GlassSpecular = 'pointer' | 'position' | 'static' | false;
export interface GlassBaseProps extends BoxProps, GlassOptics {
  /** Content displayed above the optical layers. */
  children?: React.ReactNode;
  /** Mantine radius token or CSS radius. @default xl */
  radius?: MantineRadius;
  /** Blur in CSS pixels. Defaults to zero with refraction, 12 in frosted mode. */
  frost?: number;
  /** Tint color, resolved against the Mantine theme and mixed with transparency. */
  tint?: MantineColor;
  /** Direction of the rim highlight. Set false to hide it. @default pointer */
  specular?: GlassSpecular;
}
const varsResolver = createVarsResolver<GlassFactory>((theme, { radius, tint, frost }) => ({
  root: {
    '--glass-radius': getRadius(radius),
    '--glass-tint': tint ? getThemeColor(tint, theme) : undefined,
    '--glass-frost': `${Math.max(0, frost ?? 0)}px`,
    '--glass-fallback-frost': `${Math.max(0, frost ?? 12)}px`,
  },
}));

// CSS.supports alone also succeeds on engines which parse but ignore SVG backdrop filters.
function useBackdropSupport(auto: boolean) {
  const [supported, setSupported] = useState(false);
  useEffect(() => {
    if (auto) {
      setSupported(
        'chrome' in window && !!window.CSS?.supports?.('backdrop-filter', 'url(#glass)')
      );
    }
  }, [auto]);
  return supported;
}

function useHighlight(specular: GlassSpecular, node: HTMLElement | null) {
  useEffect(() => {
    if (!node || specular === false || specular === 'static') return undefined;
    let frame = 0;
    const property = '--glass-angle';
    const clear = () => node.style.removeProperty(property);
    const point = (x: number, y: number) => {
      const rect = node.getBoundingClientRect();
      const dx = x - rect.left - rect.width / 2;
      const dy = y - rect.top - rect.height / 2;
      const angle = `${Math.round((Math.atan2(dy, dx) * 180) / Math.PI) + 90}deg`;
      if (node.style.getPropertyValue(property) !== angle) node.style.setProperty(property, angle);
    };
    function move(event: PointerEvent) {
      point(event.clientX, event.clientY);
    }
    function track() {
      point(window.innerWidth * 0.25, 0);
      frame = requestAnimationFrame(track);
    }
    const visibility =
      specular === 'position' && typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(([entry]) => {
            cancelAnimationFrame(frame);
            if (entry.isIntersecting) track();
          })
        : null;
    if (visibility) visibility.observe(node);
    else if (specular === 'position') track();
    else {
      node.addEventListener('pointermove', move);
      node.addEventListener('pointerleave', clear);
    }
    return () => {
      cancelAnimationFrame(frame);
      visibility?.disconnect();
      node.removeEventListener('pointermove', move);
      node.removeEventListener('pointerleave', clear);
      clear();
    };
  }, [node, specular]);
}

type SurfaceProps = GlassProps &
  Partial<Pick<GlassLensProps, 'backdrop' | 'offsetX' | 'offsetY' | 'zoom'>> & {
    lens?: boolean;
    ref?: React.Ref<HTMLElement>;
  };
export function GlassSurface(input: SurfaceProps) {
  const name = input.lens ? 'GlassLens' : 'Glass';
  const props = useProps(name, { radius: 'xl', specular: 'pointer', mode: 'auto' } as const, input);
  const {
    lens,
    ref,
    children,
    bezel,
    refraction,
    dispersion,
    radius,
    frost,
    tint,
    specular,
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
  const getStyles = useStyles<GlassFactory>({
    name,
    props,
    classes,
    className,
    classNames,
    style,
    styles,
    unstyled,
    vars,
    attributes,
    varsResolver,
  });
  const [node, setNode] = useState<HTMLElement | null>(null);
  const mergedRef = useMergedRef(ref, setNode);
  useHighlight(specular, node);
  const supported = useBackdropSupport(!lens && mode === 'auto');
  const optics = useGlassFilter<HTMLSpanElement>({
    bezel,
    refraction,
    dispersion,
    radius: getRadius(radius),
    enabled: !unstyled && (lens || mode === 'refract' || (mode === 'auto' && supported)),
  });
  const type = lens ? 'lens' : optics.filter ? 'refract' : 'frosted';
  return (
    <Box
      {...getStyles('root')}
      {...others}
      ref={mergedRef}
      mod={[{ 'glass-mode': type, specular }, mod]}
    >
      {optics.defs}
      <Box
        component="span"
        {...getStyles('surface')}
        ref={optics.ref}
        aria-hidden="true"
        inert
        __vars={{ '--glass-filter': optics.filter }}
      >
        <span {...getStyles('filter')}>
          {lens && (
            <Box
              component="span"
              {...getStyles('backdrop')}
              __vars={{
                '--glass-x': `${-offsetX}px`,
                '--glass-y': `${-offsetY}px`,
                '--glass-zoom': String(Math.max(0.01, zoom)),
              }}
            >
              {backdrop}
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
