# Contributing to EmbelJS

This guide is for people who want to work on EmbelJS itself. If you want to _use_ the library, start with the [get-started guide](./docs/get-started.md) and the [reference](./docs/reference.md) instead.

## Project layout

```
embel-js/
├── embel.esm.js        The library, ES module version (the "source of truth")
├── embel.umd.js        The library, UMD version (manually kept in sync with the ESM file)
├── docs/               User-facing documentation
│   ├── get-started.md  Tutorial for library users
│   ├── reference.md    API reference for library users
│   └── *.png / *.svg   Logo and badges
├── examples/
│   ├── esm/            Small example apps using embel.esm.js
│   └── umd/            Small example apps using embel.umd.js
└── tests/
    ├── index.html      Entry point: open this in a browser to run the tests
    ├── main.js         Imports the subject files and calls them, in display order
    ├── testing.js      Minimal test framework (built with EmbelJS itself)
    └── subjects/       One file per TestSubject, each a default-exported function
```

There is **no package.json, bundler or build step**: both library files are handwritten and served directly to the browser. To try anything, open one of the HTML files (tests, examples) in a browser — a local static server works best, e.g. `python -m http.server` from the repo root.

## How the library works

The whole framework is built around one piece of state:

- **`internal_activeParent`** — the node that newly created elements are appended to. It starts as `document.body`.

Every public function follows the same three-step pattern:

1. Save the current `internal_activeParent`.
2. Point `internal_activeParent` at the relevant node (the new element, a fragment, or a user-supplied parent).
3. Run the body, then restore the previous parent.

Restoring the parent is wrapped in `internal_safeBodyCall`, so that if a body function throws, the old parent is restored _before_ the error propagates. Without this, one failing component would leave the whole page parenting into the wrong place. If you touch any of the parent-switching functions, keep this guarantee intact.

### Argument parsing

All element creation funnels through `internal_componentGeneric(kind, ...args)`, which accepts each argument in any order:

| Argument type                | Behaviour                                                                                                   |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `string` / `number`          | Appended as a text node                                                                                     |
| `Node`                       | Appended as a child element                                                                                 |
| `function`                   | Called with the new element as the (temporary) parent                                                       |
| object (not array, not null) | Each key becomes an attribute; function values are _also_ registered as event listeners for that event name |
| `null`                       | Ignored                                                                                                     |
| anything else                | Throws `TypeError`                                                                                          |

Note that an object argument can set an attribute and register an event listener with the same key (the listener is added _and_ `setAttribute` is called). This is existing intended behaviour.

### The public surface

- `e` — an object with one function per HTML tag (`e.Div`, `e.H1`, ...), all delegating to `internal_componentGeneric`.
- `eWebcomponent(kind, ...args)` — same as the tag functions, but for arbitrary/custom tag names.
- `eText(txt)` — creates and parents a text node.
- `eParentTo(new_parent, body)` — temporarily switches the active parent.
- `eCss(styles)` — returns a function usable as a component argument that applies inline styles; array values are joined with spaces, `null` values are skipped.
- `ePrepare(body)` — builds elements into a detached `DocumentFragment` and returns it.
- `eFragment(body)` — builds into a fragment _and_ appends that fragment to the active parent.

## ESM and UMD: two files, one library

`embel.esm.js` and `embel.umd.js` contain exactly the same code. The UMD version is the ESM version wrapped in an IIFE whose return value is destructured into the exports:

```js
const { eParentTo, e, eText, eWebcomponent, eCss, ePrepare, eFragment } =
  (() => {
    /* ... same code as embel.esm.js, minus the export keywords ... */
    return { eParentTo, e, eText, eWebcomponent, eCss, ePrepare, eFragment };
  })();
```

There is no build script generating one from the other, so **any change to `embel.esm.js` must be manually mirrored in `embel.umd.js`** (and vice versa). The recent commit history ("chore: updated the umd version to match the esm version") is exactly this kind of sync. When you change one, diff the two files against each other before finishing.

## Tests

The tests run in the browser, no test runner required:

1. Start a static server in the repo root.
2. Open `tests/index.html`.
3. Results render as collapsible `<details>` sections, green for pass, red for fail.

To add tests, use the tiny framework in `tests/testing.js`:

```js
TestSubject("functionUnderTest", () => {
  TestCase(
    "What the case verifies",
    [
      [input1a, input2b, expected1],
      [input2a, input2b, expected2],
      [input3a, input3b, expected3],
    ],
    (...inputs, expected) => ({
      didFail: /* boolean, true means the test failed */,
      description: /* human-readable message shown on failure */,
    }),
  );
});
```

Each case is an array with any number of values, which is spread into the processor as separate arguments — so the processor's signature defines the shape of each case. `[input1, expected1]` with `(input, expected) => ...` and `[expected1]` with `(expected) => ...` are both fine; the convention is up to you as long as the processor matches. Prefer building elements inside `ePrepare(...)` or `eParentTo(...)` and asserting on `innerHTML`/`outerHTML`, like the existing cases do. If you add a test for a bug fix, keep the failing input in the list so it stays covered.

Tests are grouped one `TestSubject` per file in `tests/subjects/` (e.g. `eCss.js`), each exporting a single function as its default export. Add new subjects there and import and call them from `tests/main.js`, in the order you want them to appear on the page — that file only wires the subjects together and contains no test cases itself.

## Examples

`examples/esm/` and `examples/umd/` contain the same kinds of small apps (hello-world, counters, todo, ...) for both flavours. When you add or change a feature, an example is a good place to show it — each example is a self-contained folder with an `index.html` and a `main.js`.

## Documentation conventions

- Public API is documented with JSDoc in the library files; `docs/reference.md` mirrors that documentation in a rendered form. If you add or change a public function, update **both**, and keep the parameter tables and examples in sync.
- The get-started guide is a tutorial, not a reference: only put things there if a newcomer can follow them in order.
- Keep `CHANGELOG.md` up to date for user-visible changes.
