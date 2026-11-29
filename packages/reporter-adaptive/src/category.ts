export class Category {
  readonly name: string;

  constructor(name = "default") {
    if (!name.trim()) {
      throw new TypeError("Adaptive report category name must not be empty");
    }
    this.name = name;
  }

  toString(): string {
    return this.name;
  }

  toJSON(): string {
    return this.name;
  }
}

const categories = new Map<string, Category>();

/** Lazily creates and caches categories, including `category.flaky`. */
export const category = new Proxy(
  {},
  {
    get(_target, property) {
      if (typeof property !== "string") return undefined;
      let value = categories.get(property);
      if (!value) {
        value = new Category(property);
        categories.set(property, value);
      }
      return value;
    },
  },
) as Readonly<Record<string, Category>>;

export type CategoryLike = Category | string;

export function categoryName(value: CategoryLike): string {
  return typeof value === "string" ? new Category(value).name : value.name;
}
