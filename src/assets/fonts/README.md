# NAHRA fonts

The local WOFF2 files are derived from the 5.3.0 Fontsource variable packages for [Fraunces](https://www.npmjs.com/package/@fontsource-variable/fraunces), [Inter](https://www.npmjs.com/package/@fontsource-variable/inter), and [Reem Kufi](https://www.npmjs.com/package/@fontsource-variable/reem-kufi). License texts are served from `public/licenses/`.

Use FontTools 4.61.1 with Brotli 1.2.0 to instantiate and subset the listed files.

| Local face | Source file stem | Axes |
|---|---|---|
| `fraunces-latin` | `fraunces-latin-opsz-normal` | `wght=300:400 opsz=144` |
| `fraunces-latin-italic` | `fraunces-latin-opsz-italic` | `wght=400 opsz=24` |
| `inter-latin` | `inter-latin-wght-normal` | `wght=400:600` |
| `reem-kufi-latin` | `reem-kufi-latin-wght-normal` | `wght=400:600` |
| `reem-kufi-arabic` | `reem-kufi-arabic-wght-normal` | `wght=400:600` |

Run `fonttools varLib.instancer INPUT.woff2 AXES --output instance.woff2` followed by `pyftsubset instance.woff2 --layout-features='*' --flavor=woff2 --unicodes=RANGE --output-file=OUTPUT.woff2`. Use `*` for the Arabic source to keep the complete shaping repertoire. The Latin range is `U+0020-007E,U+00A0-00FF,U+0131,U+0152-0153,U+0300-036F,U+2000-206F,U+20AC,U+2190-2193,U+2212`.

The `*-site.woff2` files are smaller subsets of the local Fraunces and Inter faces. Apply the same `pyftsubset` command to the local WOFF2 with the narrower range declared for the corresponding `*-site.woff2` in `styles.css`. Keep the broader faces available for characters outside that range.
