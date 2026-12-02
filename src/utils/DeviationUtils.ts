export class DeviationUtils {
  static standardDeviation(average: number, values: Array<number>): number {
    return Math.sqrt(
      values
        .map((current) => {
          const difference = current - average;
          return difference ** 2;
        })
        .reduce((previous, current) => previous + current) / values.length
    );
  }

  static average(values: Array<number>): number {
    return values.reduce((previous, current) => previous + current) / values.length;
  }

  static deviationScore(value: number, values: Array<number>): number {
    const average = DeviationUtils.average(values);
    const devi = DeviationUtils.standardDeviation(average, values);
    return (10 * (value - average)) / devi + 50;
  }
}
