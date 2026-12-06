# Antigravity Swarm Theme

Custom animated SVG theme pack for Google Antigravity's `/swarm` skill icon (`native_swarm/logo.svg`).

## Included Themes

### `plasma-cuttlefish` (Default)
An animated bioluminescent cyan-and-orange plasma cuttlefish featuring:
- Undulating side fin skirts (`finRipple`)
- Signature W-shaped cuttlefish pupils
- Six staggered chromatophore wave bands (`chromaWave`) rippling down the mantle
- Flowing plasma tentacles with strobing orange-red tips (`tipFlicker`) over a pulsing plasma base

![Plasma Cuttlefish Preview](./themes/plasma-cuttlefish/logo.svg)

### `plasma-globe-cuttlefish`
A glowing **blue plasma globe** filled with swirling, flashing branching streams and a swarm of bioluminescent cuttlefish sprites playing inside:
- [logo.svg](./themes/plasma-globe-cuttlefish/logo.svg) — Animated `/swarm` skill icon
- [scene.html](./themes/plasma-globe-cuttlefish/scene.html) — Full interactive HTML5 Canvas animation of 7 cuttlefish sprites swimming through swirling blue plasma streams

![Plasma Globe Cuttlefish Preview](./themes/plasma-globe-cuttlefish/logo.svg)

## Installation

### Windows (PowerShell)
```powershell
.\install.ps1
```
To restore the original built-in icon:
```powershell
.\install.ps1 -Restore
```

### macOS / Linux
```bash
chmod +x install.sh
./install.sh
```
To restore the original built-in icon:
```bash
./install.sh --restore
```

## Notes
- The installer automatically backs up your existing `logo.svg` to `logo.svg.bak` in `~/.gemini/antigravity/builtin/skills/native_swarm/` before applying the theme.
- Because `native_swarm` is a built-in Antigravity skill, Antigravity app updates may overwrite `logo.svg`. Just re-run `install.ps1` / `install.sh` after an update to re-apply it.
- To add more themes, place a `logo.svg` inside `themes/<theme-name>/` and pass `-Theme <theme-name>` (Windows) or `--theme <theme-name>` (macOS/Linux).
