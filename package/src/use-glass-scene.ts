import { useIsomorphicEffect } from '@mantine/hooks';
import { useState } from 'react';

/** The element behind the glass, or a ref to it. */
export type GlassScene = HTMLElement | React.RefObject<HTMLElement | null> | null;

// Frames without a move before the copies stop being followed.
const SETTLE = 12;
// The least time, in ms, between two copies of a scene that keeps changing.
const RECOPY = 200;
const GLASS = '[data-glass-mode]';
// What the scene inherits from its parent, and its copy would otherwise inherit from the glass.
const INHERITED = [
  'color',
  'direction',
  'font-family',
  'font-size',
  'font-style',
  'font-weight',
  'letter-spacing',
  'line-height',
  'text-align',
  'text-transform',
  'white-space',
  'word-spacing',
];
// What the copy must not carry: a second id, a second member of a form or a radio group, a
// focus or a sound of its own, a second answer to a test's query.
const DROPPED = new Set([
  'id',
  'name',
  'autofocus',
  'autoplay',
  'data-testid',
  'data-test-id',
  'data-test',
  'data-cy',
]);
const EVENTS = [
  'scroll',
  'pointerdown',
  'pointerup',
  'keydown',
  'keyup',
  'transitionrun',
  'transitionend',
  'animationstart',
  'animationend',
  'load',
];

const followers = new Set<() => boolean>();
let frame = 0;
let quiet = 0;

function step() {
  frame = 0;
  let moved = false;
  followers.forEach((place) => {
    moved = place() || moved;
  });
  quiet = moved ? 0 : quiet + 1;
  if (followers.size && quiet < SETTLE) {
    frame = requestAnimationFrame(step);
  }
}

// Something may have moved a glass or its scene: follow the copies until they rest. Nothing
// reports a move as such, so the page's activity starts a few frames of looking.
function wake() {
  quiet = 0;
  if (!frame && followers.size) {
    frame = requestAnimationFrame(step);
  }
}

const drag = (event: Event) => {
  if ((event as PointerEvent).buttons) {
    wake();
  }
};

function follow(place: () => boolean) {
  const options = { capture: true, passive: true };
  if (!followers.size) {
    EVENTS.forEach((type) => document.addEventListener(type, wake, options));
    document.addEventListener('pointermove', drag, options);
    window.addEventListener('resize', wake);
  }
  followers.add(place);
  wake();
  return () => {
    followers.delete(place);
    if (followers.size) return;
    EVENTS.forEach((type) => document.removeEventListener(type, wake, options));
    document.removeEventListener('pointermove', drag, options);
    window.removeEventListener('resize', wake);
    cancelAnimationFrame(frame);
    frame = 0;
  };
}

const important = (node: HTMLElement, rules: [string, string][]) =>
  rules.forEach(([property, value]) => node.style.setProperty(property, value, 'important'));

// A node of the copy and everything under it, in one pass: nothing is cloned to be thrown away.
function copyNode(node: Node, root: boolean): Node | null {
  if (!(node instanceof Element)) return node.cloneNode(false);
  if (node instanceof HTMLScriptElement || node.hasAttribute('data-glass-copy')) return null;
  const copy = node.cloneNode(false) as Element;
  copy.getAttributeNames().forEach((name) => {
    // An image keeps its source; a frame would load its page again, a film its sound.
    const source = name === 'src' || name === 'srcdoc';
    if (source ? copy instanceof HTMLIFrameElement : DROPPED.has(name) || name.startsWith('on')) {
      copy.removeAttribute(name);
    }
  });
  // A glass in the scene, this one included, keeps its box in the copy, empty and hidden: removed,
  // it would let what follows it in the flow move up under the glass; whole, its label would be on
  // the page twice.
  if (!root && node instanceof HTMLElement && copy instanceof HTMLElement && node.matches(GLASS)) {
    copy.removeAttribute('data-glass-mode');
    important(copy, [
      ['visibility', 'hidden'],
      ['box-sizing', 'border-box'],
      ['width', `${node.offsetWidth}px`],
      ['height', `${node.offsetHeight}px`],
    ]);
    return copy;
  }
  if (copy instanceof HTMLMediaElement) {
    copy.muted = true;
    copy.preload = 'none';
  }
  if (copy instanceof HTMLCanvasElement) {
    // A canvas clones blank: draw what the original shows now.
    try {
      copy.getContext('2d')?.drawImage(node as HTMLCanvasElement, 0, 0);
    } catch {
      // An empty or lost canvas stays blank.
    }
  }
  node.childNodes.forEach((child) => {
    const next = copyNode(child, false);
    if (next) copy.appendChild(next);
  });
  return copy;
}

/** An inert, decorative copy of the scene: no glass, no script, nothing that exists or runs twice. */
function copyScene(scene: HTMLElement) {
  const copy = copyNode(scene, true) as HTMLElement;
  // The copy fills the box that stands in for the scene's, wherever the scene's own rules put it.
  important(copy, [
    ['position', 'absolute'],
    ['inset', '0'],
    ['margin', '0'],
    ['width', '100%'],
    ['height', '100%'],
    ['box-sizing', 'border-box'],
  ]);
  return copy;
}

