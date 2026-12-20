import {
  SAMPLE_AUDIT_BATCH,
  classifyWasteEntry,
  summarizeMunicipalBatch,
  buildWasteAuditMarkdown
} from './ledger-engine.js';

const STORAGE_KEY = 'sortsmart_waste_ledger_v1';

const form = document.getElementById('waste-form');
const itemNameInput = document.getElementById('item-name');
const materialSelect = document.getElementById('material-id');
const massInput = document.getElementById('mass-kg');
const contaminationInput = document.getElementById('contamination-pct');
const foodSoiledInput = document.getElementById('food-soiled');
const formError = document.getElementById('form-error');
const previewContent = document.getElementById('preview-content');

const btnLoadSample = document.getElementById('btn-load-sample');
const btnClearBatch = document.getElementById('btn-clear-batch');
const btnExportMd = document.getElementById('btn-export-md');
const btnCopyMd = document.getElementById('btn-copy-md');

const kpiDiversion = document.getElementById('kpi-diversion');
const kpiRecovered = document.getElementById('kpi-recovered');
const kpiEwaste = document.getElementById('kpi-ewaste');
const kpiCo2e = document.getElementById('kpi-co2e');
const kpiValue = document.getElementById('kpi-value');
const kpiContamination = document.getElementById('kpi-contamination');
const batchAlertBadge = document.getElementById('batch-alert-badge');
const batchQualityBanner = document.getElementById('batch-quality-banner');

const itemCountEl = document.getElementById('item-count');
const emptyStateEl = document.getElementById('empty-state');
const ledgerTableWrap = document.getElementById('ledger-table-wrap');
const ledgerTbody = document.getElementById('ledger-tbody');
const exportModal = document.getElementById('export-modal');
const exportPre = document.getElementById('export-pre');

let entries = loadStoredEntries();

function loadStoredEntries() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [...SAMPLE_AUDIT_BATCH];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [...SAMPLE_AUDIT_BATCH];
  } catch {
    return [...SAMPLE_AUDIT_BATCH];
  }
}

function saveEntries() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Ignore storage quota errors in restricted browser contexts
  }
}

function readFormCandidate() {
  return {
    id: `entry-${Date.now()}`,
    itemName: itemNameInput.value.trim() || 'Preview Item',
    materialId: materialSelect.value,
    massKg: Number(massInput.value),
    contaminationPct: Number(contaminationInput.value),
    foodSoiled: foodSoiledInput.checked,
    isSample: false
  };
}

function renderLivePreview() {
  try {
    const classified = classifyWasteEntry(readFormCandidate());
    previewContent.innerHTML = `
      <div class="preview-meta">
        <div><strong>Stream:</strong> ${classified.stream}</div>
        <div><strong>Bin Code:</strong> ${classified.binCode}</div>
        <div><strong>Effective Recovery:</strong> ${classified.effectiveRecoveryPct}% (${classified.recoveredKg} kg)</div>
        <div><strong>Est. Value / CO2e:</strong> $${classified.estimatedValueUsd.toFixed(2)} / ${classified.avoidedCo2eKg} kg</div>
      </div>
      <p class="muted" style="margin-top:0.5rem;"><strong>Prep Action:</strong> ${classified.prepAction}</p>
    `;
  } catch {
    previewContent.innerHTML = '<p class="muted">Enter valid mass (&gt; 0) and contamination (0–100%) to preview classification.</p>';
  }
}

function streamBadgeClass(stream) {
  if (stream.includes('E-Waste')) return 'stream-pill stream-hazmat';
  if (stream.includes('Reject') || stream.includes('Non-Recyclable')) return 'stream-pill stream-reject';
  return 'stream-pill stream-recovery';
}

