export interface ComparisonTestResult {
  testName: string;
  audioFile: string;
  appFeatures: number[];
  referenceFeatures: number[];
  featuresDifference: {
    meanAbsoluteError: number;
    maxAbsoluteError: number;
    percentDifference: number;
  };
  appProbabilities: number[];
  referenceProbabilities: number[];
  probabilityDifference: number;
  classificationMatch: boolean;
  passed: boolean;
  notes: string[];
}

export class TestComparativeService {
  compareFeatures(
    appFeatures: number[],
    referenceFeatures: number[]
  ): {
    meanAbsoluteError: number;
    maxAbsoluteError: number;
    percentDifference: number;
  } {
    if (appFeatures.length !== referenceFeatures.length) {
      throw new Error(
        `Features com tamanhos diferentes: app=${appFeatures.length}, referencia=${referenceFeatures.length}`
      );
    }

    let sumAbsDiff = 0;
    let maxAbsDiff = 0;

    for (let i = 0; i < appFeatures.length; i++) {
      const diff = Math.abs(appFeatures[i] - referenceFeatures[i]);
      sumAbsDiff += diff;
      maxAbsDiff = Math.max(maxAbsDiff, diff);
    }

    const meanAbsoluteError = sumAbsDiff / appFeatures.length;
    const maxReference = Math.max(...referenceFeatures.map(Math.abs), 1);
    const percentDifference = (meanAbsoluteError / maxReference) * 100;

    console.log(`TestComparativeService: features comparadas=${appFeatures.length}`);
    console.log(`TestComparativeService: erro medio=${meanAbsoluteError}`);
    console.log(`TestComparativeService: erro maximo=${maxAbsDiff}`);
    console.log(`TestComparativeService: diferenca percentual=${percentDifference}%`);

    return {
      meanAbsoluteError,
      maxAbsoluteError: maxAbsDiff,
      percentDifference,
    };
  }

  compareProbabilities(
    appProbabilities: number[],
    referenceProbabilities: number[]
  ): {
    difference: number;
    percentDifference: number;
    classificationMatch: boolean;
    notes: string[];
  } {
    if (appProbabilities.length !== referenceProbabilities.length) {
      throw new Error(
        `Probabilidades com tamanhos diferentes: app=${appProbabilities.length}, referencia=${referenceProbabilities.length}`
      );
    }

    const appClass = this.argmax(appProbabilities);
    const referenceClass = this.argmax(referenceProbabilities);
    const classificationMatch = appClass === referenceClass;
    let sumAbsDiff = 0;

    for (let i = 0; i < appProbabilities.length; i++) {
      sumAbsDiff += Math.abs(appProbabilities[i] - referenceProbabilities[i]);
    }

    const difference = sumAbsDiff / appProbabilities.length;
    const maxReference = Math.max(...referenceProbabilities.map(Math.abs), 0.001);
    const percentDifference = (difference / maxReference) * 100;
    const notes = [
      classificationMatch ? 'Classe mais provavel coincide' : 'Classe mais provavel difere',
      `Classe app=${appClass}`,
      `Classe referencia=${referenceClass}`,
    ];

    return {
      difference,
      percentDifference,
      classificationMatch,
      notes,
    };
  }

  runFullComparison(
    testName: string,
    audioFile: string,
    appFeatures: number[],
    referenceFeatures: number[],
    appProbabilities: number[],
    referenceProbabilities: number[]
  ): ComparisonTestResult {
    const featureComparison = this.compareFeatures(appFeatures, referenceFeatures);
    const probabilityComparison = this.compareProbabilities(
      appProbabilities,
      referenceProbabilities
    );
    const passed =
      featureComparison.percentDifference < 1.0 &&
      probabilityComparison.classificationMatch;

    return {
      testName,
      audioFile,
      appFeatures,
      referenceFeatures,
      featuresDifference: featureComparison,
      appProbabilities,
      referenceProbabilities,
      probabilityDifference: probabilityComparison.difference,
      classificationMatch: probabilityComparison.classificationMatch,
      passed,
      notes: [
        ...probabilityComparison.notes,
        `Features difference: ${featureComparison.percentDifference.toFixed(2)}%`,
      ],
    };
  }

  private argmax(values: number[]): number {
    return values.reduce(
      (bestIndex, value, index) => (value > values[bestIndex] ? index : bestIndex),
      0
    );
  }
}

export default new TestComparativeService();
