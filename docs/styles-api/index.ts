import type { GlassFactory } from '@gfazioli/mantine-liquid-glass';
import type { StylesApiData } from '../components/styles-api.types';

const Glass: StylesApiData<GlassFactory> = {
  selectors: {
    root: 'Polymorphic container',
    surface: 'Rounded optical layers behind the content',
    filter: 'Live backdrop or lens filter',
    backdrop: 'Translated and scaled scene (Lens only)',
    tint: 'Translucent fill and inner shadows',
    rim: 'Directional edge highlight',
  },
  vars: {
    root: {
      '--glass-radius': 'Corner radius',
      '--glass-frost': 'Blur on a refracted surface',
      '--glass-fallback-frost': 'Blur when live refraction is unavailable',
      '--glass-tint': 'Theme color mixed into the surface',
    },
  },
  modifiers: [
    {
      modifier: 'data-glass-mode',
      selector: 'root',
      value: 'refract | frosted | lens',
      condition: 'Resolved rendering mode',
    },
    {
      modifier: 'data-specular',
      selector: 'root',
      value: 'pointer | position | static',
      condition: 'When rim light is enabled',
    },
  ],
};
export const STYLES_API_DATA = { Glass, GlassLens: Glass };
