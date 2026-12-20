import { useEffect } from 'react';

/** Where the light comes from: the rest angle (light from the upper left) in degrees. */
export const REST_ANGLE = 320;

type Light = 'pointer' | 'position';
interface Lit {
  node: HTMLElement;
  light: Light;
  angle: number;
  visible: boolean;
}

// One store for every instance: listeners come with the first and go with the last, updates
// are coalesced into one animation frame, and nothing runs between events.
const lit = new Set<Lit>();
const byNode = new Map<Element, Lit>();
let pointer: { x: number; y: number } | null = null;
let frame = 0;
let observer: IntersectionObserver | null = null;

function setAngle(item: Lit, target: number) {
  // The shortest way round, so the rest transition never spins the long way.
  const diff = ((((target - item.angle) % 360) + 540) % 360) - 180;
  item.angle += diff;
  item.node.style.setProperty('--glass-angle', `${Math.round(item.angle * 10) / 10}deg`);
}

function aim(item: Lit, x: number, y: number) {
  const rect = item.node.getBoundingClientRect();
  const dx = x - rect.left - rect.width / 2;
  const dy = y - rect.top - rect.height / 2;
  if (dx * dx + dy * dy < 64) return;
  item.node.removeAttribute('data-specular-rest');
  setAngle(item, (Math.atan2(dy, dx) * 180) / Math.PI + 90);
}

function rest(item: Lit) {
  if (item.node.hasAttribute('data-specular-rest')) return;
  item.node.setAttribute('data-specular-rest', '');
  setAngle(item, REST_ANGLE);
}

function update() {
  frame = 0;
  for (const item of lit) {
    if (!item.visible) continue;
    // 'position': a fixed lamp a quarter across, half a viewport above the top.
    if (item.light === 'position') aim(item, window.innerWidth * 0.25, -window.innerHeight * 0.5);
    else if (pointer) aim(item, pointer.x, pointer.y);
    else rest(item);
  }
}

function schedule() {
  if (!frame) frame = requestAnimationFrame(update);
}

function onPointerMove(event: PointerEvent) {
  if (event.pointerType === 'touch') return;
  pointer = { x: event.clientX, y: event.clientY };
  schedule();
}

function onPointerOut(event: PointerEvent) {
  // Leaving the document: the light goes back to rest.
  if (!event.relatedTarget) {
    pointer = null;
    schedule();
  }
}

const passive = { passive: true } as const;
const capture = { passive: true, capture: true } as const;

function attach() {
  window.addEventListener('pointermove', onPointerMove, passive);
  window.addEventListener('pointerout', onPointerOut, passive);
  window.addEventListener('scroll', schedule, capture);
  window.addEventListener('resize', schedule, passive);
  if (typeof IntersectionObserver !== 'undefined') {
    observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const item = byNode.get(entry.target);
        if (item) item.visible = entry.isIntersecting;
      }
      schedule();
    });
  }
}

function detach() {
  window.removeEventListener('pointermove', onPointerMove);
  window.removeEventListener('pointerout', onPointerOut);
  window.removeEventListener('scroll', schedule, true);
  window.removeEventListener('resize', schedule);
  observer?.disconnect();
  observer = null;
  cancelAnimationFrame(frame);
  frame = 0;
  pointer = null;
}

function canHover() {
  return typeof window.matchMedia !== 'function' || !window.matchMedia('(hover: none)').matches;
}

/**
 * Turns the light of a glass towards the pointer or a lamp above the page, by setting
 * `--glass-angle` on `node`. Under reduced motion, or for a fixed or absent light, it does nothing.
 */
export function useGlassLight(node: HTMLElement | null, light: unknown, reduceMotion: boolean) {
  useEffect(() => {
    if (!node || reduceMotion || (light !== 'pointer' && light !== 'position')) return undefined;
    if (lit.size === 0) attach();
    // On a device that cannot hover, the pointer light follows the scroll instead.
    const item: Lit = {
      node,
      light: light === 'pointer' && canHover() ? 'pointer' : 'position',
      angle: REST_ANGLE,
      visible: observer === null,
    };
    lit.add(item);
    byNode.set(node, item);
    observer?.observe(node);
    schedule();
    return () => {
      lit.delete(item);
      byNode.delete(node);
      observer?.unobserve(node);
      node.style.removeProperty('--glass-angle');
      node.removeAttribute('data-specular-rest');
      if (lit.size === 0) detach();
    };
  }, [node, light, reduceMotion]);
}
