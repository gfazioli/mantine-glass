import { polymorphicFactory, type PolymorphicFactory, type StylesApiProps } from '@mantine/core';
import React from 'react';
import {
  GlassSurface,
  type GlassBaseProps,
  type GlassCssVariables,
  type GlassStylesNames,
  varsResolver,
} from './GlassSurface';
import classes from './Glass.module.css';

export interface GlassLensProps extends GlassBaseProps, StylesApiProps<GlassLensFactory> {
  /** A decorative copy of the scene behind the lens, at the scene's size: an image, or markup without ids or controls */
  backdrop: React.ReactNode;
  /** Where the lens sits in the scene, horizontally, in px. @default 0 */
  offsetX?: number;
  /** Where the lens sits in the scene, vertically, in px. @default 0 */
  offsetY?: number;
  /** Magnification around the lens centre: 1 is life size, 2 a 2× magnifier. @default 1 */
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
  <GlassSurface {...(props as React.ComponentProps<typeof GlassSurface>)} lens />
));
GlassLens.classes = classes;
// The resolver reads only the props Glass and Glass.Lens share.
GlassLens.varsResolver = varsResolver as unknown as typeof GlassLens.varsResolver;
GlassLens.displayName = 'GlassLens';
