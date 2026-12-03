import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ARCHIFY_ROOT = path.dirname(fileURLToPath(import.meta.url));
export const ARCHIFY_BIN = path.join(ARCHIFY_ROOT, 'bin', 'archify.mjs');
export const SCHEMAS_DIR = path.join(ARCHIFY_ROOT, 'schemas');
export { preflightPrPack, assessPrMateriality, classifyPrFile } from './pr/preflight.mjs';
export { validatePrPack, buildPrPack, RECEIPT_FILE, MARKDOWN_FILE } from './pr/build.mjs';
export { loadPrPack, verifyPackRevisions, alignDiagramRevisions, PrPackError } from './pr/manifest.mjs';
export { renderPackMarkdown, fillAssets, packPlaceholderAssets, PACK_START, PACK_END } from './pr/markdown.mjs';
export { exportSvgArtifacts, renderDiagramHtml, EXPORT_TYPES, THEME_SELECTIONS, SvgExportError } from './renderers/shared/svg-export.mjs';
export { assertCamoSafeSvg, bakeSvg } from './renderers/shared/svg-bake.mjs';
