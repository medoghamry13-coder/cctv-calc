// cctv-calc — CCTV storage & bandwidth calculator
// The math lives in plain functions so tests can require() this file under Node.

// Field-calibrated bitrates: Mbps per camera for H.265, 15 FPS, Medium quality,
// continuous recording. Calibrated against real installs (4 × 2 MP cameras holding
// about 30 days on roughly 500 GB works out near 0.4 Mbps per camera), not against
// manufacturer datasheet maxima.
const RESOLUTION_BASE_MBPS = {
  '720p': 0.25,
  '1080p': 0.4,
  '3mp': 0.6,
  '4mp': 0.8,
  '5mp': 1.0,
  '4k': 1.8,
};

const BASE_FPS = 15;
const CODEC_FACTOR = { h264: 1.8, h265: 1, h265plus: 0.7 };
const QUALITY_FACTOR = { low: 0.7, medium: 1, high: 1.4 };
const DEFAULT_MOTION_PCT = 40;
// Bitrate does not scale 1:1 with frame rate (I-frames and GOP structure stay fixed),
// so FPS is scaled with an exponent below 1. Approximate: confirm on real streams.
const FPS_EXPONENT = 0.75;
const HEADROOM = 1.2;
const DISK_SIZES_TB = [0.5, 1, 2, 3, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22];

// A manual bitrate replaces the estimate entirely.
function bitratePerCamera({ resolution, fps, codec, quality, override }) {
  const manual = Number(override);
  if (isFinite(manual) && manual > 0) return manual;
  const base = RESOLUTION_BASE_MBPS[resolution] ?? RESOLUTION_BASE_MBPS['1080p'];
  const f = Math.min(60, Math.max(1, Number(fps) || BASE_FPS));
  return base * Math.pow(f / BASE_FPS, FPS_EXPONENT) * (CODEC_FACTOR[codec] ?? 1) * (QUALITY_FACTOR[quality] ?? 1);
}

// Decimal units throughout: Mbps × 3,600 s ÷ 8 = MB per hour, ÷ 1,000 = GB,
// matching the way drive capacity is labelled.
// recordedFraction: 1 for continuous, or e.g. 0.4 when motion recording keeps 40% of the time.
function storageGBPerDay(bitrateMbps, hours, cameras, recordedFraction) {
  const factor = typeof recordedFraction === 'number' ? recordedFraction : 1;
  return (bitrateMbps * 3600 * hours / 8 / 1000) * cameras * factor;
}

function gbToTiB(gb) {
  return gb * 1e9 / Math.pow(2, 40);
}

// Usable capacity of n equal disks of sizeTB. Returns 0 when the layout needs more disks.
const RAID_RULES = {
  none: { label: 'No RAID', min: 1, usable: (n, s) => n * s },
  raid1: { label: 'RAID 1', min: 2, usable: (n, s) => (n === 2 ? s : 0) },
  raid5: { label: 'RAID 5', min: 3, usable: (n, s) => (n - 1) * s },
  raid6: { label: 'RAID 6', min: 4, usable: (n, s) => (n - 2) * s },
  raid10: { label: 'RAID 10', min: 4, usable: (n, s) => (n % 2 === 0 ? (n / 2) * s : 0) },
};

function gbToTB(gb) {
  return gb / 1000;
}

function fmt(n, digits = 2) {
  return n.toLocaleString('en-US', { maximumFractionDigits: digits });
}

// Drive sizes are the labelled (decimal) sizes in TB. 0.5 = 500 GB.
// A drive labelled 1 TB is shown as about 931 GiB by Windows and most recorders, and the
// filesystem takes a little more, so only part of the label is really usable.
const DEFAULT_USABLE_PCT = 93;

// Approximate net capacity per labelled size. GiB shown = label bytes / 2^30 (what Windows and
// most recorders display); after format = about 2% less for the filesystem (assumption).
function driveTable(sizes = [0.5, 1, 2, 3, 4, 6, 8, 10, 12, 16, 20], usablePct = DEFAULT_USABLE_PCT) {
  return sizes.map((s) => {
    const shown = (s * 1e12) / Math.pow(2, 30);
    return { label: driveLabel(s), shownGiB: shown, formattedGiB: shown * 0.98, planningGB: s * 1000 * usablePct / 100 };
  });
}

function driveLabel(sizeTB) {
  return sizeTB < 1 ? `${Math.round(sizeTB * 1000)} GB` : `${sizeTB} TB`;
}

