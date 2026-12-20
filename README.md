# Mantine Glass Component

<img alt="Mantine Glass" src="./logo.jpeg" />

<div align="center">

  [![NPM version](https://img.shields.io/npm/v/%40gfazioli%2Fmantine-liquid-glass?style=for-the-badge)](https://www.npmjs.com/package/@gfazioli/mantine-liquid-glass)
  [![NPM Downloads](https://img.shields.io/npm/dm/%40gfazioli%2Fmantine-liquid-glass?style=for-the-badge)](https://www.npmjs.com/package/@gfazioli/mantine-liquid-glass)
  [![NPM Downloads](https://img.shields.io/npm/dy/%40gfazioli%2Fmantine-liquid-glass?style=for-the-badge&label=%20&color=f90)](https://www.npmjs.com/package/@gfazioli/mantine-liquid-glass)
  ![NPM License](https://img.shields.io/npm/l/%40gfazioli%2Fmantine-liquid-glass?style=for-the-badge)

---

[<kbd> <br/> ❤️ If this component has been useful to you or your team, please consider becoming a sponsor <br/> </kbd>](https://github.com/sponsors/gfazioli?o=esc)  

</div>

## Overview

Glass is a polymorphic Mantine surface for floating controls, headers and image lenses. Its rounded edge bends the backdrop while the foreground stays sharp.

## Features

* Live SVG backdrop refraction on supported Chromium browsers, with a frosted fallback.
* `Glass.Lens` for a known scene, with sample offsets and centered zoom.
* Adjustable bezel, RGB dispersion, frost, theme tint and pointer or position highlights.
* `useGlassFilter` for custom shapes. Bounded geometry cache, no new runtime dependencies.

## Installation

```bash
npm install @gfazioli/mantine-liquid-glass
```

Import the CSS after Mantine core and use Glass inside a MantineProvider:

```tsx
import '@mantine/core/styles.css';
import '@gfazioli/mantine-liquid-glass/styles.css';
import { Glass } from '@gfazioli/mantine-liquid-glass';

export function Toolbar() {
  return (
    <Glass component="nav" aria-label="Library" p="md" radius="xl" bezel={22}>
      <a href="/albums">Albums</a>
    </Glass>
  );
}
```

## Documentation

[Examples and API guide](docs/docs.mdx) · [Interactive gallery source](docs/demos/Gallery.tsx)

For local development run `yarn install`, `yarn build`, `yarn docgen` and `yarn dev`. Run `yarn test` for type checks, lint and Jest.
