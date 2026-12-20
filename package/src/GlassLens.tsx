import { polymorphicFactory, type PolymorphicFactory, type StylesApiProps } from '@mantine/core';
import React from 'react';
import type { GlassFactory } from './Glass';
import {
  GlassSurface,
  type GlassBaseProps,
  type GlassCssVariables,
  type GlassStylesNames,
} from './GlassSurface';
import classes from './Glass.module.css';

export interface GlassLensProps extends GlassBaseProps, StylesApiProps<GlassFactory> {
  /** Decorative copy of the scene. Use a non-interactive image or markup without duplicate IDs. */
  backdrop: React.ReactNode;
  /** Horizontal sample offset in pixels, e.g. the lens left position within the scene. */
  offsetX?: number;
  /** Vertical sample offset in pixels, e.g. the lens top position within the scene. */
  offsetY?: number;
  /** Scale of the sampled scene around the lens center. @default 1 */
  zoom?: number;
}
export type GlassLensFactory = PolymorphicFactory<{
  props: GlassLensProps;
  defaultComponent: 'div';
  defaultRef: HTMLDivElement;
  stylesNames: GlassStylesNames;
  vars: GlassCssVariables;
}>;
export const GlassLens = polymorphicFactory<GlassLensFactory>((props) => (
  <GlassSurface {...props} lens />
));
GlassLens.classes = classes;
GlassLens.displayName = 'GlassLens';
