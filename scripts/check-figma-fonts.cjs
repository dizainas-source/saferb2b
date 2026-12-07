// Compare a fresh Figma Font collection export with the committed baseline.
const fs = require('node:fs');
const path = require('node:path');
const baselinePath = path.join(__dirname, '../assets/scss/design-system/figma-fonts.snapshot.json');
const currentPath = process.argv[2];
if (!currentPath) {
  console.error('Usage: npm run check:figma-fonts -- <fresh-figma-fonts.json>');
  process.exit(2);
}
const baseline = JSON.parse(fs.readFileSync(baselinePath, 'utf8'));
const current = JSON.parse(fs.readFileSync(currentPath, 'utf8'));
if (baseline.collection !== 'Font' || current.collection !== 'Font' || !Array.isArray(current.variables) || !Array.isArray(current.modes)) {
  throw new Error('Expected the Figma Font collection, modes and variables.');
}
function normalized(data) {
  const modes = new Map(data.modes.map(mode => [mode.modeId, mode.name]));
  return new Map(data.variables.map(item => [item.name, Object.fromEntries(Object.entries(item.values).map(([id, value]) => [modes.get(id) || id, value]).sort(([a], [b]) => a.localeCompare(b)))]));
}
const before = normalized(baseline);
const after = normalized(current);
let changes = 0;
for (const name of [...new Set([...before.keys(), ...after.keys()])].sort()) {
  const oldValue = before.get(name);
  const newValue = after.get(name);
  if (JSON.stringify(oldValue) !== JSON.stringify(newValue)) {
    console.log(`${name}: ${JSON.stringify(oldValue ?? null)} -> ${JSON.stringify(newValue ?? null)}`);
    changes++;
  }
}
if (changes) {
  console.error(`${changes} font token(s) changed; update the SCSS and snapshot after validation.`);
  process.exitCode = 1;
} else console.log(`No changes in ${after.size} Figma font tokens.`);
