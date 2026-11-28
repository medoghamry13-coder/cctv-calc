// Regression tests for cctv-calc. Run with: node test.js
const assert = require('assert');
const { bitratePerCamera, storageGBPerDay, gbToTB, suggestDisks, planDisks, daysOfRecording, driveTable, HEADROOM } = require('./app.js');

// 1. Decimal units: 16 cameras × 4 Mbps × 24 h × 30 days = 20.736 TB,
//    or 24.8832 TB with 20% headroom.
const manual = bitratePerCamera({ resolution: '1080p', fps: 25, codec: 'h264', quality: 'medium', override: 4 });
assert.strictEqual(manual, 4, 'manual bitrate should be used as given');
const perDay = storageGBPerDay(manual, 24, 16, false);
assert.ok(Math.abs(perDay - 691.2) < 1e-9, `GB/day was ${perDay}, expected 691.2`);
const totalTB = gbToTB(perDay * 30);
assert.ok(Math.abs(totalTB - 20.736) < 1e-9, `total was ${totalTB} TB, expected 20.736`);
assert.ok(Math.abs(totalTB * HEADROOM - 24.8832) < 1e-9, `with headroom was ${totalTB * HEADROOM} TB`);
assert.strictEqual(suggestDisks(totalTB * HEADROOM, 'none', 'auto', 100), '7 × 4 TB (28 TB usable)');

// 2. Field-calibrated default: 4 × 2 MP, H.265, 15 FPS, Medium, continuous
//    should land near 0.4 Mbps per camera and about 500 GB for 30 days.
const defaultBitrate = bitratePerCamera({ resolution: '1080p', fps: 15, codec: 'h265', quality: 'medium', override: '' });
assert.ok(Math.abs(defaultBitrate - 0.4) < 1e-9, `default bitrate was ${defaultBitrate}, expected 0.4`);
const defaultGB = storageGBPerDay(defaultBitrate, 24, 4, false) * 30;
assert.ok(defaultGB > 480 && defaultGB < 560, `default storage was ${defaultGB} GB, expected ~500`);

// 3. Vendor presets: 2048 Kbps = 2.048 Mbps; Uniview has no number.
const { PRESETS, FPS_EXPONENT, gbToTiB } = require('./app.js');
assert.strictEqual(PRESETS.dahua.override, 2.048);
assert.strictEqual(PRESETS.hikvision.override, 2.048);
assert.strictEqual(PRESETS.uniview.override, '');

// 4. Sub-linear FPS scaling: 30 fps is less than twice the 15 fps bitrate.
const b15 = bitratePerCamera({ resolution: '1080p', fps: 15, codec: 'h265', quality: 'medium', override: '' });
const b30 = bitratePerCamera({ resolution: '1080p', fps: 30, codec: 'h265', quality: 'medium', override: '' });
assert.ok(b30 > b15 && b30 < 2 * b15, `30 fps bitrate ${b30} should be between 1x and 2x of ${b15}`);
assert.ok(Math.abs(b30 / b15 - Math.pow(2, FPS_EXPONENT)) < 1e-9);

// 5. Motion fraction and TiB.
assert.ok(Math.abs(storageGBPerDay(4, 24, 16, 0.4) - 691.2 * 0.4) < 1e-9);
assert.ok(Math.abs(gbToTiB(1000) - 0.9094947017729282) < 1e-9);

// 6. RAID: 24.8832 TB usable needed. RAID 5 of 4 TB disks needs 8 (7 x 4 = 28 usable); RAID 6 needs 8 (6 x 4 = 24 < 24.88, so 8 x 4 = 24 fails -> bigger disks).
assert.strictEqual(suggestDisks(24.8832, 'raid5', 'auto', 100), '8 × 4 TB RAID 5 (28 TB usable)');
assert.strictEqual(suggestDisks(24.8832, 'raid10', 'auto', 100), '8 × 8 TB RAID 10 (32 TB usable)');

// 7. Real usable capacity: 1 TB label at 93% fits 0.93 TB; 1 TB needed takes 2 drives.
assert.strictEqual(planDisks(0.93, 'none', 1, 93).count, 1);
assert.strictEqual(planDisks(0.95, 'none', 1, 93).count, 2);
assert.strictEqual(planDisks(0.6, 'none', 0.5, 93).count, 2);
assert.strictEqual(planDisks(0.4, 'none', 0.5, 93).label, '500 GB');
// Fixed size: the 24.88 TB case with 4 TB drives at 93% needs 7 -> 28*0.93=26.04 ok
assert.strictEqual(planDisks(24.8832, 'none', 4, 93).count, 7);
assert.strictEqual(planDisks(26.5, 'none', 4, 93).count, 8);

// 8. Reverse mode: 4 x 2MP field profile = 17.28 GB/day; 1 x 1 TB at 93% = 930 GB -> 53.8 days.
const rv = daysOfRecording(17.28, 1, 1, 'none', 93);
assert.ok(Math.abs(rv.days - 930 / 17.28) < 1e-9);
assert.ok(Math.abs(rv.daysWithReserve - 930 / 17.28 / HEADROOM) < 1e-9);
assert.strictEqual(daysOfRecording(17.28, 2, 1, 'raid5', 93), null);
assert.ok(Math.abs(daysOfRecording(17.28, 4, 1, 'raid5', 100).usableTB - 3) < 1e-9);

const dt = driveTable();
assert.strictEqual(Math.round(dt.find((r) => r.label === '1 TB').shownGiB), 931);
assert.strictEqual(Math.round(dt.find((r) => r.label === '500 GB').shownGiB), 466);
assert.strictEqual(Math.round(dt.find((r) => r.label === '3 TB').shownGiB), 2794);

console.log('ok — 8 regression groups pass');
