/*
 * Домашнее задание — вариант 6, ИУ5.
 * 2.9: проверка перестановки массивов с учётом повторений.
 * 3.6: RLE-сжатие последовательности гоночной телеметрии.
 */
class F1CollectionAnalyzer {
  constructor(teamName) {
    this.teamName = teamName;
  }

  normalizeModelCode(modelCode) {
    return String(modelCode).trim().toUpperCase();
  }

  canRearrangeModels(firstGarage, secondGarage) {
    const firstModels = firstGarage
      .map((modelCode) => this.normalizeModelCode(modelCode))
      .filter(Boolean);
    const secondModels = secondGarage
      .map((modelCode) => this.normalizeModelCode(modelCode))
      .filter(Boolean);

    if (firstModels.length !== secondModels.length) return false;

    const modelCounts = new Map();

    for (const modelCode of firstModels) {
      modelCounts.set(modelCode, (modelCounts.get(modelCode) || 0) + 1);
    }

    for (const modelCode of secondModels) {
      const remainingCount = modelCounts.get(modelCode) || 0;
      if (remainingCount === 0) return false;
      modelCounts.set(modelCode, remainingCount - 1);
    }

    return Array.from(modelCounts.values()).every((count) => count === 0);
  }

  compressRaceTelemetry(telemetrySequence) {
    let remainingTelemetry = String(telemetrySequence ?? '')
      .replace(/\s+/g, '')
      .toUpperCase();

    if (!remainingTelemetry) return '';

    const compressedBlocks = [];

    // Постусловие: каждый проход удаляет из строки целую группу символов.
    // Цикл заканчивается, когда необработанная часть строки становится пустой.
    do {
      const currentCode = remainingTelemetry[0];
      let runLength = 0;

      while (remainingTelemetry.startsWith(currentCode)) {
        runLength += 1;
        remainingTelemetry = remainingTelemetry.slice(1);
      }

      compressedBlocks.push(`${runLength}${currentCode}`);
    } while (remainingTelemetry.length > 0);

    return compressedBlocks.join('');
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = F1CollectionAnalyzer;
}
if (typeof window !== 'undefined') {
  window.F1CollectionAnalyzer = F1CollectionAnalyzer;
}
