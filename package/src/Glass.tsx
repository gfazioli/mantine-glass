import { polymorphicFactory, type PolymorphicFactory, type StylesApiProps } from '@mantine/core';
import React from 'react';
import { GlassLens } from './GlassLens';
import {
  GlassSurface,
  type GlassBaseProps,
  type GlassCssVariables,
  type GlassStylesNames,
  varsResolver,
} from './GlassSurface';
import type { GlassScene } from './use-glass-scene';
import classes from './Glass.module.css';

export interface GlassProps extends GlassBaseProps, StylesApiProps<GlassFactory> {
  /** `auto` refracts where the engine can (Chromium) and frosts elsewhere; `frosted` always frosts, for large panes or a backdrop that animates; `refract` skips detection, for tests. @default auto */
  mode?: 'auto' | 'refract' | 'frosted';
  /** The element behind the glass, or a ref to it. Where the engine cannot refract the live page (Safari, Firefox, every browser on iOS), `Glass` refracts an inert copy of it, kept in place, instead of frosting. Chromium does not need it */
  scene?: GlassScene;
}

export type GlassFactory = PolymorphicFactory<{
  props: GlassProps;
  defaultComponent: 'div';
  defaultRef: HTMLDivElement;
  stylesNames: GlassStylesNames;
  vars: GlassCssVariables;
  staticComponents: { Lens: typeof GlassLens };
}>;

export const Glass = polymorphicFactory<GlassFactory>((props) => <GlassSurface {...props} />);
Glass.classes = classes;
Glass.varsResolver = varsResolver;
Glass.displayName = 'Glass';
Glass.Lens = GlassLens;
