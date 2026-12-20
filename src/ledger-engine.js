/**
 * SortSmart Waste Ledger — Deterministic E-Waste & Plastic Sorting Engine
 * Built for Arbiter Hacks V1 (Rethinking Waste theme).
 *
 * Reference recovery & CO2e factors are documented municipal modeling defaults,
 * not live commodity market quotes.
 */

export const MATERIAL_PROFILES = {
  pet_1: {
    id: 'pet_1',
    label: 'PET #1 Bottle / Thermoform',
    category: 'Plastic',
    recyclable: true,
    hazard: false,
    baseRecoveryPct: 88,
    valuePerKgUsd: 0.34,
    co2eFactorKgPerKg: 1.55,
    binCode: 'BIN-PLASTIC-1',
    baseAction: 'Empty liquid, replace cap, and route to clear PET optical sort.'
  },
  hdpe_2: {
    id: 'hdpe_2',
    label: 'HDPE #2 Jug / Rigid Container',
    category: 'Plastic',
    recyclable: true,
    hazard: false,
    baseRecoveryPct: 90,
    valuePerKgUsd: 0.42,
    co2eFactorKgPerKg: 1.4,
    binCode: 'BIN-PLASTIC-2',
    baseAction: 'Rinse residue; keep rigid HDPE separate from flexible films.'
  },
  pp_5: {
    id: 'pp_5',
    label: 'PP #5 Tub / Cap',
    category: 'Plastic',
    recyclable: true,
    hazard: false,
    baseRecoveryPct: 76,
    valuePerKgUsd: 0.24,
    co2eFactorKgPerKg: 1.25,
    binCode: 'BIN-PLASTIC-5',
    baseAction: 'Scrape food solids and dry before rigid-PP baling.'
  },
  film_7: {
    id: 'film_7',
    label: 'Multilayer Sachet / #7 Film',
    category: 'Plastic',
    recyclable: false,
    hazard: false,
    baseRecoveryPct: 0,
    valuePerKgUsd: 0,
    co2eFactorKgPerKg: 0,
    binCode: 'BIN-RESIDUAL-RDF',
    baseAction: 'Exclude from single-stream recycling; route to cement-kiln RDF or residual.'
  },
  li_ion: {
    id: 'li_ion',
    label: 'Lithium-Ion Battery Pack',
    category: 'E-Waste',
    recyclable: true,
    hazard: true,
    baseRecoveryPct: 82,
    valuePerKgUsd: 1.85,
    co2eFactorKgPerKg: 3.1,
    binCode: 'HAZ-EWASTE-LITHIUM',
    baseAction: 'Tape exposed terminals immediately; never place in compactor trucks.'
  },
  pcb_board: {
    id: 'pcb_board',
    label: 'Printed Circuit Board (PCB)',
    category: 'E-Waste',
    recyclable: true,
    hazard: true,
    baseRecoveryPct: 85,
    valuePerKgUsd: 4.2,
    co2eFactorKgPerKg: 4.6,
    binCode: 'HAZ-EWASTE-PCB',
    baseAction: 'Store dry for certified precious-metal & lead-solder smelter recovery.'
  },
  copper_wire: {
    id: 'copper_wire',
    label: 'Insulated Copper Harness',
    category: 'E-Waste',
    recyclable: true,
    hazard: false,
    baseRecoveryPct: 92,
    valuePerKgUsd: 3.1,
    co2eFactorKgPerKg: 2.9,
    binCode: 'BIN-EWASTE-METAL',
    baseAction: 'Bundle intact; do not open-burn PVC jacket insulation.'
  },
  cardboard_clean: {
    id: 'cardboard_clean',
    label: 'Clean Corrugated Cardboard',
    category: 'Fiber',
    recyclable: true,
    hazard: false,
    baseRecoveryPct: 91,
    valuePerKgUsd: 0.12,
    co2eFactorKgPerKg: 2.1,
    binCode: 'BIN-FIBER-OCC',
    baseAction: 'Flatten dry boxes; keep free of tape globs and moisture.'
  },
  aluminum_can: {
    id: 'aluminum_can',
    label: 'Aluminum Beverage Can',
    category: 'Metal',
    recyclable: true,
    hazard: false,
    baseRecoveryPct: 95,
    valuePerKgUsd: 1.35,
    co2eFactorKgPerKg: 8.9,
    binCode: 'BIN-METAL-UBC',
    baseAction: 'Drain completely; route to eddy-current aluminum recovery.'
  }
};

