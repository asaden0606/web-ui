export class DeviationUtils {
  static standardDeviation(average: number, values: Array<number>): number {
    if (values.length === 0) return 0;
    const sumSq = values.reduce((previous, current) => {
      const difference = current - average;
      return previous + difference ** 2;
    }, 0);
    return Math.sqrt(sumSq / values.length);
  }

  static average(values: Array<number>): number {
    if (values.length === 0) return 0;
    return values.reduce((previous, current) => previous + current, 0) / values.length;
  }

  static deviationScore(value: number, values: Array<number>): number {
    if (values.length === 0) return 50;
    const average = DeviationUtils.average(values);
    const devi = DeviationUtils.standardDeviation(average, values);
    if (devi === 0) return 50;
    return (10 * (value - average)) / devi + 50;
  }
}
