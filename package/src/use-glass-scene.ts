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

// Whether `glass` is taken as painted under `self`: earlier in the document, or holding it. A
// z-index that lifts an earlier glass above a later one is not seen.
const before = (glass: Element, self: Element | null) =>
  !!self &&
  glass !== self &&
  !!(glass.compareDocumentPosition(self) & Node.DOCUMENT_POSITION_FOLLOWING);

const FIELDS = 'button, fieldset, input, object, output, select, textarea';

// Each option's choice, a select with several included; inserted into its copy, the options of a
// clone fall back to the default one.
function choose(node: HTMLSelectElement, copy: Element | undefined) {
  if (!(copy instanceof HTMLSelectElement)) return;
  Array.from(node.options).forEach((option, index) => {
    const twin = copy.options[index];
    if (twin) twin.selected = option.selected;
  });
}

// What the user types or picks after the copy was made: a clone takes the value it had then. A
// radio also unchecks the rest of its group, which the copy's radios, without a name, are not.
function fill(node: EventTarget | null, pairs: WeakMap<Element, Element>) {
  if (node instanceof HTMLSelectElement) {
    choose(node, pairs.get(node));
  } else if (node instanceof HTMLTextAreaElement) {
    const copy = pairs.get(node);
    if (copy instanceof HTMLTextAreaElement) copy.value = node.value;
  } else if (node instanceof HTMLInputElement) {
    const group =
      node.type === 'radio' && node.name
        ? Array.from(document.getElementsByName(node.name))
        : [node];
    group.forEach((item) => {
      const copy = pairs.get(item);
      if (item instanceof HTMLInputElement && copy instanceof HTMLInputElement) {
        copy.checked = item.checked;
        if (item.type !== 'file') copy.value = item.value;
      }
    });
  }
}

// One copy of a scene as one glass sees it, and each element of the scene with its copy.
interface Copying {
  scene: HTMLElement;
  self: Element | null;
  pairs: WeakMap<Element, Element>;
  // The elements scrolled away from their start, which a clone is not.
  scrolled: Element[];
}

// A node of the copy and everything under it, in one pass: nothing is cloned to be thrown away.
function copyNode(node: Node, at: Copying): Node | null {
  if (!(node instanceof Element)) return node.cloneNode(false);
  if (node instanceof HTMLScriptElement || node.hasAttribute('data-glass-copy')) return null;
  const copy = node.cloneNode(false) as Element;
  at.pairs.set(node, copy);
  if (node.scrollTop || node.scrollLeft) at.scrolled.push(node);
  copy.getAttributeNames().forEach((name) => {
    // An image keeps its source; a frame would load its page again, a film its sound.
    const source = name === 'src' || name === 'srcdoc';
    if (source ? copy instanceof HTMLIFrameElement : DROPPED.has(name) || name.startsWith('on')) {
      copy.removeAttribute(name);
    }
  });
  // A field of the copy belongs to no form: required and left empty, it would stop the submit.
  if (copy.matches(FIELDS)) copy.setAttribute('form', '');
  if (
    node !== at.scene &&
    node instanceof HTMLElement &&
    copy instanceof HTMLElement &&
    node.matches(GLASS)
  ) {
    // A glass under this one shows, as on Chromium: flat, with its tier, veil, light and content,
    // without a copy of its own. This one and those above it keep their box, empty and hidden:
    // removed, what follows in the flow would move up under the glass.
    if (!before(node, at.self)) {
      copy.removeAttribute('data-glass-mode');
      important(copy, [
        ['visibility', 'hidden'],
        ['box-sizing', 'border-box'],
        ['width', `${node.offsetWidth}px`],
        ['height', `${node.offsetHeight}px`],
      ]);
      return copy;
    }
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
    const next = copyNode(child, at);
    if (next) copy.appendChild(next);
  });
  if (node instanceof HTMLSelectElement) choose(node, copy);
  return copy;
}

