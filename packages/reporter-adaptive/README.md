# @playwright-labs/reporter-adaptive

Writes a JSON summary of Playwright tests assigned to adaptive categories. Use it directly through annotations, or install `@playwright-labs/fixture-adaptive-reporter` for the `adaptiveReporter.mark()` fixture.

## Install

```bash
pnpm add -D @playwright-labs/reporter-adaptive
```

## Configure

```ts
// playwright.config.ts
import { defineConfig } from "@playwright/test";

export default defineConfig({
  reporter: [
    ["@playwright-labs/reporter-adaptive", {
      filename: "reports/adaptive.json",
      categories: {
        flaky: "Unstable tests",
        quarantine: "Temporarily excluded from release blocking",
      },
    }],
  ],
});
```

`filename` defaults to `adaptive-report.json`. Parent directories are created automatically. `categories` is optional: it adds descriptions and includes empty categories in the JSON; marked custom categories are included even when not configured.

## Mark tests

With the companion fixture:

```ts
import {
  test,
  category,
} from "@playwright-labs/fixture-adaptive-reporter";

test("simple", ({ adaptiveReporter }) => {
  adaptiveReporter.mark(category.flaky);
});
```

Without the fixture, add the exported annotation type directly:

```ts
import { test } from "@playwright/test";
import { ADAPTIVE_ANNOTATION } from "@playwright-labs/reporter-adaptive";

test("simple", () => {
  test.info().annotations.push({
    type: ADAPTIVE_ANNOTATION,
    description: "flaky",
  });
});
```

The static API is also available:

```ts
import AdaptiveReporter, { category } from "@playwright-labs/reporter-adaptive";

AdaptiveReporter.mark(test, category.flaky);
AdaptiveReporter.mark(test); // the "default" category
```

A test can have several categories. Repeating the same mark is deduplicated, and retries produce one test entry containing the latest result. Unmarked tests are omitted.

Custom categories need no registration:

```ts
adaptiveReporter.mark(category.quarantine);
adaptiveReporter.mark("slow");
```

## JSON shape

```json
{
  "status": "passed",
  "startTime": "2026-01-01T00:00:00.000Z",
  "duration": 1250,
  "categories": {
    "flaky": {
      "description": "Unstable tests",
      "count": 1,
      "tests": [
        {
          "id": "test-id",
          "title": "simple",
          "titlePath": ["example.spec.ts", "simple"],
          "location": { "file": "example.spec.ts", "line": 4, "column": 1 },
          "expectedStatus": "passed",
          "status": "passed",
          "duration": 20,
          "retry": 0
        }
      ]
    }
  }
}
```

## License

MIT
