# cctv-calc

Open-source CCTV storage and network bandwidth calculator. Plain HTML/CSS/JS, no dependencies, runs anywhere.

**Live demo:** https://medoghamry13-coder.github.io/cctv-calc/

## What it does

Given a camera system — number of cameras, resolution, codec (H.264 / H.265 / H.265+), frame rate, quality, recording mode, hours per day and retention period — cctv-calc computes:

- Bitrate per camera (Mbps)
- Total network bandwidth
- Storage per day (GB)
- Total storage for the retention period
- Suggested hard disk configuration with 20% headroom, for no RAID, RAID 1, 5, 6 or 10 (usable capacity after parity or mirroring)

Optional inputs: motion percentage, audio kbps per camera, NVR/filesystem overhead percentage. Totals show decimal TB and binary TiB. Results update live as you change any input. If you know the bitrate the cameras are actually configured at, enter it in **Bitrate override** and it replaces the estimate.

## Formula

```
Storage (GB) = bitrate (Mbps) × 3,600 × hours/day × days × cameras ÷ 8 ÷ 1,000
```

Units are decimal throughout: 1 GB = 1,000 MB, 1 TB = 1,000 GB, which is how drive capacity is labelled. (Earlier versions divided by 1,024 twice while labelling the result in TB, which understated the requirement by about 4.6% and could suggest disks smaller than the target.)

## Bitrates

Base bitrates are field-calibrated, not datasheet maxima: they come from real H.265 installs running 15 FPS at Medium quality, where a 2 MP camera records at roughly 0.4 Mbps — the rate that puts 4 × 2 MP cameras at about 500 GB for 30 days of continuous recording.

From that baseline the calculator scales by resolution, frame rate, codec (H.264 ≈ 1.8× H.265, H.265+ ≈ 0.7×) and quality level. Frame rate is scaled with an exponent of 0.75 rather than linearly, because bitrate does not grow 1:1 with FPS (approximate; confirm on real streams). Motion recording counts the percentage of time you set (default 40%). Real bitrates vary by scene, vendor and encoder settings, so confirm final sizing against your camera/NVR datasheet, or type the configured bitrate into the override field.

## Profiles

Pick the brand you are installing:

- **Field-calibrated** (default): about 0.4 Mbps per 2 MP camera, H.265, 15 FPS, Medium, from real installs. Not a manufacturer figure.
- **Dahua default**: 2048 Kbps per channel for 1080P, H.265, 25 FPS, the default in the [Dahua Disk & Bandwidth Calculator](https://dhtools.dahuasecurity.com/DiskBandwidthCalculator/).
- **Hikvision default**: 2048 Kbps per channel for 1080P, H.265, 25 FPS, the default in the [Hikvision Storage and Network Calculator](https://tools.hikvision.com/calculatorTool/index.html#/?lan=en&toolId=TS20200928113A13) (Hikvision has retired it in favour of HiTools Designer, but it is still online).
- **Uniview**: Uniview publishes no default bitrate, so this profile has no number and asks for your bitrate.
- **Manual**: set everything yourself.

Vendor figures are planning defaults. Tuned recorders often write well below them.

## Worked example

16 cameras at 4 Mbps, 24 h/day, 30 days:

```
4 × 3,600 × 24 × 30 × 16 ÷ 8 ÷ 1,000 = 20,736 GB = 20.736 TB
with 20% headroom: 24.8832 TB → 7 × 4 TB disks
```

## Usage

Open `index.html` in any browser, or use the GitHub Pages link above. No build step, no server, no dependencies.

## Tests

```
node test.js
```

`test.js` checks the decimal-unit regression above and the field-calibrated default (4 × 2 MP, H.265, 15 FPS, Medium → about 500 GB for 30 days).

## Contributing

Issues and pull requests are welcome. If you have better typical-bitrate data for a specific camera line, open an issue with the datasheet reference.

## License

[MIT](LICENSE) © 2026 Ahmed Ghamry

## Modes and app

- Mode toggle: "How many hard drives do I need?" (give retention days) or "How many days will my drives record?" (give drive size, count and RAID). Both use the same settings and the same usable-capacity logic.
- Install as an app (PWA): open the page in Chrome or Safari and choose "Install app" / "Add to Home Screen". It works offline after the first load.
- Author: Ahmed Ghamry.
