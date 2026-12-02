import { e, eCss, ePrepare } from "../../embel.esm.js";
import { TestSubject, TestCase } from "../testing.js";

export default function TestECss() {
  TestSubject("eCss", () => {
    TestCase(
      "Throws",
      [
        ["red", TypeError],
        [42, TypeError],
        [true, TypeError],
        [[], TypeError],
      ],
      (input, expected) => {
        try {
          eCss(input);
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

    TestCase("Returns a function", [[{ color: "red" }]], (input) => ({
      didFail: typeof eCss(input) != "function",
      description: `eCss didn't return a function`,
    }));

    TestCase(
      "Applies styles",
      [
        [{ backgroundColor: "yellow" }, "backgroundColor", "yellow"],
        [
          { fontFamily: ["Arial", "sans-serif"] },
          "fontFamily",
          "Arial sans-serif",
        ],
        [{ width: "100px", height: "50px" }, "height", "50px"],
        [{ border: null }, "border", ""],
        [{ left: 0, top: 0 }, "top", "0px"],
      ],
      (styles, style_key, expected) => {
        let element = null;
        ePrepare(() => {
          element = e.Div(eCss(styles));
        });

        const output = element.style[style_key];
        return {
          didFail: output != expected,
          description: `Expected style "${style_key}" to be "${expected}", but got "${output}"`,
        };
      },
    );
  });
}
