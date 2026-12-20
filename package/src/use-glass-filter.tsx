import React, { useEffect, useId, useState } from 'react';
import { displacementMap } from './displacement';

export interface GlassOptics {
  /** Width of the refracting edge in CSS pixels. @default 22 */
  bezel?: number;
  /** Strength of the inward displacement, from 0 to 1. @default 0.6 */
  refraction?: number;
  /** Separation of the red, green and blue samples, from 0 to 1. @default 0.15 */
  dispersion?: number;
}
export interface UseGlassFilterOptions extends GlassOptics {
  /** Override the radius in pixels, or pass the current CSS radius to remeasure on change. */
  radius?: number | string;
  /** Skip measurement and texture generation. */
  enabled?: boolean;
}
interface Texture {
  width: number;
  height: number;
  url: string;
  edge: number;
}
const channels = [
  '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0',
  '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0',
  '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0',
];
const unit = (value: number) => (Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 0);

function Filter({
  id,
  texture,
  scale,
  dispersion,
}: {
  id: string;
  texture: Texture;
  scale: number;
  dispersion: number;
}) {
  const { width, height, url } = texture;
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
            xlinkHref={url}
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
                  <feDisplacementMap
                    in="SourceGraphic"
                    in2="map"
                    xChannelSelector="R"
                    yChannelSelector="G"
                    scale={scale * (1 - (i * dispersion) / 2)}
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

/** Attach ref to the measured HTML element, render defs once and apply filter to the pixels to bend. */
export function useGlassFilter<T extends HTMLElement = HTMLDivElement>({
  bezel = 22,
  refraction = 0.6,
  dispersion = 0.15,
  radius,
  enabled = true,
}: UseGlassFilterOptions = {}) {
  const id = `glass-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const [element, ref] = useState<T | null>(null);
  const [texture, setTexture] = useState<Texture | null>(null);
  const strength = unit(refraction);
  const active = enabled && strength > 0 && bezel > 0 && Number.isFinite(bezel);
  useEffect(() => {
    if (!element || !active) {
      setTexture(null);
      return undefined;
    }
    let frame = 0;
    function measure(node: T) {
      const width = node.offsetWidth;
      const height = node.offsetHeight;
      if (!width || !height) {
        setTexture(null);
        return;
      }
      const limit = Math.min(width, height) / 2;
      const css = getComputedStyle(node).borderTopLeftRadius;
      const value = parseFloat(css) || 0;
      const corner =
        typeof radius === 'number' ? radius : css.endsWith('%') ? (value * limit) / 50 : value;
      const r = Math.min(limit, Math.max(0, corner));
      const edge = Math.min(limit, bezel);
      try {
        const url = displacementMap(width, height, r, edge);
        setTexture((prev) =>
          url &&
          prev?.url === url &&
          prev.width === width &&
          prev.height === height &&
          prev.edge === edge
            ? prev
            : url
              ? { width, height, edge, url }
              : null
        );
      } catch {
        // Canvas can be unavailable or restricted by the user's privacy settings.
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
    window.addEventListener('resize', schedule);
    return () => {
      observer?.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', schedule);
    };
  }, [element, active, bezel, radius]);
  const ready = active && texture;
  return {
    id,
    ref,
    filter: ready ? `url(#${id})` : undefined,
    defs: ready ? (
      <Filter
        id={id}
        texture={ready}
        scale={ready.edge * strength * 4.4}
        dispersion={unit(dispersion)}
      />
    ) : null,
  };
}
