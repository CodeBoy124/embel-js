import { e, eParentTo, ePrepare, eWebcomponent } from "../../embel.esm.js";
import { TestSubject, TestCase, DummyClass } from "../testing.js";

export default function TestComponentArguments() {
  TestSubject("Component arguments", () => {
    TestCase(
      "Node children are appended",
      [
        [
          () => e.Div(document.createElement("span")),
          `<div><span></span></div>`,
        ],
        [() => e.P(document.createTextNode("Hi")), `<p>Hi</p>`],
      ],
      (input, expected) => {
        const d = document.createElement("div");
        eParentTo(d, input);

        return {
          didFail: d.innerHTML != expected,
          description: `Expected "${expected}", but got "${d.innerHTML}"`,
        };
      },
    );

    TestCase(
      "Attributes are set",
      [
        [() => e.A({ href: "#", id: "link" }), `<a href="#" id="link"></a>`],
        [() => e.Div({ title: null, id: "x" }), `<div id="x"></div>`],
      ],
      (input, expected) => {
        const d = document.createElement("div");
        eParentTo(d, input);

        return {
          didFail: d.innerHTML != expected,
          description: `Expected "${expected}", but got "${d.innerHTML}"`,
        };
      },
    );

    TestCase("Function attribute values become event listeners", [[]], () => {
      let clicked = false;
      let button = null;

      ePrepare(() => {
        button = e.Button({
          click: () => {
            clicked = true;
          },
        });
      });
      button.dispatchEvent(new Event("click"));

      return {
        didFail: !clicked,
        description: `The click listener registered through the attributes object did not fire`,
      };
    });

    TestCase(
      "The body function receives the new element as parent",
      [[]],
      () => {
        let received = null;
        const d = document.createElement("div");

        eParentTo(d, () => {
          e.Div((parent) => {
            received = parent;
            e.Span("inside");
          });
        });

        const expected = `<div><span>inside</span></div>`;
        return {
          didFail:
            received === null ||
            received.tagName != "DIV" ||
            d.innerHTML != expected,
          description: `Expected the body's parent argument to be the new DIV and children inside it, but got "${d.innerHTML}" (received: ${received === null ? "null" : received.tagName})`,
        };
      },
    );

    TestCase(
      "Array arguments throw",
      [
        [() => e.Div([1, 2]), TypeError],
        [() => e.Div(["nope"]), TypeError],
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
      "eWebcomponent throws on a non-string kind",
      [
        [42, TypeError],
        [null, TypeError],
        [true, TypeError],
        [new DummyClass(), TypeError],
      ],
      (input, expected) => {
        try {
          eWebcomponent(input);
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
  });
}
