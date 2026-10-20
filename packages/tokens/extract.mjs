// Figma Variables extraction script
// Fetches all local variables from a Figma file and writes them to
// .figma/tokens.json at the repo root, ready for build.mjs to consume.
//
// Required environment variables:
//   FIGMA_TOKEN    — Personal access token (Figma → Settings → Personal access tokens)
//   FIGMA_FILE_KEY — The key from your Figma file URL:
//                    https://figma.com/design/<FILE_KEY>/...

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const { FIGMA_TOKEN, FIGMA_FILE_KEY } = process.env;

if (!FIGMA_TOKEN) {
  console.error('❌  FIGMA_TOKEN environment variable is not set.');
  process.exit(1);
}

if (!FIGMA_FILE_KEY) {
  console.error('❌  FIGMA_FILE_KEY environment variable is not set.');
  process.exit(1);
}

const API_BASE = 'https://api.figma.com/v1';

async function fetchJSON(url) {
  const res = await fetch(url, {
    headers: { 'X-Figma-Token': FIGMA_TOKEN },
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Figma API error ${res.status}: ${text}`);
  }

  return res.json();
}

async function extractTokens() {
  console.log(`🔍  Fetching variables from Figma file: ${FIGMA_FILE_KEY}`);

  // Fetch local variables (requires "Read variables" scope on your token)
  const data = await fetchJSON(`${API_BASE}/files/${FIGMA_FILE_KEY}/variables/local`);

  const { variables, variableCollections } = data.meta ?? {};

  if (!variables || !variableCollections) {
    throw new Error(
      'No variables found. Make sure your Figma file has Variables defined and your token has "Read variables" permission.',
    );
  }

  // Build a Token Studio-compatible tokens.json structure:
  // { [collectionName]: { [groupName]: { [tokenName]: { value, type, description? } } } }
  const output = {};

  for (const collection of Object.values(variableCollections)) {
    const collectionName = collection.name;
    output[collectionName] = {};

    for (const varId of collection.variableIds) {
      const variable = variables[varId];
      if (!variable) continue;

      // Support dot-separated group names, e.g. "color.primary.500"
      const parts = variable.name.split('/');
      const tokenName = parts.pop();
      const groupPath = parts;

      // Resolve the value from the default mode
      const defaultModeId = collection.defaultModeId;
      const rawValue = variable.valuesByMode[defaultModeId];

      let value = rawValue;

      // Dereference variable aliases
      if (rawValue && typeof rawValue === 'object' && rawValue.type === 'VARIABLE_ALIAS') {
        const refVar = variables[rawValue.id];
        value = refVar ? `{${refVar.name.replace(/\//g, '.')}}` : rawValue;
      }

      // Map Figma resolvedType → Token Studio type
      const typeMap = {
        COLOR: 'color',
        FLOAT: 'number',
        STRING: 'string',
        BOOLEAN: 'boolean',
      };
      const type = typeMap[variable.resolvedType] ?? 'other';

      // Normalise color objects { r, g, b, a } → hex string
      if (type === 'color' && value && typeof value === 'object') {
        const { r, g, b, a = 1 } = value;
        const toHex = (n) =>
          Math.round(n * 255)
            .toString(16)
            .padStart(2, '0');
        value =
          a < 1
            ? `rgba(${Math.round(r * 255)}, ${Math.round(g * 255)}, ${Math.round(b * 255)}, ${a.toFixed(3)})`
            : `#${toHex(r)}${toHex(g)}${toHex(b)}`;
      }

      // Nest into the output object
      let cursor = output[collectionName];
      for (const segment of groupPath) {
        cursor[segment] = cursor[segment] ?? {};
        cursor = cursor[segment];
      }

      cursor[tokenName] = {
        value,
        type,
        ...(variable.description ? { description: variable.description } : {}),
      };
    }
  }

  // Write to .figma/tokens.json at the repo root
  const outDir = path.resolve(__dirname, '../../.figma');
  const outFile = path.join(outDir, 'tokens.json');

  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(outFile, JSON.stringify(output, null, 2));

  const varCount = Object.values(variables).length;
  const collectionCount = Object.values(variableCollections).length;

  console.log(
    `✅  Extracted ${varCount} variable(s) across ${collectionCount} collection(s) → ${path.relative(process.cwd(), outFile)}`,
  );
}

extractTokens().catch((err) => {
  console.error('❌ ', err.message);
  process.exit(1);
});
