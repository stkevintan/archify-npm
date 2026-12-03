# @webfuse/archify

Slim, zero-dependency npm distribution of [`tt-a1i/archify`](https://github.com/tt-a1i/archify) (Apache-2.0).

Includes all JSON-IR diagram renderers (10 diagram types), Camo-safe dual-theme SVG baking, animated PR Story compilation, `pr preflight/validate/build`, schemas, and the `archify` CLI. Excludes `modules/code-analysis` (~16 MB) and sample `examples/` to keep install size small.

- **Upstream:** [`tt-a1i/archify`](https://github.com/tt-a1i/archify) `v3.3.4` (`3dccf81688933b5a019b2487c806ccf2c54e840b`)
- **License:** Apache-2.0 (see `LICENSE`, `LICENSE-MIT`, `NOTICE`, `THIRD_PARTY_NOTICES.md`, `assets/JetBrainsMono-OFL.txt`)

## Usage

```js
import { preflightPrPack, buildPrPack, exportSvgArtifacts, SCHEMAS_DIR } from '@webfuse/archify';
```

Or via CLI:

```bash
npx archify pr preflight --base origin/main --head HEAD
npx archify pr build pr-pack.json --out ./out --platform github --no-html
```
