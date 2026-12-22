# Mantine Glass

<img alt="Mantine Glass" src="https://mantine-extensions.vercel.app/images/mantine-glass.jpeg" />

<div align="center">

  [![NPM version](https://img.shields.io/npm/v/%40gfazioli%2Fmantine-glass?style=for-the-badge)](https://www.npmjs.com/package/@gfazioli/mantine-glass)
  [![NPM Downloads](https://img.shields.io/npm/dm/%40gfazioli%2Fmantine-glass?style=for-the-badge)](https://www.npmjs.com/package/@gfazioli/mantine-glass)
  [![NPM Downloads](https://img.shields.io/npm/dy/%40gfazioli%2Fmantine-glass?style=for-the-badge&label=%20&color=f90)](https://www.npmjs.com/package/@gfazioli/mantine-glass)
  ![NPM License](https://img.shields.io/npm/l/%40gfazioli%2Fmantine-glass?style=for-the-badge)

---

[<kbd> <br/> ❤️ If this component has been useful to you or your team, please consider becoming a sponsor <br/> </kbd>](https://github.com/sponsors/gfazioli?o=esc)  

</div>

<div align="center">
  <p><img src="https://raw.githubusercontent.com/gfazioli/gfazioli/master/glancecard/mantine-glass.svg" width="880" alt="mantine-glass at a glance, refreshed daily: commits, releases, stars, issues and pull requests, a year of commit activity, the weekly rhythm, languages, latest commits and releases, contributors" /><br>
  <sub>Made with <a href="https://github.com/gfazioli/glancecard">glancecard</a> · refreshed daily</sub></p>
</div>

## Overview

This component is created on top of the [Mantine](https://mantine.dev/) library.
It requires **Mantine 9.x** and **React 19**.

[Mantine Glass](https://gfazioli.github.io/mantine-glass/) is a surface that bends what is behind it instead of only blurring it, inspired by Apple's Liquid Glass. Near its edge, in a band called the bezel, the page folds inward with a thin colour fringe, while the middle stays flat so whatever sits on the glass reads; a rim of light follows the pointer. True refraction of the live page runs in Chromium-based browsers. In Safari, Firefox and every browser on iOS, hand `Glass` the element behind it as `scene` and it bends an inert copy of it through the same filter; without one they get a plain frosted look. `Glass.Lens` refracts a backdrop you own in every engine.

> [!note]
>
> → [Demo and Documentation](https://gfazioli.github.io/mantine-glass/) → [More Mantine Components](https://mantine-extensions.vercel.app/)

## Video tutorial

[![Add a glass toolbar to your page | Mantine Extensions Tutorial 08](https://i.ytimg.com/vi/4FjcKc89rSU/maxresdefault.jpg)](https://www.youtube.com/watch?v=4FjcKc89rSU)

**Add a glass toolbar to your page** (1:54): install Glass, wrap a toolbar in it, shape the bend with refraction and dispersion, tint it, make a glass button with the component prop and fix its light with specular, pass the page as scene so the glass bends in every engine, and build a magnifier with Glass.Lens and zoom. More in the [Mantine Extensions Tutorials](https://www.youtube.com/playlist?list=PLdYqZHmBU1Bk) playlist.

## Features

- 🔍 **Real refraction**: the page behind the glass folds at the bezel through an SVG filter in `backdrop-filter` (Chromium-based browsers).
- 🌈 **Colour fringe**: `dispersion` splits red, green and blue at the edge, blue bending most, as in real glass.
- 🪞 **The same bend in Safari and Firefox**: hand `Glass` the element behind it as `scene` and, where the live page cannot be bent, it refracts an inert copy of it, kept in line as the page scrolls or the glass moves.
- ❄️ **A clean frosted fallback**: without a scene in Safari, Firefox and every browser on iOS, on the server render and the first paint, a stronger veil over a stronger blur, never a broken look.
- 🔦 **A light that follows**: `specular` turns the rim light and an inner glow toward the pointer, a lamp above the page, or a fixed angle; one shared listener, nothing running between events.
- 🧩 **Polymorphic**: a `div`, a `button`, a link or a `Tabs.List`, with hover, press, focus and disabled states that never use opacity.
- 🔎 **`Glass.Lens`**: refracts a copy of a scene you pass, with offsets and zoom, in every engine: heroes and image magnifiers.
- 🪝 **`useGlassFilter()`**: the same filter for your own rounded elements.
- 🎨 **Mantine-native**: light and dark values, `tint` with theme colours, `autoContrast`, responsive `radius`, `bezel` and `frost`, the Styles API, reduced motion and forced colours.

## Installation

```sh
npm install @gfazioli/mantine-glass
```
or 

```sh
yarn add @gfazioli/mantine-glass
```

After installation import package styles at the root of your application:

```tsx
import '@gfazioli/mantine-glass/styles.css';
```

## Usage

```tsx
import { Glass } from '@gfazioli/mantine-glass';
import { ActionIcon, Group } from '@mantine/core';

function Toolbar() {
  return (
    <Glass component="nav" aria-label="Player" px="md" py="xs" radius="xl">
      <Group gap="xs">
        <ActionIcon variant="subtle" aria-label="Previous">⏮</ActionIcon>
        <ActionIcon variant="subtle" aria-label="Play">▶</ActionIcon>
        <ActionIcon variant="subtle" aria-label="Next">⏭</ActionIcon>
      </Group>
    </Glass>
  );
}
```

A lens over a backdrop you own, in every engine:

```tsx
import { Glass } from '@gfazioli/mantine-glass';

function Magnifier({ x, y }: { x: number; y: number }) {
  return (
    <Glass.Lens
      pos="absolute"
      left={x}
      top={y}
      w={140}
      h={140}
      radius={70}
      zoom={1.6}
      backdrop={<img src="/hero.jpg" width={640} height={360} alt="" />}
      offsetX={x}
      offsetY={y}
    />
  );
}
```

## Sponsor

<div align="center">

[<kbd> <br/> ❤️ If this component has been useful to you or your team, please consider becoming a sponsor <br/> </kbd>](https://github.com/sponsors/gfazioli?o=esc)

</div>

Your support helps me:

- Keep the project actively maintained with timely bug fixes and security updates	
- Add new features, improve performance, and refine the developer experience	
- Expand test coverage and documentation for smoother adoption	
- Ensure long‑term sustainability without relying on ad hoc free time	
- Prioritize community requests and roadmap items that matter most

Open source thrives when those who benefit can give back—even a small monthly contribution makes a real difference. Sponsorships help cover maintenance time, infrastructure, and the countless invisible tasks that keep a project healthy.

Your help truly matters.

💚 [Become a sponsor](https://github.com/sponsors/gfazioli?o=esc) today and help me keep this project reliable, up‑to‑date, and growing for everyone.