/** An inert, decorative copy of the scene, as one glass sees it: no id, script, sound or form of its own. */
function copyScene(at: Copying) {
  const copy = copyNode(at.scene, at) as HTMLElement;
  // The copy fills the box that stands in for the scene's, wherever the scene's own rules put it;
  // that box is placed from the scene's rectangle, which already holds the scene's transform.
  important(copy, [
    ['transform', 'none'],
    ['translate', 'none'],
    ['rotate', 'none'],
    ['scale', 'none'],
    ['position', 'absolute'],
    ['inset', '0'],
    ['margin', '0'],
    ['width', '100%'],
    ['height', '100%'],
    ['box-sizing', 'border-box'],
  ]);
  return copy;
}

// No colour at all: the keyword, or an alpha of zero, the fourth value of rgba() or after a slash.
// Never a zero blue: rgb(0, 0, 0) is black.
const CLEAR = /^transparent$|^rgba\((?:[^,]*,){3}\s*0(?:\.0*)?\s*\)$|\/\s*0(?:\.0*)?%?\s*\)$/;

// The colour behind the scene. Under a copy of a scene with no background of its own, it keeps the
// live page from showing through the glass unbent.
function backdropColor(scene: HTMLElement) {
  for (let node = scene.parentElement; node; node = node.parentElement) {
    const color = getComputedStyle(node).backgroundColor;
    if (color && !CLEAR.test(color)) return color;
  }
  return 'Canvas';
}

function mirror(host: HTMLElement, scene: HTMLElement) {
  const box = document.createElement('span');
  box.setAttribute('data-glass-copy', '');
  box.style.cssText = 'display:block;position:absolute;contain:layout style';
  host.replaceChildren(box);
  const self = host.closest(GLASS);
  let pairs = new WeakMap<Element, Element>();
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
    const at: Copying = { scene, self, pairs: new WeakMap(), scrolled: [] };
    box.replaceChildren(copyScene(at));
    pairs = at.pairs;
    at.scrolled.forEach(scrolls);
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

  // A scroll inside the scene: the copy of what scrolled scrolls with it.
  const scrolls = (target: EventTarget | null) => {
    const copy = target instanceof Element ? pairs.get(target) : undefined;
    if (copy) {
      copy.scrollTop = (target as Element).scrollTop;
      copy.scrollLeft = (target as Element).scrollLeft;
    }
  };
  const onScroll = (event: Event) => scrolls(event.target);
  const onField = (event: Event) => fill(event.target, pairs);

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

  // What changes the copy. Not a copy (the copies' moves, every frame they follow, leave first),
  // nor what happens in a glass the copy holds empty, nor the light and layers in the inert surface
  // of one it shows. A style on something that carries glasses, such as a drag handle, counts when
  // one of them shows.
  const counts = (record: MutationRecord) => {
    const node = record.target instanceof Element ? record.target : record.target.parentElement;
    if (!node || node.closest('[data-glass-copy]')) return false;
    const glass = node.closest(GLASS);
    if (glass && glass !== scene && scene.contains(glass)) {
      return before(glass, self) && node.closest('[inert]')?.parentElement !== glass;
    }
    if (record.type !== 'attributes' || record.attributeName !== 'style' || node === scene) {
      return true;
    }
    const carried = Array.from(node.querySelectorAll(GLASS));
    return carried.length === 0 || carried.some((item) => before(item, self));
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
  document.addEventListener('scroll', onScroll, { capture: true, passive: true });
  document.addEventListener('input', onField, true);
  document.addEventListener('change', onField, true);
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
          // A change in the scene may also move the glass, with no event to say so.
          if (records.some(counts)) {
            recopy();
            wake();
          }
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
    document.removeEventListener('scroll', onScroll, { capture: true });
    document.removeEventListener('input', onField, true);
    document.removeEventListener('change', onField, true);
    sizes?.disconnect();
    changes?.disconnect();
    clearTimeout(timer);
    box.remove();
  };
}

/**
 * Keeps an inert copy of `scene` inside the element that takes `ref`, placed so it lines up with
 * the real one: what a CSS `filter` bends where the engine has no SVG `backdrop-filter`. `enabled`
 * says the engine needs it; the returned `active`, that there is also a scene to copy.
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