// The colour behind the scene. Under a copy of a scene with no background of its own, it keeps the
// live page from showing through the glass unbent.
function backdropColor(scene: HTMLElement) {
  for (let node = scene.parentElement; node; node = node.parentElement) {
    const color = getComputedStyle(node).backgroundColor;
    if (color && !/^transparent$|[,/]\s*0\)$/.test(color)) return color;
  }
  return 'Canvas';
}

function mirror(host: HTMLElement, scene: HTMLElement) {
  const box = document.createElement('span');
  box.setAttribute('data-glass-copy', '');
  box.style.cssText = 'display:block;position:absolute;contain:layout style';
  host.replaceChildren(box);
  let last = '';
  let copied = 0;
  let size = '';
  let timer: ReturnType<typeof setTimeout> | undefined;
  const measure = () => `${scene.offsetWidth} ${scene.offsetHeight}`;

  // What the copy takes from the page around the scene: the text style it inherits there, and the
  // colour behind it.
  const restyle = () => {
    const parent = scene.parentElement;
    if (parent) {
      const style = getComputedStyle(parent);
      INHERITED.forEach((name) => box.style.setProperty(name, style.getPropertyValue(name)));
    }
    box.style.backgroundColor = backdropColor(scene);
  };

  const copy = () => {
    const again = copied > 0;
    copied = Date.now();
    size = measure();
    restyle();
    box.replaceChildren(copyScene(scene));
    if (again) {
      // An entrance played once: a new copy shows its end, not the entrance again.
      box.getAnimations?.({ subtree: true }).forEach((animation) => {
        try {
          animation.finish();
        } catch {
          // An endless animation has no end to jump to.
        }
      });
    }
  };

  // By left and top, never a transform: Safari 27 bends a transformed copy in the wrong place.
  const place = () => {
    const glass = host.getBoundingClientRect();
    const behind = scene.getBoundingClientRect();
    // From the centre of the glass: a root scaled while pressed keeps what is under its centre.
    const next = [
      host.offsetWidth / 2 - (glass.left + glass.width / 2 - behind.left),
      host.offsetHeight / 2 - (glass.top + glass.height / 2 - behind.top),
      scene.offsetWidth || behind.width,
      scene.offsetHeight || behind.height,
    ].map((value) => `${Math.round(value * 100) / 100}px`);
    const key = next.join(' ');
    if (key === last) return false;
    last = key;
    [box.style.left, box.style.top, box.style.width, box.style.height] = next;
    return true;
  };

  // What happens inside a glass (its layers, its light, its content, this copy) is not the scene,
  // and neither is a style on something that only carries a glass, such as its drag handle.
  const counts = (record: MutationRecord) => {
    const node = record.target instanceof Element ? record.target : record.target.parentElement;
    const glass = node?.closest(GLASS);
    if (!node || (glass && glass !== scene && scene.contains(glass))) return false;
    return record.type !== 'attributes' || node === scene || !node.querySelector(GLASS);
  };

  const recopy = () => {
    if (timer !== undefined) return;
    timer = setTimeout(
      () => {
        timer = undefined;
        copy();
      },
      Math.max(0, copied + RECOPY - Date.now())
    );
  };

  copy();
  place();
  const unfollow = follow(place);
  const sizes =
    typeof ResizeObserver === 'undefined'
      ? null
      : new ResizeObserver(() => {
          wake();
          // A resized scene may resize the glasses in it, whose boxes the copy holds at a size.
          if (measure() !== size) recopy();
        });
  sizes?.observe(host);
  sizes?.observe(scene);
  const changes =
    typeof MutationObserver === 'undefined'
      ? null
      : new MutationObserver((records) => {
          // A colour scheme set on the root changes the colour behind the scene, not the scene.
          if (records.some((record) => record.target === document.documentElement)) restyle();
          if (records.some(counts)) recopy();
        });
  changes?.observe(scene, {
    subtree: true,
    childList: true,
    attributes: true,
    characterData: true,
  });
  changes?.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class', 'data-mantine-color-scheme'],
  });
  return () => {
    unfollow();
    sizes?.disconnect();
    changes?.disconnect();
    clearTimeout(timer);
    box.remove();
  };
}

/**
 * Keeps an inert copy of `scene` inside the element that takes `ref`, placed so it lines up with
 * the real one: what a CSS `filter` bends where the engine has no SVG `backdrop-filter`. `active`
 * says there is a scene to copy.
 */
export function useGlassScene(scene: GlassScene | undefined, enabled: boolean) {
  const [element, setElement] = useState<HTMLElement | null>(null);
  const [host, setHost] = useState<HTMLElement | null>(null);
  // A ref object says nothing when it fills, and a prop, a class or a style can move the glass
  // without an event: look after every render.
  useIsomorphicEffect(() => {
    setElement(!enabled || !scene ? null : 'nodeType' in scene ? scene : scene.current);
    if (element) wake();
  });
  useIsomorphicEffect(() => {
    if (!host || !element) return undefined;
    return mirror(host, element);
  }, [host, element]);
  return { active: enabled && element !== null, ref: setHost };
}
