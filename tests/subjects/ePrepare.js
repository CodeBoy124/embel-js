import { e, ePrepare, eParentTo } from "../../embel.esm.js";
import { TestSubject, TestCase, DummyClass } from "../testing.js";

export default function TestEPrepare() {
  TestSubject("ePrepare", () => {
    TestCase(
      "Throws",
      [
        [null, TypeError],
        ["hello", TypeError],
        [82, TypeError],
        [new DummyClass(), TypeError],
        [undefined, TypeError],
      ],
      (input, expected) => {
        try {
          ePrepare(input);
          return {
            didFail: true,
            description: `Expected an error, but didn't receive it`,
          };
        } catch (e) {
          return {
            didFail: !(e instanceof expected),
            description: `Error not of expected kind`,
          };
        }
      },
    );

    TestCase(
      "Returns a detached fragment with the children",
      [
        [() => e.Span("Hello"), `<span>Hello</span>`],
        [() => [e.Span("One"), e.P("Two")], `<span>One</span><p>Two</p>`],
      ],
      (input, expected) => {
        const frag = ePrepare(input);
        const is_detached =
          frag instanceof DocumentFragment && frag.parentNode === null;

        const d = document.createElement("div");
        d.appendChild(frag);

        return {
          didFail: !is_detached || d.innerHTML != expected,
          description: `Expected a detached fragment generating "${expected}", but got "${d.innerHTML}" (detached: ${is_detached})`,
        };
      },
    );

    TestCase(
      "Restores the parent when the body throws",
      [
        [
          () => {
            throw new Error("boom");
          },
        ],
      ],
      (input) => {
        const d = document.createElement("div");
        let didThrow = false;

        eParentTo(d, () => {
          try {
            ePrepare(input);
          } catch (e) {
            didThrow = e instanceof Error;
          }
          e.P("after");
        });

        return {
          didFail: !didThrow || d.innerHTML != `<p>after</p>`,
          description: `Expected the error to rethrow and "after" to parent to the original parent, but got "${d.innerHTML}" (didThrow: ${didThrow})`,
        };
      },
    );
  });
}
