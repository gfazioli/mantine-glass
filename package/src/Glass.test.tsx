import { render, screen, userEvent } from '@mantine-tests/core';
import { DEFAULT_THEME } from '@mantine/core';
import { act, fireEvent } from '@testing-library/react';
import React from 'react';
import { drawDisplacement, RIM_SHIFT } from './displacement';
import { Glass, GlassLens, useGlassFilter } from './index';

function canvas(width = 150, height = 60) {
  jest.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(width);
  jest.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(height);
  jest.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
    left: 0,
    top: 0,
    width,
    height,
    right: width,
    bottom: height,
    x: 0,
    y: 0,
    toJSON: () => ({}),
  });
  const context = {
    createImageData: (w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4) }),
    putImageData: jest.fn(),
  };
  jest
    .spyOn(HTMLCanvasElement.prototype, 'getContext')
    .mockReturnValue(context as unknown as CanvasRenderingContext2D);
  return jest
    .spyOn(HTMLCanvasElement.prototype, 'toDataURL')
    .mockReturnValue('data:image/png;base64,AA==');
}

function Custom(props: Parameters<typeof useGlassFilter>[0]) {
  const { ref, defs, id, filter } = useGlassFilter(props);
  return (
    <>
      <div ref={ref} data-testid="shape" data-id={id} style={{ filter }} />
      {defs}
    </>
  );
}

const scales = (container: HTMLElement) =>
  Array.from(container.querySelectorAll('feDisplacementMap')).map((node) =>
    Number(node.getAttribute('scale'))
  );
const surface = (container: HTMLElement) =>
  container.querySelector<HTMLElement>('.mantine-Glass-surface')!;
const angle = (container: HTMLElement) =>
  surface(container).style.getPropertyValue('--glass-angle');
const frames = () => act(() => jest.advanceTimersByTime(50));
const copyOf = (container: HTMLElement) =>
  container.querySelector<HTMLElement>('.mantine-Glass-backdrop > [data-glass-copy]');
// One box for the scene and one for everything else, the glass included.
function place(scene: Partial<DOMRect>, glass: Partial<DOMRect>) {
  jest.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function rect(
    this: HTMLElement
  ) {
    return { ...(this.dataset.testid === 'scene' ? scene : glass), toJSON: () => ({}) } as DOMRect;
  });
}
const markup =
  '<p id="line" onclick="run()">Behind</p><input type="radio" name="pick" checked>' +
  '<iframe src="about:blank"></iframe><video autoplay src="film.mp4"></video>' +
  '<img id="photo" src="photo.jpg" alt=""><script>window.ran = true</script>';
function Scene({ children }: { children?: React.ReactNode }) {
  const [scene, setScene] = React.useState<HTMLDivElement | null>(null);
  return (
    <div ref={setScene} id="scene" data-testid="scene">
      <div data-testid="content" dangerouslySetInnerHTML={{ __html: markup }} />
      <div data-testid="handle">
        <Glass scene={scene}>Label</Glass>
      </div>
      {children}
    </div>
  );
}
// jsdom has no PointerEvent: a MouseEvent of the pointer type, with its pointerType.
function pointer(type: string, init: MouseEventInit & { pointerType?: string } = {}) {
  const event = new MouseEvent(type, { bubbles: true, ...init });
  Object.defineProperty(event, 'pointerType', { value: init.pointerType ?? 'mouse' });
  act(() => {
    window.dispatchEvent(event);
  });
}

