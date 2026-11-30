export default class Arrays {
  public static forValues<T>(values: IterableIterator<T>): T[] {
    return Array.from(values);
  }

  public static toHash<T extends { key: string | number }>(
    items: Array<T>
  ): { [key: string]: T } {
    const result: { [key: string]: T } = {};
    for (const item of items) {
      result[String(item.key)] = item;
    }

    return result;
  }
}