// Returns { count, size, label, usableTB, text }. size 'auto' picks the smallest drive size that fits in 8 bays. Usable capacity = labelled capacity x usablePct / 100,
// then RAID rules. Returns null when nothing fits in 24 drives.
function planDisks(neededTB, raid = 'none', size = 'auto', usablePct = DEFAULT_USABLE_PCT) {
  if (!isFinite(neededTB) || neededTB <= 0) return null;
  const rule = RAID_RULES[raid] || RAID_RULES.none;
  const pct = Math.min(100, Math.max(50, Number(usablePct) || DEFAULT_USABLE_PCT)) / 100;
  const sizes = size === 'auto' ? DISK_SIZES_TB : [Number(size)];
  // Auto: the smallest drive size that fits within 8 drives (typical NVR bay count), else
  // the smallest size that fits within 24. A fixed size may use up to 24 drives.
  let best = null;
  for (const maxN of size === 'auto' ? [8, 24] : [24]) {
    for (const s of sizes) {
      for (let n = rule.min; n <= maxN; n++) {
        const usable = rule.usable(n, s * pct);
        if (usable >= neededTB - 1e-9) { best = { count: n, size: s, usableTB: usable }; break; }
      }
      if (best) break;
    }
    if (best) break;
  }
  if (!best) return null;
  best.label = driveLabel(best.size);
  best.text = `${best.count} × ${best.label}` + (raid === 'none' ? '' : ` ${rule.label}`);
  return best;
}

function suggestDisks(neededTB, raid = 'none', size = 'auto', usablePct = DEFAULT_USABLE_PCT) {
  if (!isFinite(neededTB) || neededTB <= 0) return '–';
  const p = planDisks(neededTB, raid, size, usablePct);
  const u = typeof tr === 'function' ? tr('usable') : 'usable';
  if (!p) return typeof tr === 'function' ? tr('toomany', { tb: fmt(neededTB, 1) }) : `More than 24 drives needed (${fmt(neededTB, 1)} TB usable)`;
  return `${p.text} (${fmt(p.usableTB, p.usableTB < 10 ? 2 : 1)} TB ${u})`;
}

// Reverse mode: how many days of recording fit on count drives of sizeTB (labelled).
// Returns { usableTB, days, daysWithReserve } or null when the layout is not valid.
function daysOfRecording(gbPerDay, count, sizeTB, raid = 'none', usablePct = DEFAULT_USABLE_PCT) {
  const rule = RAID_RULES[raid] || RAID_RULES.none;
  const n = Math.floor(Number(count));
  if (!(gbPerDay > 0) || !(n >= rule.min) || !(sizeTB > 0)) return null;
  const usableTB = rule.usable(n, sizeTB * Math.min(100, Math.max(50, usablePct)) / 100);
  if (!(usableTB > 0)) return null;
  const days = (usableTB * 1000) / gbPerDay;
  return { usableTB, days, daysWithReserve: days / HEADROOM };
}

// Brand presets. Vendor values are the defaults their own online calculators fill in
// for 1080P (2 MP), H.265, 25 FPS: 2048 Kbps per channel (Dahua Disk & Bandwidth
// Calculator, Hikvision Storage and Network Calculator). Uniview publishes no
// default bitrate, so that preset needs the user's own figure.
const PRESETS = {
  field: { fps: 15, codec: 'h265', quality: 'medium', resolution: '1080p', override: '',
    note: 'Field-calibrated from real H.265 installs at 15 FPS, Medium quality (about 0.4 Mbps per 2 MP camera). Not a manufacturer figure.' },
  dahua: { fps: 25, codec: 'h265', quality: 'medium', resolution: '1080p', override: 2.048,
    note: 'Dahua calculator default for 1080P, H.265, 25 FPS: 2048 Kbps per channel. A planning default, usually higher than what a tuned recorder writes.' },
  hikvision: { fps: 25, codec: 'h265', quality: 'medium', resolution: '1080p', override: 2.048,
    note: 'Hikvision calculator default for 1080P, H.265, 25 FPS: 2048 Kbps per channel. A planning default, usually higher than what a tuned recorder writes.' },
  uniview: { override: '',
    note: 'Uniview publishes no default bitrate (its calculator is a desktop tool). Enter your bitrate in the override field.' },
  manual: { note: 'Free mode: set every value yourself.' },
};

function updatePresetNote() {
  const name = document.getElementById('preset').value;
  const p = PRESETS[name];
  if (!p) return;
  document.getElementById('presetNote').textContent = typeof tr === 'function' ? tr('preset_' + name) : p.note;
}

function applyPreset(name) {
  const p = PRESETS[name];
  if (!p) return;
  const el = (id) => document.getElementById(id);
  for (const k of ['resolution', 'codec', 'fps', 'quality']) if (k in p) el(k).value = p[k];
  if ('override' in p) el('bitrateOverride').value = p.override;
  updatePresetNote();
}

function readInputs() {
  const el = (id) => document.getElementById(id);
  return {
    cameras: Math.max(1, Number(el('cameras').value) || 1),
    resolution: el('resolution').value,
    codec: el('codec').value,
    fps: el('fps').value,
    quality: el('quality').value,
    mode: el('mode').value,
    hours: Math.min(24, Math.max(1, Number(el('hours').value) || 24)),
    days: Math.max(1, Number(el('days').value) || 30),
    override: el('bitrateOverride').value,
    preset: el('preset').value,
    motionPct: Math.min(100, Math.max(1, Number(el('motionPct').value) || DEFAULT_MOTION_PCT)),
    audioKbps: Math.max(0, Number(el('audioKbps').value) || 0),
    overheadPct: Math.max(0, Number(el('overheadPct').value) || 0),
    raid: el('raid').value,
    calcMode: el('calcMode').value,
    driveCount: Number(el('driveCount').value) || 1,
    driveSize: el('driveSize').value,
    usablePct: Math.min(100, Math.max(50, Number(el('usablePct').value) || DEFAULT_USABLE_PCT)),
  };
}

