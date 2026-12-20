import type { GlassFactory, GlassLensFactory } from '@gfazioli/mantine-glass';
import type { StylesApiData } from '../components/styles-api.types';

const selectors = {
  root: 'The polymorphic element: radius, shadow and content colour; children are its direct children',
  surface: 'The optical layers behind the content, aria-hidden and inert',
  refraction:
    'Carries the backdrop filter (Glass) or the filter on the copy (Glass.Lens, Glass with a scene)',
  backdrop:
    'Holds the copy of the scene: magnified around the lens centre (Glass.Lens), or kept in line with the scene (Glass with a scene, outside Chromium)',
  tint: 'The veil or tint, the sheen, the hairline and the glow that faces the light',
  rim: 'The ring of light; not rendered when specular is false',
};

const vars = {
  root: {
    '--glass-radius': 'Corner radius, from the radius prop',
    '--glass-bezel': 'Width of the bending band in px, from the bezel prop',
    '--glass-frost': 'Blur in px, from the frost prop; the frosted tier adds 10px',
    '--glass-refraction':
      'From the refraction prop, 0 to 1: the depth of the edge the frosted tier draws',
    '--glass-dispersion':
      'From the dispersion prop, 0 to 1: the colour fringe the frosted tier draws',
    '--glass-tint': 'Tint colour, from the tint prop',
    '--glass-tint-opacity': 'How much of the tint covers the glass: 0.3, 0.42 in the frosted tier',
    '--glass-angle': 'Direction of the light, 0deg is up; set by the light or a number specular',
    '--glass-rim-size': 'Thickness of the ring of light: 1.5px',
    '--glass-shadow': 'Drop shadow, one value per color scheme',
    '--glass-color': 'Content colour: the color scheme text colour',
  },
};

const modifiers: StylesApiData<GlassFactory>['modifiers'] = [
  {
    modifier: 'data-glass-mode',
    selector: 'root',
    value: 'refract | frosted | lens',
    condition: 'The tier in use: refraction (Chromium), the frosted fallback, or Glass.Lens',
  },
  {
    modifier: 'data-specular',
    selector: 'root',
    value: 'pointer | position | fixed',
    condition: 'Where the light comes from; absent when specular is false',
  },
  { modifier: 'data-tinted', selector: 'root', condition: 'The tint prop is set' },
  {
    modifier: 'data-auto-contrast',
    selector: 'root',
    condition: 'autoContrast raises the veil (no tint)',
  },
  {
    modifier: 'data-specular-rest',
    selector: 'surface',
    condition: 'The light is easing back to rest',
  },
];

const Glass: StylesApiData<GlassFactory> = { selectors, vars, modifiers };
const GlassLens: StylesApiData<GlassLensFactory> = { selectors, vars, modifiers };

export const STYLES_API_DATA = { Glass, GlassLens };
