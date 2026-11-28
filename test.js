// Regression tests for cctv-calc. Run with: node test.js
const assert = require('assert');
const { bitratePerCamera, storageGBPerDay, gbToTB, suggestDisks, HEADROOM } = require('./app.js');

// 1. Decimal units: 16 cameras × 4 Mbps × 24 h × 30 days = 20.736 TB,
//    or 24.8832 TB with 20% headroom.
const manual = bitratePerCamera({ resolution: '1080p', fps: 25, codec: 'h264', quality: 'medium', override: 4 });
assert.strictEqual(manual, 4, 'manual bitrate should be used as given');
const perDay = storageGBPerDay(manual, 24, 16, false);
assert.ok(Math.abs(perDay - 691.2) < 1e-9, `GB/day was ${perDay}, expected 691.2`);
const totalTB = gbToTB(perDay * 30);
assert.ok(Math.abs(totalTB - 20.736) < 1e-9, `total was ${totalTB} TB, expected 20.736`);
assert.ok(Math.abs(totalTB * HEADROOM - 24.8832) < 1e-9, `with headroom was ${totalTB * HEADROOM} TB`);
assert.strictEqual(suggestDisks(totalTB * HEADROOM), '7 × 4 TB');

// 2. Field-calibrated default: 4 × 2 MP, H.265, 15 FPS, Medium, continuous
//    should land near 0.4 Mbps per camera and about 500 GB for 30 days.
const defaultBitrate = bitratePerCamera({ resolution: '1080p', fps: 15, codec: 'h265', quality: 'medium', override: '' });
assert.ok(Math.abs(defaultBitrate - 0.4) < 1e-9, `default bitrate was ${defaultBitrate}, expected 0.4`);
const defaultGB = storageGBPerDay(defaultBitrate, 24, 4, false) * 30;
assert.ok(defaultGB > 480 && defaultGB < 560, `default storage was ${defaultGB} GB, expected ~500`);

// 3. Vendor presets: 2048 Kbps = 2.048 Mbps; Uniview has no number.
const { PRESETS } = require('./app.js');
assert.strictEqual(PRESETS.dahua.override, 2.048);
assert.strictEqual(PRESETS.hikvision.override, 2.048);
assert.strictEqual(PRESETS.uniview.override, '');

console.log('ok — 3 regression groups pass');
