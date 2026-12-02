import { e, eFragment, eParentTo } from "../../embel.esm.js";
import { TestSubject, TestCase, DummyClass } from "../testing.js";

export default function TestEFragment() {
  TestSubject("eFragment", () => {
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
          eFragment(input);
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
      "Appends the fragment to the active parent",
      [
        [() => e.Span("Hello"), `<span>Hello</span>`],
        [() => [e.Span("One"), e.P("Two")], `<span>One</span><p>Two</p>`],
      ],
      (input, expected) => {
        const d = document.createElement("div");
        eParentTo(d, input);

        return {
          didFail: d.innerHTML != expected,
          description: `Didn't generate the expected children "${expected}", but got "${d.innerHTML}"`,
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
            eFragment(input);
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
