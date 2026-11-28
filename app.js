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
const MOTION_STORAGE_FACTOR = 0.4;
const HEADROOM = 1.2;
const DISK_SIZES_TB = [1, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22];

// A manual bitrate replaces the estimate entirely.
function bitratePerCamera({ resolution, fps, codec, quality, override }) {
  const manual = Number(override);
  if (isFinite(manual) && manual > 0) return manual;
  const base = RESOLUTION_BASE_MBPS[resolution] ?? RESOLUTION_BASE_MBPS['1080p'];
  const f = Math.min(60, Math.max(1, Number(fps) || BASE_FPS));
  return base * (f / BASE_FPS) * (CODEC_FACTOR[codec] ?? 1) * (QUALITY_FACTOR[quality] ?? 1);
}

// Decimal units throughout: Mbps × 3,600 s ÷ 8 = MB per hour, ÷ 1,000 = GB,
// matching the way drive capacity is labelled.
function storageGBPerDay(bitrateMbps, hours, cameras, motion) {
  const factor = motion ? MOTION_STORAGE_FACTOR : 1;
  return (bitrateMbps * 3600 * hours / 8 / 1000) * cameras * factor;
}

function gbToTB(gb) {
  return gb / 1000;
}

function fmt(n, digits = 2) {
  return n.toLocaleString('en-US', { maximumFractionDigits: digits });
}

// Raw capacity, before RAID or NVR limits.
function suggestDisks(neededTB) {
  if (!isFinite(neededTB) || neededTB <= 0) return '–';
  for (const size of DISK_SIZES_TB) {
    const count = Math.ceil(neededTB / size);
    if (count <= 8) {
      return count === 1 ? `1 × ${size} TB` : `${count} × ${size} TB`;
    }
  }
  return `${fmt(neededTB, 1)} TB raw (RAID array)`;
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

function applyPreset(name) {
  const p = PRESETS[name];
  if (!p) return;
  const el = (id) => document.getElementById(id);
  for (const k of ['resolution', 'codec', 'fps', 'quality']) if (k in p) el(k).value = p[k];
  if ('override' in p) el('bitrateOverride').value = p.override;
  el('presetNote').textContent = p.note;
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
  };
}

function calculate() {
  const v = readInputs();
  if (v.preset === 'uniview' && !(Number(v.override) > 0)) {
    for (const id of ['bitrateCam', 'bandwidthTotal', 'storageDay', 'storageTotal', 'diskSuggestion']) {
      document.getElementById(id).textContent = '–';
    }
    return;
  }
  const bitrateCam = bitratePerCamera(v);
  const bandwidthTotal = bitrateCam * v.cameras;
  const gbPerDay = storageGBPerDay(bitrateCam, v.hours, v.cameras, v.mode === 'motion');
  const totalGB = gbPerDay * v.days;
  const totalTB = gbToTB(totalGB);

  document.getElementById('bitrateCam').textContent = fmt(bitrateCam);
  document.getElementById('bandwidthTotal').textContent =
    bandwidthTotal >= 1000 ? `${fmt(bandwidthTotal / 1000)} Gbps` : fmt(bandwidthTotal);
  document.getElementById('storageDay').textContent = fmt(gbPerDay, 1);
  document.getElementById('storageTotal').textContent =
    totalTB >= 1 ? `${fmt(totalTB)} TB` : `${fmt(totalGB, 0)} GB`;
  document.getElementById('diskSuggestion').textContent = suggestDisks(totalTB * HEADROOM);

  const note = document.getElementById('overrideNote');
  if (note) note.hidden = !(Number(v.override) > 0);
}

if (typeof document !== 'undefined') {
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
    suggestDisks,
  };
}
