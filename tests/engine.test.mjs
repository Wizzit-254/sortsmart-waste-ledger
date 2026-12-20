import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SAMPLE_AUDIT_BATCH,
  validateWasteEntry,
  classifyWasteEntry,
  summarizeMunicipalBatch,
  buildWasteAuditMarkdown
} from '../src/ledger-engine.js';

test('validates waste entry fields accurately', () => {
  const ok = validateWasteEntry({
    itemName: 'PET Bottles',
    materialId: 'pet_1',
    massKg: 10,
    contaminationPct: 5
  });
  assert.equal(ok.valid, true);
  assert.equal(ok.errors.length, 0);

  const bad = validateWasteEntry({
    itemName: 'A',
    materialId: 'unknown',
    massKg: -2,
    contaminationPct: 120
  });
  assert.equal(bad.valid, false);
  assert.equal(bad.errors.length, 4);
});

test('isolates Li-Ion e-waste into Hazmat Recovery bin', () => {
  const res = classifyWasteEntry({
    id: 'ew-1',
    itemName: 'Laptop Battery Pack',
    materialId: 'li_ion',
    massKg: 10,
    contaminationPct: 5,
    foodSoiled: false
  });
  assert.equal(res.stream, 'E-Waste Hazmat Recovery');
  assert.equal(res.binCode, 'HAZ-EWASTE-LITHIUM');
  assert.ok(res.recoveredKg > 8);
});

test('routes heavily contaminated plastic to Residual Reject', () => {
  const res = classifyWasteEntry({
    id: 'pl-1',
    itemName: 'Dirty PP Tubs',
    materialId: 'pp_5',
    massKg: 20,
    contaminationPct: 45,
    foodSoiled: false
  });
  assert.equal(res.stream, 'Contaminated Reject (Residual)');
  assert.equal(res.recoveredKg, 0);
  assert.equal(res.estimatedValueUsd, 0);
});

test('routes food-soiled cardboard to Organics / Compost', () => {
  const res = classifyWasteEntry({
    id: 'cb-1',
    itemName: 'Greasy Pizza Boxes',
    materialId: 'cardboard_clean',
    massKg: 15,
    contaminationPct: 10,
    foodSoiled: true
  });
  assert.equal(res.stream, 'Organics / Compost (Soiled Fiber)');
  assert.equal(res.binCode, 'BIN-ORGANICS-COMPOST');
  assert.ok(res.recoveredKg > 0);
});

test('summarizes municipal batch and builds markdown report', () => {
  const summary = summarizeMunicipalBatch(SAMPLE_AUDIT_BATCH);
  assert.equal(summary.itemCount, 5);
  assert.ok(summary.totalMassKg > 0);
  assert.ok(summary.ewasteIsolatedKg > 0);
  assert.ok(summary.diversionRatePct > 50);

  const md = buildWasteAuditMarkdown(SAMPLE_AUDIT_BATCH);
  assert.match(md, /# SortSmart Waste Ledger/);
  assert.match(md, /E-Waste Hazmat Isolated:/);
});