function calculate() {
  const v = readInputs();
  if (v.preset === 'uniview' && !(Number(v.override) > 0)) {
    for (const id of ['daysOut', 'bitrateCam', 'bandwidthTotal', 'storageDay', 'storageTotal', 'diskSuggestion', 'hddCount']) {
      document.getElementById(id).textContent = '–';
    }
    return;
  }
  const bitrateCam = bitratePerCamera(v) + v.audioKbps / 1000;
  const bandwidthTotal = bitrateCam * v.cameras;
  const fraction = v.mode === 'motion' ? v.motionPct / 100 : 1;
  const gbPerDay = storageGBPerDay(bitrateCam, v.hours, v.cameras, fraction) * (1 + v.overheadPct / 100);
  const totalGB = gbPerDay * v.days;
  const totalTB = gbToTB(totalGB);

  document.getElementById('bitrateCam').textContent = fmt(bitrateCam);
  document.getElementById('bandwidthTotal').textContent =
    bandwidthTotal >= 1000 ? `${fmt(bandwidthTotal / 1000)} Gbps` : fmt(bandwidthTotal);
  document.getElementById('storageDay').textContent = fmt(gbPerDay, 1);
  document.getElementById('storageTotal').textContent =
    totalTB >= 1
      ? `${fmt(totalTB)} TB (${fmt(gbToTiB(totalGB))} TiB)`
      : `${fmt(totalGB, 0)} GB (${fmt(gbToTiB(totalGB) * 1024, 0)} GiB)`;
  document.getElementById('diskSuggestion').textContent = suggestDisks(totalTB * HEADROOM, v.raid, v.driveSize, v.usablePct);
  const plan = planDisks(totalTB * HEADROOM, v.raid, v.driveSize, v.usablePct);
  document.getElementById('hddCount').textContent = plan ? `${plan.count} × ${plan.label}` : '–';
  document.getElementById('hddNote').textContent = plan
    ? tr('hddNote', { drives: drivesPhrase(plan.count), label: plan.label, raid: v.raid === 'none' ? '' : ' (' + RAID_RULES[v.raid].label + ')',
        gib: fmt(plan.size * v.usablePct / 100 * 1000 / 1.0737, 0), need: fmt(totalTB * HEADROOM, 2) })
    : tr('toomany_note');

  const rev = v.calcMode === 'days';
  for (const el of document.querySelectorAll('[data-mode]')) {
    el.hidden = el.dataset.mode !== (rev ? 'days' : 'plan');
  }
  if (rev) {
    const size = v.driveSize === 'auto' ? NaN : Number(v.driveSize);
    const r = isNaN(size) ? null : daysOfRecording(gbPerDay, v.driveCount, size, v.raid, v.usablePct);
    document.getElementById('daysOut').textContent = r ? tr('days_unit', { n: fmt(r.days, 1) }) : '–';
    document.getElementById('daysNote').textContent = isNaN(size)
      ? tr('pickSize')
      : r
        ? tr('daysNote', { count: v.driveCount, label: driveLabel(size), raid: v.raid === 'none' ? '' : ' ' + RAID_RULES[v.raid].label,
            usable: fmt(r.usableTB, 2), gb: fmt(gbPerDay, 1), days: fmt(r.days, 1), reserve: fmt(r.daysWithReserve, 1) })
        : tr('badCount', { raid: RAID_RULES[v.raid].label, min: RAID_RULES[v.raid].min, exact: v.raid === 'raid1' ? tr('exact') : '' });
  }

  const note = document.getElementById('overrideNote');
  if (note) note.hidden = !(Number(v.override) > 0);
}

if (typeof document !== 'undefined') {
  const tb = document.getElementById('driveTable');
  if (tb) {
    tb.innerHTML = driveTable().map((r) =>
      `<tr><td>${r.label}</td><td>${fmt(r.shownGiB, 0)} GiB</td><td>${fmt(r.formattedGiB, 0)} GiB</td><td>${fmt(r.planningGB, 0)} GB</td></tr>`).join('');
  }
  document.querySelectorAll('#inputs input, #inputs select').forEach((el) => {
    el.addEventListener('input', calculate);
    el.addEventListener('change', calculate);
  });
  document.getElementById('preset').addEventListener('change', (e) => {
    applyPreset(e.target.value);
    calculate();
  });
  applyPreset('field');
  calculate();
}

if (typeof module === 'object' && module.exports) {
  module.exports = {
    PRESETS,
    RESOLUTION_BASE_MBPS,
    CODEC_FACTOR,
    QUALITY_FACTOR,
    HEADROOM,
    bitratePerCamera,
    storageGBPerDay,
    gbToTB,
    gbToTiB,
    FPS_EXPONENT,
    suggestDisks,
    planDisks,
    daysOfRecording,
    driveTable,
    DEFAULT_USABLE_PCT,
  };
}
