import React, { useEffect, useId, useState } from 'react';
import { displacementMap, RIM_SHIFT } from './displacement';

export interface UseGlassFilterOptions {
  /** Width in px of the band where the surface bends; at most a third of the short side. Without it, the element's `--glass-bezel`, else 22 */
  bezel?: number;
  /** How far the bezel bends what is behind it, from 0 to 1. @default 0.6 */
  refraction?: number;
  /** Colour fringe in the bezel, from 0 to 1. @default 0.15 */
  dispersion?: number;
  /** Corner radius in px. Without it, the element's top-left border radius */
  radius?: number;
  /** Values that change the element's radius or bezel through CSS without resizing it; the map is rebuilt when one changes */
  deps?: React.DependencyList;
  /** Skip measurement and texture generation. @default true */
  enabled?: boolean;
}

interface Texture {
  width: number;
  height: number;
  url: string;
  shift: number;
}

// One colour matrix per channel: red, green, blue.
const channels = [
  '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0',
  '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0',
  '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0',
];
const unit = (value: number) => (Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 0);

function Filter({ id, texture, dispersion }: { id: string; texture: Texture; dispersion: number }) {
  const { width, height, url } = texture;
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
        <filter
          id={id}
          x={0}
          y={0}
          width={width}
          height={height}
          filterUnits="userSpaceOnUse"
          primitiveUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feImage
            x={0}
            y={0}
            width={width}
            height={height}
            preserveAspectRatio="none"
            href={url}
            result="map"
          />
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
 * in a `backdrop-filter` or `filter`.
 */
export function useGlassFilter<T extends HTMLElement = HTMLDivElement>({
  bezel,
  refraction = 0.6,
  dispersion = 0.15,
  radius,
  deps,
  enabled = true,
}: UseGlassFilterOptions = {}) {
  const id = `glass-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const [element, ref] = useState<T | null>(null);
  const [texture, setTexture] = useState<Texture | null>(null);
  const strength = unit(refraction);
  const active = enabled && strength > 0 && (bezel === undefined || bezel > 0);
  const depsKey = JSON.stringify(deps ?? []);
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
      const band = bezel ?? (parseFloat(style.getPropertyValue('--glass-bezel')) || 22);
      if (!width || !height || !(band > 0)) {
        last = '';
        setTexture(null);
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
        setTexture(url && shift > 0 ? { width, height, url, shift } : null);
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
    measure(element);
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(schedule);
    observer?.observe(element, { box: 'border-box' });
    // A breakpoint can change the bezel or the radius without changing the box.
    window.addEventListener('resize', schedule);
    return () => {
      observer?.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', schedule);
    };
  }, [element, active, bezel, radius, strength, depsKey]);
  const ready = active ? texture : null;
  return {
    id,
    ref,
    filter: ready ? `url(#${id})` : undefined,
    defs: ready ? <Filter id={id} texture={ready} dispersion={unit(dispersion)} /> : null,
  };
}
