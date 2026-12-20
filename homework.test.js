const test = require('node:test');
const assert = require('node:assert/strict');
const F1CollectionAnalyzer = require('./homework.js');

const analyzer = new F1CollectionAnalyzer('Mercedes-AMG PETRONAS');

test('2.9: одинаковые модели в разном порядке дают true', () => {
  assert.equal(
    analyzer.canRearrangeModels(['W15', 'W14', 'W13', 'W15'], ['W13', 'W15', 'W15', 'W14']),
    true
  );
});

test('2.9: количество повторений учитывается', () => {
  assert.equal(analyzer.canRearrangeModels(['W15', 'W15', 'W14'], ['W15', 'W14', 'W14']), false);
});

test('2.9: разное количество элементов даёт false', () => {
  assert.equal(analyzer.canRearrangeModels(['W15', 'W14'], ['W15']), false);
});

test('2.9: сравнение не зависит от регистра и пробелов по краям', () => {
  assert.equal(analyzer.canRearrangeModels([' w15 ', 'W14'], ['w14', 'W15']), true);
});

test('3.6: RLE сжимает последовательности одинаковых кодов', () => {
  assert.equal(analyzer.compressRaceTelemetry('SSSSMMHHH'), '4S2M3H');
});

test('3.6: RLE сохраняет отдельные символы и порядок групп', () => {
  assert.equal(analyzer.compressRaceTelemetry('SMHSSM'), '1S1M1H2S1M');
});

test('3.6: RLE игнорирует пробелы и регистр', () => {
  assert.equal(analyzer.compressRaceTelemetry('ss ss m hhh'), '4S1M3H');
});

test('3.6: пустая строка даёт пустой результат', () => {
  assert.equal(analyzer.compressRaceTelemetry('   '), '');
});
