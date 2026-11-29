import { expect, test as base } from "@playwright/test";
import AdaptiveReporter, {
  type CategoryLike,
} from "@playwright-labs/reporter-adaptive";

export type AdaptiveReporterFixture = {
  mark(category?: CategoryLike): void;
};

export type AdaptiveFixtures = {
  adaptiveReporter: AdaptiveReporterFixture;
};

export const test = base.extend<AdaptiveFixtures>({
  adaptiveReporter: async ({}, use, testInfo) => {
    await use({
      mark: (category = AdaptiveReporter.category) =>
        AdaptiveReporter.mark(testInfo, category),
    });
  },
});

export { expect };
