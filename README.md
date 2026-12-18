# Policy claim checker

A small offline checker for English support replies. It compares each claim with a supplied policy and shows the evidence behind each verdict. Built with Codex using plain JavaScript and Node's built-in test runner.

## Run

Use Node.js 20 or newer. No installation step, API key or network connection is needed.

Run the five examples from the project directory with `node cli.js`. Run tests with `node --test`.

To check your own text, pass the policy first and the answer second.

```sh
node cli.js "Returns are free. Delivery takes 3 days." "Returns are free and tracking is included. Delivery takes 5 days."
```

The command prints JSON. Here is the same result in a table.

| Claim | Verdict | Policy evidence |
| --- | --- | --- |
| Returns are free | supported | Returns are free. |
| tracking is included. | unsupported | No match |
| Delivery takes 5 days. | contradicted | Delivery takes 3 days. |

In JavaScript, import `const { check } = require('./checker')` and call `check(reference, answer)`. It returns an array of objects containing claim, verdict, evidence and reason.

## How it decides

1. Split both texts at sentence boundaries, line breaks and semicolons. Split some clauses joined by “and” or “but” when both sides look like statements. Keep common conditional sentences together.
2. Normalize capitalization, whitespace, trailing punctuation, common contractions and a few permission phrases such as “may return” and “can return”. Require the entire normalized claim to match. This keeps “unopened” meaningful in a return policy.
3. Check for direct negation or a changed fixed price or duration in otherwise matching wording. If both supporting and opposing passages exist, return unsupported with both passages for manual review.

Unsupported means the checker could not establish support. The claim might still be true. Off-topic claims get the same verdict. The checker does not decide which facts an answer must include.

## Checks and limitations

The tests run all five cases in `examples.js` and check evidence, dropped restrictions, word order, compound subjects, conditional benefits, inconsistent policies and decimal prices through the CLI.

“Shipping is complimentary” can miss “Shipping is free.” A condition in a previous sentence can also be lost, so the checker could approve a benefit that only applies to members. Use short, self-contained statements where possible.

With more time, I would preserve paragraph context and test pairs of member and non-member answers against the same policy. Incorrectly approving a promise is the error I would measure first.

## Browser interface

Open `index.html` directly, even offline. Choose one of the five examples or paste your own text and select **Check answer**. A mixed example loads automatically. Editing either field clears old results. The interface uses the same checker and examples as the CLI. All processing stays in your browser.

To host on GitHub Pages, push the files with `index.html` at the repository root. In Settings → Pages choose **Deploy from a branch**, select **main** and **/ (root)**, then save. No build command is needed.