function renderLedger() {
  const summary = summarizeMunicipalBatch(entries);

  kpiDiversion.textContent = `${summary.diversionRatePct}%`;
  kpiRecovered.textContent = `${summary.totalRecoveredKg} kg`;
  kpiEwaste.textContent = `${summary.ewasteIsolatedKg} kg`;
  kpiCo2e.textContent = `${summary.totalCo2eKg} kg`;
  kpiValue.textContent = `$${summary.totalValueUsd.toFixed(2)}`;
  kpiContamination.textContent = `${summary.weightedContaminationPct}%`;
  itemCountEl.textContent = String(summary.itemCount);

  if (summary.batchQualityAlert) {
    batchAlertBadge.textContent = 'Quality Alert';
    batchAlertBadge.className = 'tag tag-warn';
    batchQualityBanner.textContent = summary.batchQualityAlert;
    batchQualityBanner.hidden = false;
  } else {
    batchAlertBadge.textContent = summary.itemCount > 0 ? 'Nominal' : 'Empty';
    batchAlertBadge.className = 'tag';
    batchQualityBanner.hidden = true;
  }

  if (summary.items.length === 0) {
    emptyStateEl.hidden = false;
    ledgerTableWrap.hidden = true;
    ledgerTbody.innerHTML = '';
    exportModal.hidden = true;
    return;
  }

  emptyStateEl.hidden = true;
  ledgerTableWrap.hidden = false;

  ledgerTbody.innerHTML = summary.items
    .map((item) => {
      const sampleTag = item.isSample ? '<span class="sample-badge">SAMPLE</span>' : '';
      return `
        <tr>
          <td>
            <strong>${escapeHtml(item.itemName)}</strong>${sampleTag}<br />
            <span class="muted">${escapeHtml(item.materialLabel)}</span>
          </td>
          <td>
            <span class="${streamBadgeClass(item.stream)}">${escapeHtml(item.stream)}</span><br />
            <span class="muted">Bin: ${escapeHtml(item.binCode)}</span>
          </td>
          <td>
            ${item.massKg} kg<br />
            <span class="muted">${item.contaminationPct}% contam.</span>
          </td>
          <td>
            <strong>${item.recoveredKg} kg</strong> (${item.effectiveRecoveryPct}%)<br />
            <span class="muted">${escapeHtml(item.prepAction)}</span>
          </td>
          <td>
            ${item.avoidedCo2eKg} kg CO2e<br />
            <span class="muted">$${item.estimatedValueUsd.toFixed(2)}</span>
          </td>
          <td>
            <button type="button" class="btn btn-ghost btn-sm remove-item-btn" data-id="${escapeHtml(item.id)}">Remove</button>
          </td>
        </tr>
      `;
    })
    .join('');

  if (!exportModal.hidden) {
    exportPre.textContent = buildWasteAuditMarkdown(entries);
  }
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  formError.hidden = true;

  const candidate = {
    id: `entry-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    itemName: itemNameInput.value.trim(),
    materialId: materialSelect.value,
    massKg: Number(massInput.value),
    contaminationPct: Number(contaminationInput.value),
    foodSoiled: foodSoiledInput.checked,
    isSample: false
  };

  try {
    classifyWasteEntry(candidate);
    entries = [candidate, ...entries];
    saveEntries();
    renderLedger();
    itemNameInput.value = '';
    foodSoiledInput.checked = false;
    renderLivePreview();
  } catch (err) {
    formError.textContent = err.message;
    formError.hidden = false;
  }
});

[itemNameInput, materialSelect, massInput, contaminationInput, foodSoiledInput].forEach((el) => {
  el.addEventListener('input', renderLivePreview);
  el.addEventListener('change', renderLivePreview);
});

ledgerTbody.addEventListener('click', (event) => {
  const btn = event.target.closest('.remove-item-btn');
  if (!btn) return;
  const targetId = btn.getAttribute('data-id');
  entries = entries.filter((entry) => entry.id !== targetId);
  saveEntries();
  renderLedger();
});

btnLoadSample.addEventListener('click', () => {
  entries = [...SAMPLE_AUDIT_BATCH];
  saveEntries();
  renderLedger();
});

btnClearBatch.addEventListener('click', () => {
  entries = [];
  saveEntries();
  renderLedger();
});

btnExportMd.addEventListener('click', () => {
  exportPre.textContent = buildWasteAuditMarkdown(entries);
  exportModal.hidden = !exportModal.hidden;
});

btnCopyMd.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(exportPre.textContent);
    btnCopyMd.textContent = 'Copied!';
    setTimeout(() => {
      btnCopyMd.textContent = 'Copy Markdown';
    }, 1500);
  } catch {
    btnCopyMd.textContent = 'Select & Copy';
  }
});

renderLivePreview();
renderLedger();
