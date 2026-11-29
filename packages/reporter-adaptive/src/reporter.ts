import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import type { TestInfo } from "@playwright/test";
import type {
  FullConfig,
  FullResult,
  Reporter,
  Suite,
  TestCase,
  TestResult,
} from "@playwright/test/reporter";
import {
  Category,
  categoryName,
  type CategoryLike,
} from "./category.js";
import type {
  AdaptiveReporterOptions,
  AdaptiveSummary,
  AdaptiveTestSummary,
} from "./types.js";

export const ADAPTIVE_ANNOTATION = "playwright-labs:adaptive";

export type AdaptiveMarkTarget =
  | Pick<TestInfo, "annotations">
  | { info(): TestInfo };

type MarkedTest = {
  test: TestCase;
  result: TestResult;
  categories: Set<string>;
};

export default class AdaptiveReporter implements Reporter {
  static readonly category = new Category();

  static mark(
    test: AdaptiveMarkTarget,
    category: CategoryLike = AdaptiveReporter.category,
  ): void {
    const target = "annotations" in test ? test : test.info();
    const description = categoryName(category);
    if (
      target.annotations.some(
        (annotation) =>
          annotation.type === ADAPTIVE_ANNOTATION &&
          (annotation.description ?? "default") === description,
      )
    ) {
      return;
    }
    target.annotations.push({ type: ADAPTIVE_ANNOTATION, description });
  }

  readonly #filename: string;
  readonly #categoryOptions: AdaptiveReporterOptions["categories"];
  readonly #markedTests = new Map<string, MarkedTest>();

  constructor(options: AdaptiveReporterOptions = {}) {
    this.#filename = path.resolve(options.filename ?? "adaptive-report.json");
    this.#categoryOptions = options.categories;
  }

  onBegin(_config: FullConfig, _suite: Suite): void {
    this.#markedTests.clear();
  }

  onTestEnd(test: TestCase, result: TestResult): void {
    const categories = new Set(
      test.annotations
        .filter((annotation) => annotation.type === ADAPTIVE_ANNOTATION)
        .map((annotation) => annotation.description || "default"),
    );
    const previous = this.#markedTests.get(test.id);
    if (!previous && categories.size === 0) return;

    this.#markedTests.set(test.id, {
      test,
      result,
      categories: new Set([...previous?.categories ?? [], ...categories]),
    });
  }

  async onEnd(result: FullResult): Promise<void> {
    const summary: AdaptiveSummary = {
      status: result.status,
      startTime: result.startTime.toISOString(),
      duration: result.duration,
      categories: {},
    };

    for (const [name, options] of Object.entries(
      this.#categoryOptions ?? {},
    )) {
      const description =
        typeof options === "string" ? options : options.description;
      summary.categories[categoryName(name)] = {
        ...(description === undefined ? {} : { description }),
        count: 0,
        tests: [],
      };
    }

    for (const { test, result: testResult, categories } of this.#markedTests.values()) {
      const testSummary: AdaptiveTestSummary = {
        id: test.id,
        title: test.title,
        titlePath: test.titlePath(),
        location: test.location,
        expectedStatus: test.expectedStatus,
        status: testResult.status,
        duration: testResult.duration,
        retry: testResult.retry,
      };
      for (const name of categories) {
        const categorySummary = (summary.categories[name] ??= {
          count: 0,
          tests: [],
        });
        categorySummary.count++;
        categorySummary.tests.push(testSummary);
      }
    }

    await mkdir(path.dirname(this.#filename), { recursive: true });
    await writeFile(this.#filename, JSON.stringify(summary), "utf8");
  }

  printsToStdio(): boolean {
    return false;
  }
}
