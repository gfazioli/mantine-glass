import React, { useEffect, useId, useRef, useState } from 'react';
import { displacementMap, RIM_SHIFT, unit } from './displacement';
import { useBackdropSupport } from './support';

export interface UseGlassFilterOptions {
  /** Width in px of the band where the surface bends; at most a third of the short side. Without it, the element's `--glass-bezel`, else 22 */
  bezel?: number;
  /** How far the bezel bends what is behind it, from 0 to 1. @default 0.6 */
  refraction?: number;
  /** Colour fringe in the bezel, from 0 to 1. @default 0.15 */
  dispersion?: number;
  /** Corner radius in px. Without it, the element's top-left border radius */
  radius?: number;
  /** Skip measurement and texture generation. @default true */
  enabled?: boolean;
}

interface Texture {
  url: string;
  shift: number;
  /** A new number for each new map or shift */
  version: number;
}

let minted = 0;

// One colour matrix per channel: red, green, blue.
const channels = [
  '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0',
  '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0',
  '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0',
];

function Filter({ id, texture, dispersion }: { id: string; texture: Texture; dispersion: number }) {
  // feDisplacementMap moves a pixel by scale × (channel − 0.5); the map's rim reaches RIM_SHIFT of that.
  const scale = texture.shift / RIM_SHIFT;
  return (
    <svg
      width="0"
      height="0"
      aria-hidden="true"
      focusable="false"
      style={{ position: 'absolute', pointerEvents: 'none' }}
    >
      <defs>
        {/* The region on the element's box: Safari draws nothing for a CSS filter whose region is
            in user space. The primitives stay in user space, so scale is in px, and the map,
            without a subregion of its own, fills the region. */}
        <filter
          id={id}
          x={0}
          y={0}
          width={1}
          height={1}
          filterUnits="objectBoundingBox"
          primitiveUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feImage preserveAspectRatio="none" href={texture.url} result="map" />
          {dispersion === 0 ? (
            <feDisplacementMap
              in="SourceGraphic"
              in2="map"
              xChannelSelector="R"
              yChannelSelector="G"
              scale={scale}
            />
          ) : (
            <>
              {channels.map((matrix, i) => (
                <React.Fragment key={matrix}>
                  {/* Blue bends most, as in glass: red 1 − 0.8d, green 1 − 0.4d, blue 1. */}
                  <feDisplacementMap
                    in="SourceGraphic"
                    in2="map"
                    xChannelSelector="R"
                    yChannelSelector="G"
                    scale={scale * (1 - (2 - i) * 0.4 * dispersion)}
                    result={`offset${i}`}
                  />
                  <feColorMatrix
                    in={`offset${i}`}
                    type="matrix"
                    values={matrix}
                    result={`channel${i}`}
                  />
                </React.Fragment>
              ))}
              <feBlend in="channel0" in2="channel1" mode="screen" result="rg" />
              <feBlend in="rg" in2="channel2" mode="screen" />
            </>
          )}
        </filter>
      </defs>
    </svg>
  );
}

/**
 * Builds the refraction filter for an element: attach `ref` to the element whose size the map
 * follows, render `defs` once, and use `filter` (a `url(#id)`, or undefined until the map exists)
 * in a `filter` (every engine) or a `backdrop-filter` (where `backdropSupported`).
 */
export function useGlassFilter<T extends HTMLElement = HTMLDivElement>({
  bezel,
  refraction = 0.6,
  dispersion = 0.15,
  radius,
  enabled = true,
}: UseGlassFilterOptions = {}) {
  const base = `glass-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const [element, ref] = useState<T | null>(null);
  // 'flat': measured, and there is nothing to bend.
  const [texture, setTexture] = useState<Texture | 'flat' | null>(null);
  const backdropSupported = useBackdropSupport();
  const remeasure = useRef(() => {});
  const strength = unit(refraction);
  const active = enabled && strength > 0 && (bezel === undefined || bezel > 0);
  useEffect(() => {
    if (!element || !active) {
      setTexture(null);
      return undefined;
    }
    let frame = 0;
    let last = '';
    function measure(node: T) {
      const width = node.offsetWidth;
      const height = node.offsetHeight;
      const style = getComputedStyle(node);
      const cssBezel = parseFloat(style.getPropertyValue('--glass-bezel'));
      const band = bezel ?? (Number.isFinite(cssBezel) ? cssBezel : 22);
      if (!width || !height) {
        last = '';
        setTexture(null);
        return;
      }
      if (!(band > 0)) {
        last = '';
        setTexture('flat');
        return;
      }
      const short = Math.min(width, height);
      const css = style.borderTopLeftRadius;
      const value = parseFloat(css) || 0;
      const corner = radius ?? (css.endsWith('%') ? (value * short) / 100 : value);
      const r = Math.min(short / 2, Math.max(0, corner));
      // A third of the short side at most, so the middle third stays flat on small controls.
      const edge = Math.min(short / 3, band);
      // The rim shows the backdrop 2.2 bezels further in, never past the centre.
      const shift = Math.min(strength * 2.2 * edge, short / 2 - 1);
      // The same geometry needs no new map: a window resize reaches every instance.
      const key = `${width} ${height} ${r} ${edge} ${shift}`;
      if (key === last) return;
      last = key;
      try {
        const url = displacementMap(width, height, r, edge);
        setTexture(!(shift > 0) ? 'flat' : url ? { url, shift, version: (minted += 1) } : null);
      } catch {
        // Canvas can be unavailable or restricted by the user's privacy settings.
        last = '';
        setTexture(null);
      }
    }
    const schedule = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        measure(element);
      });
    };
    remeasure.current = schedule;
    measure(element);
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(schedule);
    observer?.observe(element, { box: 'border-box' });
    // A breakpoint can change the bezel or the radius without changing the box.
    window.addEventListener('resize', schedule);
    return () => {
      remeasure.current = () => {};
      observer?.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', schedule);
    };
  }, [element, active, bezel, radius, strength]);
  // After every render: a prop, a class or a style can change the radius or the bezel without
  // resizing the element. The same geometry costs two reads and no new map.
  useEffect(() => remeasure.current());
  const ready = active && texture !== 'flat' ? texture : null;
  const fringe = unit(dispersion);
  // WebKit keeps drawing the old map and scales when they change under the same id, until the
  // element repaints: where the filter serves a CSS `filter`, each new graph gets a new id.
  const id =
    ready && !backdropSupported ? `${base}-${ready.version}-${Math.round(fringe * 1000)}` : base;
  return {
    id,
    ref,
    filter: ready ? `url(#${id})` : undefined,
    defs: ready ? <Filter id={id} texture={ready} dispersion={fringe} /> : null,
    /** Nothing to bend, by design: `refraction` 0 or a zero bezel. Not set while measuring */
    flat: enabled && (!active || texture === 'flat'),
    /** The engine refracts through the filter in `backdrop-filter`; `filter` works everywhere */
    backdropSupported,
  };
}