export const SAMPLE_AUDIT_BATCH = [
  {
    id: 'sample-1',
    itemName: 'Campus Kiosk PET Bottles (Sample)',
    materialId: 'pet_1',
    massKg: 42.5,
    contaminationPct: 6,
    foodSoiled: false,
    isSample: true
  },
  {
    id: 'sample-2',
    itemName: 'Retired Lab Laptop Batteries (Sample)',
    materialId: 'li_ion',
    massKg: 11.2,
    contaminationPct: 2,
    foodSoiled: false,
    isSample: true
  },
  {
    id: 'sample-3',
    itemName: 'Greasy Cafeteria Pizza Boxes (Sample)',
    materialId: 'cardboard_clean',
    massKg: 18.0,
    contaminationPct: 24,
    foodSoiled: true,
    isSample: true
  },
  {
    id: 'sample-4',
    itemName: 'Decommissioned Router PCBs (Sample)',
    materialId: 'pcb_board',
    massKg: 6.8,
    contaminationPct: 4,
    foodSoiled: false,
    isSample: true
  },
  {
    id: 'sample-5',
    itemName: 'Snack Foil & Multilayer Sachets (Sample)',
    materialId: 'film_7',
    massKg: 9.5,
    contaminationPct: 12,
    foodSoiled: false,
    isSample: true
  }
];

export function validateWasteEntry(entry) {
  const errors = [];
  if (!entry || typeof entry !== 'object') {
    return { valid: false, errors: ['Entry must be an object.'] };
  }
  if (!entry.itemName || String(entry.itemName).trim().length < 2) {
    errors.push('Item name must be at least 2 characters.');
  }
  if (!MATERIAL_PROFILES[entry.materialId]) {
    errors.push('Selected material profile is invalid.');
  }
  const mass = Number(entry.massKg);
  if (!Number.isFinite(mass) || mass <= 0 || mass > 100000) {
    errors.push('Mass (kg) must be between 0.01 and 100,000.');
  }
  const contam = Number(entry.contaminationPct);
  if (!Number.isFinite(contam) || contam < 0 || contam > 100) {
    errors.push('Contamination (%) must be between 0 and 100.');
  }
  return { valid: errors.length === 0, errors };
}

export function classifyWasteEntry(rawEntry) {
  const validation = validateWasteEntry(rawEntry);
  if (!validation.valid) {
    throw new Error(validation.errors.join(' '));
  }

  const profile = MATERIAL_PROFILES[rawEntry.materialId];
  const massKg = Number(rawEntry.massKg);
  const contaminationPct = Number(rawEntry.contaminationPct);
  const foodSoiled = Boolean(rawEntry.foodSoiled);
  const trace = [];

  let stream = 'High-Value Recycling';
  let binCode = profile.binCode;
  let prepAction = profile.baseAction;
  let effectiveRecoveryPct = profile.baseRecoveryPct;

  if (profile.hazard) {
    stream = 'E-Waste Hazmat Recovery';
    trace.push(`Hazard flag active (${profile.label}): isolated from municipal compactors.`);
    if (contaminationPct > 35) {
      effectiveRecoveryPct = Math.max(40, profile.baseRecoveryPct - contaminationPct * 0.5);
      trace.push(`High debris/corrosion (${contaminationPct}%): de-rated recovery yield.`);
    } else {
      trace.push(`Intact e-waste feedstock (${contaminationPct}% contamination).`);
    }
  } else if (!profile.recyclable) {
    stream = 'Residual / Non-Recyclable';
    effectiveRecoveryPct = 0;
    trace.push(`Material ${profile.label} has no standard MRF optical/mechanical recovery path.`);
  } else if (foodSoiled && profile.category === 'Fiber') {
    stream = 'Organics / Compost (Soiled Fiber)';
    binCode = 'BIN-ORGANICS-COMPOST';
    effectiveRecoveryPct = 65;
    prepAction = 'Divert food-soiled fiber to commercial composting; keep out of clean paper bales.';
    trace.push('Food-soiled fiber rejected from clean OCC bale to prevent pulp batch spoilage.');
  } else if (contaminationPct > 15 || (foodSoiled && profile.category === 'Plastic')) {
    stream = 'Contaminated Reject (Residual)';
    binCode = 'BIN-RESIDUAL-REJECT';
    effectiveRecoveryPct = 0;
    prepAction = 'Reject from clean bale or pre-wash before re-entry; >15% contamination spoils MRF batches.';
    trace.push(`Rejected: contamination ${contaminationPct}% / food-soiled flag exceeds 15% bale threshold.`);
  } else {
    effectiveRecoveryPct = Math.max(0, profile.baseRecoveryPct - contaminationPct * 0.6);
    trace.push(`Accepted into ${stream} (${contaminationPct}% contamination within <=15% limit).`);
  }

  const recoveredKg = Number(((massKg * effectiveRecoveryPct) / 100).toFixed(2));
  const residualKg = Number((massKg - recoveredKg).toFixed(2));
  const estimatedValueUsd =
    stream === 'Contaminated Reject (Residual)' || stream === 'Organics / Compost (Soiled Fiber)'
      ? 0
      : Number((recoveredKg * profile.valuePerKgUsd).toFixed(2));
  const avoidedCo2eKg = Number((recoveredKg * profile.co2eFactorKgPerKg).toFixed(2));

  return {
    id: rawEntry.id || `entry-${Date.now()}`,
    itemName: String(rawEntry.itemName).trim(),
    materialId: profile.id,
    materialLabel: profile.label,
    category: profile.category,
    massKg: Number(massKg.toFixed(2)),
    contaminationPct: Number(contaminationPct.toFixed(1)),
    foodSoiled,
    isSample: Boolean(rawEntry.isSample),
    stream,
    binCode,
    prepAction,
    effectiveRecoveryPct: Number(effectiveRecoveryPct.toFixed(1)),
    recoveredKg,
    residualKg,
    estimatedValueUsd,
    avoidedCo2eKg,
    decisionTrace: trace
  };
}

