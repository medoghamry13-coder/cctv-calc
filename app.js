// cctv-calc — CCTV storage & bandwidth calculator
// Base bitrates: typical medium-quality H.264 at 25 FPS.
const RESOLUTION_BASE_MBPS = {
  '720p': 1.5,
  '1080p': 3,
  '3mp': 4,
  '4mp': 5,
  '5mp': 6,
  '4k': 10,
};

const CODEC_FACTOR = { h264: 1, h265: 0.5, h265plus: 0.35 };
const QUALITY_FACTOR = { low: 0.7, medium: 1, high: 1.4 };
const MOTION_STORAGE_FACTOR = 0.4;
const HEADROOM = 1.2;
const DISK_SIZES_TB = [1, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22];

function num(id) {
  const el = document.getElementById(id);
  return el.tagName === 'SELECT' ? el.value : Number(el.value);
}

function fmt(n, digits = 2) {
  return n.toLocaleString('en-US', { maximumFractionDigits: digits });
}

function suggestDisks(neededTB) {
  if (!isFinite(neededTB) || neededTB <= 0) return '–';
  for (const size of DISK_SIZES_TB) {
    const count = Math.ceil(neededTB / size);
    if (count <= 8) {
      return count === 1 ? `1 × ${size} TB` : `${count} × ${size} TB`;
    }
  }
  return `${fmt(neededTB, 1)} TB (RAID array)`;
}

function calculate() {
  const cameras = Math.max(1, Number(num('cameras')) || 1);
  const base = RESOLUTION_BASE_MBPS[num('resolution')] || 3;
  const fps = Math.min(60, Math.max(1, Number(num('fps')) || 25));
  const codecF = CODEC_FACTOR[num('codec')] ?? 1;
  const qualityF = QUALITY_FACTOR[num('quality')] ?? 1;
  const motion = num('mode') === 'motion';
  const hours = Math.min(24, Math.max(1, Number(num('hours')) || 24));
  const days = Math.max(1, Number(num('days')) || 30);

  const bitrateCam = base * (fps / 25) * codecF * qualityF;
  const bandwidthTotal = bitrateCam * cameras;

  const storageFactor = motion ? MOTION_STORAGE_FACTOR : 1;
  const gbPerDay = (bitrateCam * 3600 * hours / 8 / 1024) * cameras * storageFactor;
  const totalGB = gbPerDay * days;
  const totalTB = totalGB / 1024;

  document.getElementById('bitrateCam').textContent = fmt(bitrateCam);
  document.getElementById('bandwidthTotal').textContent =
    bandwidthTotal >= 1000 ? `${fmt(bandwidthTotal / 1000)} Gbps` : fmt(bandwidthTotal);
  document.getElementById('storageDay').textContent = fmt(gbPerDay, 1);
  document.getElementById('storageTotal').textContent =
    totalTB >= 1 ? `${fmt(totalTB)} TB` : `${fmt(totalGB, 0)} GB`;
  document.getElementById('diskSuggestion').textContent = suggestDisks(totalTB * HEADROOM);
}

document.querySelectorAll('#inputs input, #inputs select').forEach((el) => {
  el.addEventListener('input', calculate);
  el.addEventListener('change', calculate);
});
calculate();
