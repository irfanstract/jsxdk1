
# CONTRIBUTING TO `VBunKit`



## System Requirements For Developing Things Within `VBunKit`

- Node (`node`)
  - usually comes with NPM CLI (eg `npx` and `npm`) included

  <u>we'll be using Bun (via `npx bun@ver`) a lot; not Node.
  Node cannot run `.*ts*`s from packages in `node_modules`; Bun could. (no idea about [`@privatenumber`'s `tsx`](https://github.com/privatenumber/tsx) tho.)
  </u>

- NPM CLI (mainly `npx` and `npm`)
  - to Install Packages
  - to run Bun (`npx bun@ver`).
    Node cannot run `.*ts*`s from packages in `node_modules`; Bun could.

  **use NPM CLI (eg `npm` or `npx`).
  don't use Bun's (eg `bun add` or `bunx`); they still had quite a bunch of significant bugs at the time of writing.**

> you said Bun...
>
> what about [`@privatenumber`'s `tsx`](https://github.com/privatenumber/tsx)?
>
> I've been away from it for a while. need to find out.
>
> what about Deno?
>
> Deno is a rather different RT/engine than either Bun or Node.
> compared to Bun which is engineered to be able to run virtually every Node app,
> Deno is a rather different RT/engine which
> happens to support TS + Node to large extent, yet still has quite a degree of incompatibilities.
> to support Deno could be well challenging.
> for now we limit ourselves to using Bun.

### Running The Main App

to run the main app

<!-- the `npm run` entries head to `npx bun@ver`, not Node.
Node cannot run `.*ts*`s from packages in `node_modules`; Bun could.

> you said Bun... what about Deno?
>
> Deno is a rather different RT/engine than either Bun or Node.
> to support Deno could be well challenging.
> for now we limit ourselves to using Bun. -->

### Optional SDK/Tool(s)

optional SDK/Tool(s) (most aren't currently in use)

- Python
- WABT
- CLang Tools
- MSVC



## The `VBunKit` Repo Structure

`VBunKit-Src`'s Directory Structure:

- `/.vscode/`
- `/code/`
  - `/code/XBunDotJsSrc/`
- `/scripts/`
- `/test/`

<!-- ### the root dir (a package for the main app)

the top-level package -- the main app package.

### the `packages` dir

packages (other than the main one).

we moved a bunch of code outta the main package; otherwise,
as the `app-src` dir grows in size,
things become harder to find, manage, and get-right.

#### the `packages/local` dir

a handful of packages meant for use locally (in this workspace), not to be published independently.
`sharedsecrets` contains modules with [global states](https://en.wikipedia.org/wiki/Statefulness);
normally, libraries should avoid doing so at all costs, to avoid the so-called DPH (Dual Package Hazard) leading to bugs.

##### `SharedSecrets` -->




## Coding Conventions

### JSX

React Component code conventions

name-suffix(es) for React ElementType(s):

|             |                                                    |                                           |
|-------------|----------------------------------------------------|-------------------------------------------|
| `C`         | Element, in HTML namespace, which aren't `Portal`s | `ButtonC`, `SwitchC`, `RichTextEditorC`,  |
| `G` or `Gr` | Element, in SVG  namespace, which aren't `Portal`s | `RoundedRectG`, `VarStrokeG`,             |
| `E`         |                                                    |                                           |

<!-- ### Guidelines For `/packages/local/SharedSecrets`

[`/packages/local/SharedSecrets` has its own `CONTRIBUTING.md`.](/packages/local/SharedSecrets/CONTRIBUTING.md) -->




<!--  -->

## Libraries We Have Considered

### [BaseUI](https://base-ui.com/)

> From the creators of Radix, Floating UI, and Material UI, Base UI is a comprehensive UI component library for building accessible user interfaces with React.
> 
> Each Base UI component is meticulously designed for composability, consistency, and craft. The library's architecture prioritizes flexibility—without imposing visual opinions—helping teams craft distinctive interfaces that are fundamentally accessible and reliable.
> 
> Collectively, we've been building component libraries for multiple decades. We've learned what works, what lasts, and what doesn't. And we really, really sweat the details.
> 
> Base UI is built to last. It is designed with care and maintained with intent. Our mission is to provide a future-proof foundation for professional interface design on the Web.

> What is Base UI?
> Base UI is a library of unstyled UI components for building accessible component libraries, user interfaces, web applications, and websites with React. Base UI components are highly configurable, composable, and customizable.
>
> Does Base UI work with any styling library?
> Yes. Base UI works with Tailwind, CSS Modules, CSS-in-JS, plain CSS, and any other styling library you prefer. It also works with JavaScript animation libraries like Motion, or just plain CSS transitions. Base UI is an unstyled component library. The package does not bundle any CSS, and does not prescribe any styling solution.

[`base-ui`](https://base-ui.com/react/overview/quick-start) is still in its very early stage; their use is hard to get right.
take [Switch](https://base-ui.com/react/components/switch) for example;
without we putting in any CSS for it, by default it would only render the label, and not even anything if there's none.

https://base-ui.com/react/overview/quick-start

### [`node-av`](https://www.npmjs.com/package/node-av) (repo: [`GH:@seydx/node-av`](https://github.com/seydx/node-av))

> NodeAV
>
> Native Node.js bindings for FFmpeg with full TypeScript support. Provides direct access to FFmpeg's C APIs through N-API. Includes both raw FFmpeg bindings for full control and higher-level abstractions. Automatic resource management via Disposable pattern, hardware acceleration support and prebuilt binaries for Windows, Linux, and macOS.

we're targeting browsers (via `Bun.serve`). NodeAV is a frontend for platform-specific builds of FF Tools (`ff*`).
our code cannot directly `import` NodeAV modules since that won't work on browsers.
we could in-theory have some luck targeting Web Codecs API directly, setting-up a polyfill for it based on NodeAV; we haven't tried it, however.