export function summarizeMunicipalBatch(rawEntries) {
  const classified = rawEntries.map(classifyWasteEntry);
  const totalMassKg = Number(
    classified.reduce((sum, item) => sum + item.massKg, 0).toFixed(2)
  );
  const totalRecoveredKg = Number(
    classified.reduce((sum, item) => sum + item.recoveredKg, 0).toFixed(2)
  );
  const totalResidualKg = Number((totalMassKg - totalRecoveredKg).toFixed(2));
  const ewasteIsolatedKg = Number(
    classified
      .filter((item) => item.stream === 'E-Waste Hazmat Recovery')
      .reduce((sum, item) => sum + item.massKg, 0)
      .toFixed(2)
  );
  const rejectedMassKg = Number(
    classified
      .filter((item) => item.stream === 'Contaminated Reject (Residual)')
      .reduce((sum, item) => sum + item.massKg, 0)
      .toFixed(2)
  );
  const totalValueUsd = Number(
    classified.reduce((sum, item) => sum + item.estimatedValueUsd, 0).toFixed(2)
  );
  const totalCo2eKg = Number(
    classified.reduce((sum, item) => sum + item.avoidedCo2eKg, 0).toFixed(2)
  );

  const diversionRatePct =
    totalMassKg > 0 ? Number(((totalRecoveredKg / totalMassKg) * 100).toFixed(1)) : 0;
  const weightedContaminationPct =
    totalMassKg > 0
      ? Number(
          (
            classified.reduce((sum, item) => sum + item.massKg * item.contaminationPct, 0) /
            totalMassKg
          ).toFixed(1)
        )
      : 0;

  let batchQualityAlert = 'OPTIMAL';
  if (weightedContaminationPct > 15 || rejectedMassKg / Math.max(totalMassKg, 1) > 0.25) {
    batchQualityAlert = 'HIGH CONTAMINATION RISK';
  } else if (weightedContaminationPct > 10) {
    batchQualityAlert = 'WATCH — PRE-SORT RECOMMENDED';
  }

  return {
    itemCount: classified.length,
    totalMassKg,
    totalRecoveredKg,
    totalResidualKg,
    ewasteIsolatedKg,
    rejectedMassKg,
    diversionRatePct,
    weightedContaminationPct,
    totalValueUsd,
    totalCo2eKg,
    batchQualityAlert,
    items: classified
  };
}

export function buildWasteAuditMarkdown(rawEntries) {
  const summary = summarizeMunicipalBatch(rawEntries);
  const lines = [
    '# SortSmart Waste Ledger — Municipal Recovery Audit',
    '',
    `- **Total Audited Mass:** ${summary.totalMassKg} kg`,
    `- **Net Diverted / Recovered:** ${summary.totalRecoveredKg} kg (${summary.diversionRatePct}%)`,
    `- **Residual / Landfill Mass:** ${summary.totalResidualKg} kg`,
    `- **E-Waste Hazmat Isolated:** ${summary.ewasteIsolatedKg} kg`,
    `- **Weighted Contamination:** ${summary.weightedContaminationPct}% (${summary.batchQualityAlert})`,
    `- **Modeled Reference Value:** $${summary.totalValueUsd.toFixed(2)} USD`,
    `- **Modeled Avoided CO2e:** ${summary.totalCo2eKg} kg CO2e`,
    '',
    '## Itemized Sorting & Decision Trace',
    '',
    '| Item | Material | Mass (kg) | Stream | Bin | Recovered (kg) | Action |',
    '|---|---|---|---|---|---|---|'
  ];

  for (const item of summary.items) {
    lines.push(
      `| ${item.itemName} | ${item.materialLabel} | ${item.massKg} | ${item.stream} | \`${item.binCode}\` | ${item.recoveredKg} | ${item.prepAction} |`
    );
  }

  lines.push(
    '',
    '> Note: Sample presets and commodity/CO2e factors are deterministic reference modeling values for waste-audit planning.'
  );

  return lines.join('\n');
}
