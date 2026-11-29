# @playwright-labs/fixture-adaptive-reporter

Playwright fixture for assigning tests to categories collected by `@playwright-labs/reporter-adaptive`.

## Install

```bash
pnpm add -D @playwright-labs/fixture-adaptive-reporter @playwright-labs/reporter-adaptive
```

## Configure the reporter

```ts
// playwright.config.ts
import { defineConfig } from "@playwright/test";

export default defineConfig({
  reporter: [
    ["@playwright-labs/reporter-adaptive", {
      filename: "reports/adaptive.json",
    }],
  ],
});
```

## Mark tests

```ts
import {
  test,
  category,
} from "@playwright-labs/fixture-adaptive-reporter";

test("simple", ({ adaptiveReporter }) => {
  adaptiveReporter.mark(category.flaky);
});
```

Calling `adaptiveReporter.mark()` without an argument assigns the `default` category. Custom categories are created on demand:

```ts
test("custom categories", ({ adaptiveReporter }) => {
  adaptiveReporter.mark(category.quarantine);
  adaptiveReporter.mark("slow");
});
```

A test can have multiple categories; duplicate marks are ignored. The fixture uses Playwright annotations, so marking works across worker processes and retries.

The package re-exports `expect`, `Category`, `AdaptiveReporter`, `ADAPTIVE_ANNOTATION`, and the reporter's option/summary types for convenience.

See [`@playwright-labs/reporter-adaptive`](../reporter-adaptive) for reporter options and the JSON format.

## License

MIT
