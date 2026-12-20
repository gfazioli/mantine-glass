import { polymorphicFactory, type PolymorphicFactory, type StylesApiProps } from '@mantine/core';
import React from 'react';
import { GlassLens } from './GlassLens';
import {
  GlassSurface,
  type GlassBaseProps,
  type GlassCssVariables,
  type GlassStylesNames,
} from './GlassSurface';
import classes from './Glass.module.css';

export interface GlassProps extends GlassBaseProps, StylesApiProps<GlassFactory> {
  /** Choose automatic enhancement, force the SVG backdrop filter or use only blur. @default auto */
  mode?: 'auto' | 'refract' | 'frosted';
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
Glass.displayName = 'Glass';
Glass.Lens = GlassLens;