describe('Glass', () => {
  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
    document.body.style.backgroundColor = '';
  });

  it('keeps the center neutral and bends the four edges inward', () => {
    const data = new Uint8ClampedArray(40 * 20 * 4);
    drawDisplacement(data, 40, 20, 40, 20, 6, 6);
    const pixel = (x: number, y: number) =>
      Array.from(data.slice((y * 40 + x) * 4, (y * 40 + x + 1) * 4));
    expect(pixel(20, 10)).toEqual([128, 128, 128, 255]);
    expect(pixel(0, 10)[0]).toBeGreaterThan(180);
    expect(pixel(39, 10)[0]).toBeLessThan(76);
    expect(pixel(20, 0)[1]).toBeGreaterThan(180);
    expect(pixel(20, 19)[1]).toBeLessThan(76);
  });

  it('bends blue most, then green, then red', () => {
    canvas();
    const { container } = render(<Custom dispersion={0.5} bezel={20} />);
    const [red, green, blue] = scales(container);
    expect(blue).toBeCloseTo((0.6 * 2.2 * 20) / RIM_SHIFT);
    expect(green).toBeCloseTo(blue * 0.8);
    expect(red).toBeCloseTo(blue * 0.6);
  });

  it('caps the bezel at a third of the short side and the shift at half of it', () => {
    canvas(120, 44);
    const capped = render(<Custom dispersion={0} bezel={22} />);
    expect(scales(capped.container)[0]).toBeCloseTo((0.6 * 2.2 * (44 / 3)) / RIM_SHIFT);
    capped.unmount();
    const clamped = render(<Custom dispersion={0} bezel={22} refraction={1} />);
    expect(scales(clamped.container)[0]).toBeCloseTo((44 / 2 - 1) / RIM_SHIFT);
  });

  it('reads the bezel from the element when the hook is given none', () => {
    canvas(150, 90);
    jest.spyOn(window, 'getComputedStyle').mockReturnValue({
      getPropertyValue: (name: string) => (name === '--glass-bezel' ? '10px' : ''),
      borderTopLeftRadius: '12px',
    } as unknown as CSSStyleDeclaration);
    const { container } = render(<Custom dispersion={0} />);
    expect(scales(container)[0]).toBeCloseTo((0.6 * 2.2 * 10) / RIM_SHIFT);
  });

  it('checks the map again after a render that changes the bezel through CSS', () => {
    jest.useFakeTimers();
    canvas(150, 90);
    let bezel = '10px';
    jest.spyOn(window, 'getComputedStyle').mockImplementation(
      () =>
        ({
          getPropertyValue: (name: string) => (name === '--glass-bezel' ? bezel : ''),
          borderTopLeftRadius: '12px',
        }) as unknown as CSSStyleDeclaration
    );
    function Harness() {
      const [, force] = React.useState(0);
      return (
        <>
          <Custom dispersion={0} />
          <button type="button" onClick={() => force((n) => n + 1)}>
            render
          </button>
        </>
      );
    }
    const { container } = render(<Harness />);
    frames();
    expect(scales(container)[0]).toBeCloseTo((0.6 * 2.2 * 10) / RIM_SHIFT);
    // A class swap: the CSS changes, the box does not.
    bezel = '20px';
    fireEvent.click(screen.getByText('render'));
    frames();
    expect(scales(container)[0]).toBeCloseTo((0.6 * 2.2 * 20) / RIM_SHIFT);
  });

  it('keeps the refract tier for a flat pane: refraction 0, or a zero bezel', () => {
    canvas();
    const flat = render(<Glass mode="refract" refraction={0} />);
    expect(flat.container.querySelector('.mantine-Glass-root')).toHaveAttribute(
      'data-glass-mode',
      'refract'
    );
    expect(flat.container.querySelector('filter')).toBeNull();
    flat.unmount();
    // jsdom does not inherit custom properties: hand the surface the root's --glass-bezel.
    jest.spyOn(window, 'getComputedStyle').mockReturnValue({
      getPropertyValue: (name: string) => (name === '--glass-bezel' ? '0px' : ''),
      borderTopLeftRadius: '12px',
    } as unknown as CSSStyleDeclaration);
    const zero = render(<Glass mode="refract" bezel={0} />);
    expect(zero.container.querySelector('.mantine-Glass-root')).toHaveAttribute(
      'data-glass-mode',
      'refract'
    );
    expect(zero.container.querySelector('filter')).toBeNull();
  });

  it('reads a zero bezel from CSS as zero, not as missing', () => {
    canvas(150, 90);
    jest.spyOn(window, 'getComputedStyle').mockReturnValue({
      getPropertyValue: (name: string) => (name === '--glass-bezel' ? '0px' : ''),
      borderTopLeftRadius: '12px',
    } as unknown as CSSStyleDeclaration);
    function Flat() {
      const { ref, filter, flat } = useGlassFilter<HTMLDivElement>({ dispersion: 0 });
      return (
        <div ref={ref} data-testid="flat" data-flat={String(flat)} data-filter={filter ?? ''} />
      );
    }
    render(<Flat />);
    expect(screen.getByTestId('flat')).toHaveAttribute('data-flat', 'true');
    expect(screen.getByTestId('flat')).toHaveAttribute('data-filter', '');
  });

  it('forwards a polymorphic ref and keeps the content outside the optical layers', async () => {
    const ref = React.createRef<HTMLButtonElement>();
    const onClick = jest.fn();
    render(
      <Glass component="button" ref={ref} onClick={onClick} mode="frosted">
        Play
      </Glass>
    );
    const button = screen.getByRole('button', { name: 'Play' });
    expect(ref.current).toBe(button);
    expect(button).toHaveAttribute('data-glass-mode', 'frosted');
    expect(button.querySelector('.mantine-Glass-surface')).toHaveAttribute('aria-hidden', 'true');
    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('refracts with an SVG filter in refract mode and has no backdrop copy', () => {
    canvas();
    const { container } = render(<Glass mode="refract" />);
    const root = container.querySelector('.mantine-Glass-root')!;
    expect(root).toHaveAttribute('data-glass-mode', 'refract');
    expect(container.querySelector('.mantine-Glass-backdrop')).toBeNull();
    // Safari draws nothing for a CSS filter whose region is in user space.
    const filter = container.querySelector('filter')!;
    expect(filter).toHaveAttribute('filterUnits', 'objectBoundingBox');
    expect(filter).toHaveAttribute('width', '1');
    expect(filter).toHaveAttribute('primitiveUnits', 'userSpaceOnUse');
    expect(filter.querySelector('feImage')).not.toHaveAttribute('width');
  });

  it('writes dimensions as px variables, and responsive ones as media queries', () => {
    const plain = render(<Glass mode="frosted" bezel={18} frost={4} />);
    const root = plain.container.querySelector<HTMLElement>('.mantine-Glass-root')!;
    expect(root.style.getPropertyValue('--glass-bezel')).toBe('18px');
    expect(root.style.getPropertyValue('--glass-frost')).toBe('4px');
    expect(root.querySelector('style')).toBeNull();
    plain.unmount();

    const responsive = render(<Glass mode="frosted" bezel={{ base: 12, md: 30 }} />);
    const node = responsive.container.querySelector<HTMLElement>('.mantine-Glass-root')!;
    expect(node.style.getPropertyValue('--glass-bezel')).toBe('');
    const css = node.querySelector('style')!.textContent!;
    expect(css).toContain('--glass-bezel:12px');
    expect(css).toMatch(/@media\s*\(min-width:\s*[^)]+\)\s*\{[^}]*--glass-bezel:30px/);
  });

  it('exposes its vars resolver on Glass and Glass.Lens', () => {
    for (const resolve of [Glass.varsResolver, Glass.Lens.varsResolver]) {
      const { root } = resolve(DEFAULT_THEME, { bezel: 10, specular: 40 } as never, undefined);
      expect(root).toMatchObject({ '--glass-bezel': '10px', '--glass-angle': '40deg' });
    }
  });

  it('marks tint, autoContrast and the kind of light on the root', () => {
    const { container, rerender } = render(<Glass mode="frosted" autoContrast specular={40} />);
    const root = () => container.querySelector<HTMLElement>('.mantine-Glass-root')!;
    expect(root()).toHaveAttribute('data-auto-contrast');
    expect(root()).toHaveAttribute('data-specular', 'fixed');
    expect(root().style.getPropertyValue('--glass-angle')).toBe('40deg');
    rerender(<Glass mode="frosted" autoContrast tint="blue" specular={false} />);
    expect(root()).toHaveAttribute('data-tinted');
    expect(root()).not.toHaveAttribute('data-auto-contrast');
    expect(root()).not.toHaveAttribute('data-specular');
    expect(container.querySelector('.mantine-Glass-rim')).toBeNull();
  });

  it('turns the light toward the pointer anywhere, and back to rest when it leaves', () => {
    jest.useFakeTimers();
    canvas(100, 100);
    const { container } = render(<Glass mode="frosted" />);
    frames();
    pointer('pointermove', { clientX: 150, clientY: 50 });
    frames();
    // From rest (320) the shortest way to the right (90) goes clockwise through 360: 450.
    expect(angle(container)).toBe('450deg');
    expect(surface(container)).not.toHaveAttribute('data-specular-rest');
    pointer('pointerout');
    frames();
    expect(angle(container)).toBe('320deg');
    expect(surface(container)).toHaveAttribute('data-specular-rest');
  });

  it('ignores touch, and shares one listener between instances', () => {
    jest.useFakeTimers();
    canvas(100, 100);
    const add = jest.spyOn(window, 'addEventListener');
    const { container } = render(
      <>
        <Glass mode="frosted" />
        <Glass mode="frosted" />
      </>
    );
    frames();
    expect(add.mock.calls.filter(([type]) => type === 'pointermove')).toHaveLength(1);
    pointer('pointermove', { clientX: 150, clientY: 50, pointerType: 'touch' });
    frames();
    expect(surface(container)).toHaveAttribute('data-specular-rest');
  });

  it('runs nothing between events for a position light', () => {
    jest.useFakeTimers();
    canvas(100, 100);
    const raf = jest.spyOn(window, 'requestAnimationFrame');
    const { container } = render(<Glass mode="frosted" specular="position" />);
    frames();
    expect(angle(container)).not.toBe('');
    const calls = raf.mock.calls.length;
    act(() => jest.advanceTimersByTime(500));
    expect(raf.mock.calls.length).toBe(calls);
  });

  it('attaches no light under reduced motion', () => {
    jest.useFakeTimers();
    canvas(100, 100);
    jest.spyOn(window, 'matchMedia').mockImplementation(
      (query: string) =>
        ({
          matches: query.includes('reduce'),
          media: query,
          addEventListener: () => {},
          removeEventListener: () => {},
          addListener: () => {},
          removeListener: () => {},
        }) as unknown as MediaQueryList
    );
    const { container } = render(<Glass mode="frosted" />);
    frames();
    // Over the glass itself, so a listener on the element would see it too.
    const root = container.querySelector<HTMLElement>('.mantine-Glass-root')!;
    const event = new MouseEvent('pointermove', { bubbles: true, clientX: 150, clientY: 50 });
    Object.defineProperty(event, 'pointerType', { value: 'mouse' });
    act(() => {
      root.dispatchEvent(event);
    });
    frames();
    expect(angle(container)).toBe('');
    expect(root.style.getPropertyValue('--glass-angle')).toBe('');
  });

  it('shows a scaled, offset copy through the same filter in Glass.Lens', () => {
    canvas();
    const { container } = render(
      <GlassLens backdrop={<img alt="" src="scene.jpg" />} offsetX={40} offsetY={12} zoom={2} />
    );
    const root = container.querySelector('.mantine-GlassLens-root')!;
    expect(root).toHaveAttribute('data-glass-mode', 'lens');
    const backdrop = container.querySelector<HTMLElement>('.mantine-GlassLens-backdrop')!;
    // Zoom, left and top from these: Safari bends a transformed copy in the wrong place.
    expect(backdrop.style.getPropertyValue('--glass-zoom')).toBe('2');
    expect(backdrop.style.getPropertyValue('--glass-offset-x')).toBe('40px');
    expect(backdrop.style.getPropertyValue('--glass-offset-y')).toBe('12px');
    expect(container.querySelector('.mantine-GlassLens-surface [style*="transform"]')).toBeNull();
    expect(container.querySelector('filter')).not.toBeNull();
    expect(Glass.Lens).toBe(GlassLens);
  });

  it('refracts an inert copy of its scene where the engine cannot bend the page', () => {
    canvas();
    place(
      { left: 10, top: 20, width: 400, height: 300 },
      { left: 110, top: 60, width: 150, height: 60 }
    );
    document.body.style.backgroundColor = 'rgb(1, 2, 3)';
    const { container } = render(<Scene />);
    const root = container.querySelector('.mantine-Glass-root')!;
    expect(root).toHaveAttribute('data-glass-mode', 'scene');
    expect(container.querySelector('filter')).not.toBeNull();
    const box = copyOf(container)!;
    expect(box.closest('[inert][aria-hidden="true"]')).toBe(surface(container));
    // Where the scene is, seen from the glass; by left and top, never a transform.
    expect(box.style.left).toBe('-100px');
    expect(box.style.top).toBe('-40px');
    expect(box.style.transform).toBe('');
    // Under the copy, the colour behind the scene: the live page never shows through unbent.
    expect(box.style.backgroundColor).toBe('rgb(1, 2, 3)');
    const copy = box.firstElementChild as HTMLElement;
    expect(copy).toHaveTextContent('Behind');
    expect(copy.style.getPropertyPriority('position')).toBe('important');
    // Nothing that would exist, answer or run twice; the glass itself is not behind the glass.
    expect(
      box.querySelector('[id], [name], [onclick], [autoplay], script, iframe[src]')
    ).toBeNull();
    expect(box.querySelector('[data-glass-mode]')).toBeNull();
    // The glass keeps its box in the copy, empty and hidden: the flow around it stays put and its
    // label is not on the page twice.
    const held = box.querySelector<HTMLElement>('.mantine-Glass-root')!;
    expect(held).toBeEmptyDOMElement();
    expect(held.style.getPropertyValue('visibility')).toBe('hidden');
    expect(held.style.getPropertyPriority('width')).toBe('important');
    expect(screen.getAllByText('Label')).toHaveLength(1);
    expect(box.querySelector('img')).toHaveAttribute('src', 'photo.jpg');
    expect(box.querySelector('video')!.muted).toBe(true);
    expect(document.getElementById('line')).toBe(screen.getByTestId('content').firstElementChild);
    expect(screen.getByTestId('content').querySelector('input')!.checked).toBe(true);
    expect(screen.getByText('Label')).toBe(root);
  });

  it('follows the scene after the page moved, then rests', () => {
    jest.useFakeTimers();
    canvas();
    place({ left: 10, top: 20 }, { left: 110, top: 60, width: 150, height: 60 });
    const raf = jest.spyOn(window, 'requestAnimationFrame');
    const { container } = render(<Scene />);
    act(() => jest.advanceTimersByTime(500));
    const box = copyOf(container)!;
    expect(box.style.top).toBe('-40px');
    const calls = raf.mock.calls.length;
    act(() => jest.advanceTimersByTime(500));
    expect(raf.mock.calls.length).toBe(calls);
    // The page scrolled under a glass that stayed.
    place({ left: 10, top: -180 }, { left: 110, top: 60, width: 150, height: 60 });
    fireEvent.scroll(document);
    frames();
    expect(box.style.top).toBe('-240px');
    act(() => jest.advanceTimersByTime(500));
    const rested = raf.mock.calls.length;
    act(() => jest.advanceTimersByTime(500));
    expect(raf.mock.calls.length).toBe(rested);
  });

  it('copies the scene again when it changes, not for what happens in or around a glass', async () => {
    jest.useFakeTimers();
    canvas();
    const { container } = render(<Scene />);
    const settle = async () => {
      // The observer answers in a microtask; the new copy waits for its turn.
      await act(async () => {});
      act(() => jest.advanceTimersByTime(300));
    };
    const first = copyOf(container)!.firstElementChild;
    container.querySelector('.mantine-Glass-root')!.setAttribute('data-pressed', '');
    surface(container).style.setProperty('--glass-angle', '10deg');
    screen.getByTestId('handle').style.transform = 'translate(4px, 4px)';
    await settle();
    expect(copyOf(container)!.firstElementChild).toBe(first);
    // At rest, a change in the scene looks again for the glass it may have moved.
    act(() => jest.advanceTimersByTime(500));
    const raf = jest.spyOn(window, 'requestAnimationFrame');
    screen.getByTestId('content').querySelector('p')!.textContent = 'Changed';
    await act(async () => {});
    expect(raf).toHaveBeenCalled();
    await settle();
    expect(copyOf(container)!.firstElementChild).not.toBe(first);
    expect(copyOf(container)).toHaveTextContent('Changed');
    expect(copyOf(container)!.children).toHaveLength(1);
  });

  it('shows a glass earlier in the document in the copy, and holds the ones after empty', async () => {
    jest.useFakeTimers();
    canvas();
    function Pair() {
      const [scene, setScene] = React.useState<HTMLDivElement | null>(null);
      return (
        <div ref={setScene}>
          <p>Behind</p>
          <div data-testid="first">
            <Glass scene={scene}>
              <span data-testid="label">First</span>
            </Glass>
          </div>
          <div data-testid="second">
            <Glass scene={scene}>Second</Glass>
          </div>
        </div>
      );
    }
    const { container } = render(<Pair />);
    const [first, second] = Array.from(
      container.querySelectorAll<HTMLElement>('[data-glass-mode]')
    );
    const copyIn = (glass: HTMLElement) =>
      glass.querySelector<HTMLElement>('[data-glass-copy]')!.firstElementChild!;
    const glassesIn = (glass: HTMLElement) =>
      Array.from(copyIn(glass).querySelectorAll<HTMLElement>('.mantine-Glass-root'));
    // The second glass sees the first, as Chromium paints it under the second: flat, with its tier,
    // veil and content, without a copy of its own; itself it holds empty.
    const [shown, itself] = glassesIn(second);
    expect(shown).toHaveTextContent('First');
    expect(shown).toHaveAttribute('data-glass-mode', first.dataset.glassMode!);
    expect(shown.style.visibility).toBe('');
    expect(shown.querySelector('.mantine-Glass-tint')).not.toBeNull();
    expect(shown.querySelector('[data-glass-copy]')).toBeNull();
    expect(itself).toBeEmptyDOMElement();
    // The first sees neither: the second is painted over it.
    expect(glassesIn(first).every((glass) => glass.childElementCount === 0)).toBe(true);

    const settle = async () => {
      await act(async () => {});
      act(() => jest.advanceTimersByTime(300));
    };
    const seen = [copyIn(first), copyIn(second)];
    // Dragging the first moves it in the second's copy only.
    screen.getByTestId('first').style.transform = 'translate(4px, 4px)';
    await settle();
    expect(copyIn(first)).toBe(seen[0]);
    expect(copyIn(second)).not.toBe(seen[1]);
    // Updates to its light, in its inert surface, are not copied again; its own style and what it
    // holds are.
    const shownNow = copyIn(second);
    surface(first).style.setProperty('--glass-angle', '10deg');
    await settle();
    expect(copyIn(second)).toBe(shownNow);
    first.style.setProperty('--glass-radius', '9px');
    await settle();
    expect(copyIn(second)).not.toBe(shownNow);
    screen.getByTestId('label').textContent = 'Changed';
    await settle();
    expect(copyIn(second)).toHaveTextContent('Changed');
    expect(copyIn(first)).toBe(seen[0]);
  });

  it('keeps the copy true to the scene: black behind it, its scroll, its transform, its classes', async () => {
    jest.useFakeTimers();
    canvas();
    document.body.style.backgroundColor = 'rgb(0, 0, 0)';
    function Scrolled() {
      const [scene, setScene] = React.useState<HTMLDivElement | null>(null);
      return (
        <div ref={setScene} style={{ transform: 'translateX(40px)' }}>
          <div data-testid="list">
            <p>Row</p>
          </div>
          <div data-testid="card">
            <Glass scene={scene}>Label</Glass>
          </div>
        </div>
      );
    }
    const list = () => screen.getByTestId('list');
    const set = jest.spyOn(CSSStyleDeclaration.prototype, 'setProperty');
    const { container } = render(<Scrolled />);
    // Scrolled before the copy is made, then again after.
    list().scrollTop = 120;
    act(() => {
      list().firstElementChild!.textContent = 'Row 1';
    });
    await act(async () => {});
    act(() => jest.advanceTimersByTime(300));
    const box = copyOf(container)!;
    const copy = box.firstElementChild as HTMLElement;
    const copiedList = copy.firstElementChild as HTMLElement;
    // Black is a colour, not a transparent background.
    expect(box.style.backgroundColor).toBe('rgb(0, 0, 0)');
    expect(copiedList.scrollTop).toBe(120);
    list().scrollTop = 200;
    fireEvent.scroll(list());
    expect(copiedList.scrollTop).toBe(200);
    // The box is placed from the scene's rectangle, which holds its transform already.
    expect(copy.style.getPropertyValue('transform')).toBe('none');
    expect(copy.style.getPropertyPriority('transform')).toBe('important');
    // jsdom drops the individual transform properties, so the calls stand for them.
    for (const name of ['translate', 'rotate', 'scale']) {
      expect(set).toHaveBeenCalledWith(name, 'none', 'important');
    }
    // A class on what carries the glass changes how the scene looks: a new copy.
    screen.getByTestId('card').classList.add('active');
    await act(async () => {});
    act(() => jest.advanceTimersByTime(300));
    expect(copyOf(container)!.firstElementChild).not.toBe(copy);
  });

  it('leaves the copied fields out of the form, showing what the user typed', async () => {
    jest.useFakeTimers();
    canvas();
    function Signup() {
      const [scene, setScene] = React.useState<HTMLDivElement | null>(null);
      return (
        <form data-testid="form">
          <div ref={setScene}>
            <input data-testid="name" required />
            <input type="radio" name="plan" value="free" defaultChecked />
            <input type="radio" name="plan" value="pro" data-testid="pro" />
            <input type="checkbox" data-testid="terms" />
            <textarea data-testid="note" />
            <select data-testid="size">
              <option>s</option>
              <option>m</option>
            </select>
            <Glass scene={scene}>Label</Glass>
          </div>
        </form>
      );
    }
    const { container } = render(<Signup />);
    const form = screen.getByTestId<HTMLFormElement>('form');
    const field = screen.getByTestId<HTMLInputElement>('name');
    const copied = copyOf(container)!.querySelector('input')!;
    expect(copied).toHaveAttribute('form', '');
    expect(Array.from(form.elements).some((item) => item.closest('[data-glass-copy]'))).toBe(false);
    fireEvent.input(field, { target: { value: 'Ada' } });
    expect(copied.value).toBe('Ada');
    expect(form.checkValidity()).toBe(true);
    const copyOfField = (id: string) =>
      copyOf(container)!.querySelectorAll<HTMLInputElement & HTMLSelectElement>(
        'input, textarea, select'
      )[Array.from(form.elements).indexOf(screen.getByTestId(id) as HTMLInputElement)];
    // A radio picked unchecks its group in the copy too; a box, a note and a choice follow.
    fireEvent.click(screen.getByTestId('pro'));
    const radios = copyOf(container)!.querySelectorAll<HTMLInputElement>('[type="radio"]');
    expect(Array.from(radios).map((radio) => radio.checked)).toEqual([false, true]);
    fireEvent.click(screen.getByTestId('terms'));
    expect(copyOfField('terms').checked).toBe(true);
    fireEvent.input(screen.getByTestId('note'), { target: { value: 'Hi' } });
    expect(copyOfField('note').value).toBe('Hi');
    fireEvent.change(screen.getByTestId('size'), { target: { value: 'm' } });
    expect(copyOfField('size').value).toBe('m');
    // A new copy keeps it: the value the user typed is in no attribute.
    field.parentElement!.append(document.createElement('span'));
    await act(async () => {});
    act(() => jest.advanceTimersByTime(300));
    expect(copyOf(container)!.querySelector('input')).not.toBe(copied);
    expect(copyOf(container)!.querySelector('input')!.value).toBe('Ada');
    expect(copyOfField('size').value).toBe('m');
  });

  it('frosts without a scene to copy, and removes the copy with the glass', () => {
    canvas();
    const empty = { current: null };
    const none = render(<Glass scene={empty} />);
    expect(none.container.querySelector('.mantine-Glass-root')).toHaveAttribute(
      'data-glass-mode',
      'frosted'
    );
    expect(none.container.querySelector('.mantine-Glass-backdrop')).toBeNull();
    none.unmount();
    const element = document.createElement('div');
    document.body.appendChild(element);
    for (const mode of ['frosted', 'refract'] as const) {
      const forced = render(<Glass scene={element} mode={mode} />);
      expect(forced.container.querySelector('.mantine-Glass-root')).toHaveAttribute(
        'data-glass-mode',
        mode
      );
      expect(forced.container.querySelector('[data-glass-copy]')).toBeNull();
      forced.unmount();
    }
    const copied = render(<Glass scene={{ current: element }} />);
    expect(copyOf(copied.container)).not.toBeNull();
    copied.unmount();
    expect(document.querySelector('[data-glass-copy]')).toBeNull();
    element.remove();
  });

  it('gives the filter a new id for each new map or fringe outside Chromium', () => {
    jest.useFakeTimers();
    canvas(150, 90);
    // In a fragment, as render() wraps the first: without it the first rerender would remount.
    const { container, rerender } = render(<Custom dispersion={0} bezel={10} />);
    const again = (props: Parameters<typeof Custom>[0]) =>
      rerender(
        <>
          <Custom {...props} />
        </>
      );
    frames();
    const id = () => container.querySelector('filter')!.id;
    const first = id();
    expect(screen.getByTestId('shape').style.filter).toBe(`url(#${first})`);
    // WebKit keeps the old graph under an id it has drawn.
    again({ dispersion: 0, bezel: 20 });
    frames();
    const second = id();
    expect(second).not.toBe(first);
    again({ dispersion: 0.5, bezel: 20 });
    frames();
    expect(id()).not.toBe(second);
    expect(screen.getByTestId('shape').style.filter).toBe(`url(#${id()})`);
    const third = id();
    again({ dispersion: 0.5, bezel: 20 });
    frames();
    expect(id()).toBe(third);
  });

  it('skips the map for zero refraction and when canvas is unavailable', () => {
    canvas();
    const flat = render(<Custom refraction={0} />);
    expect(flat.container.querySelector('filter')).toBeNull();
    flat.unmount();
    // A size no other test used: the map cache would answer without a canvas.
    canvas(151, 61);
    jest.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    const none = render(<Custom />);
    expect(none.container.querySelector('filter')).toBeNull();
    expect(screen.getByTestId('shape').style.filter).toBe('');
  });
});
