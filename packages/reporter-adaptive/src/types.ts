import type {
  FullResult,
  TestCase,
  TestResult,
} from "@playwright/test/reporter";

export type AdaptiveCategoryOptions = {
  description?: string;
};

export type AdaptiveReporterOptions = {
  /** Output file path. Relative paths are resolved from the current working directory. */
  filename?: string;
  /** Optional category descriptions. Configured empty categories are included in the report. */
  categories?: Record<string, string | AdaptiveCategoryOptions>;
};

export type AdaptiveTestSummary = {
  id: TestCase["id"];
  title: TestCase["title"];
  titlePath: string[];
  location?: TestCase["location"];
  expectedStatus: TestCase["expectedStatus"];
  status: TestResult["status"];
  duration: number;
  retry: number;
};

export type AdaptiveCategorySummary = {
  description?: string;
  count: number;
  tests: AdaptiveTestSummary[];
};

export type AdaptiveSummary = {
  status: FullResult["status"];
  startTime: string;
  duration: number;
  categories: Record<string, AdaptiveCategorySummary>;
};
