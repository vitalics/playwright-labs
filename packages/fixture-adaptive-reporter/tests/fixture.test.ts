import {
  ADAPTIVE_ANNOTATION,
  Category,
  category,
  expect,
  test,
} from "../src/index";

test("marks the current test as flaky", ({ adaptiveReporter }) => {
  adaptiveReporter.mark(category.flaky);

  expect(test.info().annotations).toContainEqual({
    type: ADAPTIVE_ANNOTATION,
    description: "flaky",
  });
});

test("uses the default category when mark has no arguments", ({
  adaptiveReporter,
}) => {
  adaptiveReporter.mark();

  expect(test.info().annotations).toContainEqual({
    type: ADAPTIVE_ANNOTATION,
    description: "default",
  });
});

test("supports custom Category instances and strings", ({
  adaptiveReporter,
}) => {
  adaptiveReporter.mark(new Category("quarantine"));
  adaptiveReporter.mark("slow");

  expect(test.info().annotations).toContainEqual({
    type: ADAPTIVE_ANNOTATION,
    description: "quarantine",
  });
  expect(test.info().annotations).toContainEqual({
    type: ADAPTIVE_ANNOTATION,
    description: "slow",
  });
});

test("deduplicates repeated marks", ({ adaptiveReporter }) => {
  adaptiveReporter.mark(category.flaky);
  adaptiveReporter.mark(category.flaky);

  const marks = test
    .info()
    .annotations.filter(
      (annotation) => annotation.type === ADAPTIVE_ANNOTATION,
    );
  expect(marks).toHaveLength(1);
});
