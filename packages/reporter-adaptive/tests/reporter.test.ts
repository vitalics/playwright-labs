import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import type {
  FullResult,
  TestCase,
  TestResult,
} from "@playwright/test/reporter";
import AdaptiveReporter, {
  ADAPTIVE_ANNOTATION,
  Category,
  category,
} from "../src/index";
import type { AdaptiveSummary } from "../src/index";

const runResult: FullResult = {
  status: "passed",
  startTime: new Date("2026-01-01T00:00:00Z"),
  duration: 5000,
};

function makeTestCase(
  id: string,
  annotations: TestCase["annotations"] = [],
): TestCase {
  return {
    id,
    title: `title ${id}`,
    titlePath: () => ["example.spec.ts", `title ${id}`],
    location: { file: "example.spec.ts", line: 3, column: 1 },
    expectedStatus: "passed",
    annotations,
  } as TestCase;
}

function makeResult(
  status: TestResult["status"] = "passed",
  retry = 0,
): TestResult {
  return { status, duration: 100 + retry, retry } as TestResult;
}

async function readSummary(filename: string): Promise<AdaptiveSummary> {
  return JSON.parse(await readFile(filename, "utf8"));
}

test("category provides default, built-in and custom categories", () => {
  expect(new Category().name).toBe("default");
  expect(category.flaky).toBe(category.flaky);
  expect(category.quarantine.name).toBe("quarantine");
  expect(String(category.flaky)).toBe("flaky");
  expect(() => new Category(" ")).toThrow(TypeError);
});

test("mark adds deduplicated annotations and supports default and string categories", () => {
  const testInfo = { annotations: [] } as unknown as Parameters<
    typeof AdaptiveReporter.mark
  >[0];

  AdaptiveReporter.mark(testInfo);
  AdaptiveReporter.mark(testInfo);
  AdaptiveReporter.mark(testInfo, category.flaky);
  AdaptiveReporter.mark(testInfo, "slow");

  expect(testInfo.annotations).toEqual([
    { type: ADAPTIVE_ANNOTATION, description: "default" },
    { type: ADAPTIVE_ANNOTATION, description: "flaky" },
    { type: ADAPTIVE_ANNOTATION, description: "slow" },
  ]);
});

test("mark accepts the Playwright test object", () => {
  const testInfo = { annotations: [] };
  const testObject = { info: () => testInfo };

  AdaptiveReporter.mark(testObject, category.flaky);

  expect(testInfo.annotations).toEqual([
    { type: ADAPTIVE_ANNOTATION, description: "flaky" },
  ]);
});

test("onEnd writes marked tests grouped by category", async ({}, testInfo) => {
  const filename = testInfo.outputPath("nested", "report.json");
  const reporter = new AdaptiveReporter({
    filename,
    categories: {
      flaky: "Unstable tests",
      empty: { description: "No tests yet" },
    },
  });
  const marked = makeTestCase("marked", [
    { type: ADAPTIVE_ANNOTATION, description: "flaky" },
    { type: ADAPTIVE_ANNOTATION, description: "custom" },
    { type: "issue", description: "ABC-1" },
  ]);

  reporter.onTestEnd(marked, makeResult());
  reporter.onTestEnd(makeTestCase("unmarked"), makeResult());
  await reporter.onEnd(runResult);

  const summary = await readSummary(filename);
  expect(summary).toEqual({
    status: "passed",
    startTime: "2026-01-01T00:00:00.000Z",
    duration: 5000,
    categories: {
      flaky: {
        description: "Unstable tests",
        count: 1,
        tests: [
          {
            id: "marked",
            title: "title marked",
            titlePath: ["example.spec.ts", "title marked"],
            location: { file: "example.spec.ts", line: 3, column: 1 },
            expectedStatus: "passed",
            status: "passed",
            duration: 100,
            retry: 0,
          },
        ],
      },
      empty: { description: "No tests yet", count: 0, tests: [] },
      custom: {
        count: 1,
        tests: [
          {
            id: "marked",
            title: "title marked",
            titlePath: ["example.spec.ts", "title marked"],
            location: { file: "example.spec.ts", line: 3, column: 1 },
            expectedStatus: "passed",
            status: "passed",
            duration: 100,
            retry: 0,
          },
        ],
      },
    },
  });
});

test("retries keep one entry with the latest result", async ({}, testInfo) => {
  const filename = testInfo.outputPath("report.json");
  const reporter = new AdaptiveReporter({ filename });
  const testCase = makeTestCase("retry", [
    { type: ADAPTIVE_ANNOTATION, description: "flaky" },
  ]);

  reporter.onTestEnd(testCase, makeResult("failed", 0));
  reporter.onTestEnd(testCase, makeResult("passed", 1));
  await reporter.onEnd(runResult);

  const summary = await readSummary(filename);
  expect(summary.categories.flaky.count).toBe(1);
  expect(summary.categories.flaky.tests).toHaveLength(1);
  expect(summary.categories.flaky.tests[0]).toMatchObject({
    status: "passed",
    duration: 101,
    retry: 1,
  });
});

test("an empty run writes an empty categories object", async ({}, testInfo) => {
  const filename = testInfo.outputPath("report.json");
  await new AdaptiveReporter({ filename }).onEnd(runResult);

  expect((await readSummary(filename)).categories).toEqual({});
});
