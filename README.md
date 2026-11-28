# cctv-calc

Open-source CCTV storage and network bandwidth calculator. Plain HTML/CSS/JS, no dependencies, runs anywhere.

**Live demo:** https://medoghamry13-coder.github.io/cctv-calc/

## What it does

Given a camera system — number of cameras, resolution, codec (H.264 / H.265 / H.265+), frame rate, quality, recording mode, hours per day and retention period — cctv-calc computes:

- Bitrate per camera (Mbps)
- Total network bandwidth
- Storage per day (GB)
- Total storage for the retention period
- Suggested hard disk configuration with 20% headroom

Results update live as you change any input.

## Formula

```
Storage (GB) = bitrate (Mbps) × 3,600 × hours/day × days × cameras ÷ 8 ÷ 1,024
```

Base bitrates are typical values for medium-quality H.264 at 25 FPS, scaled by resolution, frame rate, codec (H.265 ≈ 50%, H.265+ ≈ 35% of H.264) and quality level. Motion recording is approximated at 40% of continuous storage. Always confirm final sizing against your camera/NVR datasheet.

## Usage

Open `index.html` in any browser, or use the GitHub Pages link above. No build step, no server, no dependencies.

## Contributing

Issues and pull requests are welcome. If you have better typical-bitrate data for a specific camera line, open an issue with the datasheet reference.

## License

[MIT](LICENSE) © 2026 Ahmed Ghamry
