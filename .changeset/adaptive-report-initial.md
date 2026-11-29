---
"@playwright-labs/reporter-adaptive": major
"@playwright-labs/fixture-adaptive-reporter": major
---

Initial release of the adaptive JSON reporter and its Playwright fixture.

- Group marked tests into configurable categories and write a JSON summary with the latest result for each test.
- Mark tests through `adaptiveReporter.mark(category.flaky)`, custom categories, strings, or Playwright annotations.
- Transport marks through annotations so they work with parallel workers and deduplicate repeated marks and retries.
