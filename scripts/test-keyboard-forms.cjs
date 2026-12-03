const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const root = path.resolve(__dirname, '..');
const component = fs.readFileSync(path.join(root, 'apps/merchant/src/components/KeyboardAwareForm.tsx'), 'utf8');
const math = component.slice(component.indexOf('const FIELD_GAP'), component.indexOf('// A bounded scroll viewport'));
const js = ts.transpileModule(math, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
const exportsObject = {};
new Function('exports', js)(exportsObject);
const { keyboardOverlap, focusedFieldOffset } = exportsObject;
assert.equal(keyboardOverlap(800, 500), 300);
assert.equal(keyboardOverlap(500, 500), 0);
assert.equal(keyboardOverlap(490, 500), 0);
assert.equal(keyboardOverlap(800, null), 0);
assert.equal(focusedFieldOffset(0, 50, 500, 620, 674), 194);
assert.equal(focusedFieldOffset(100, 50, 500, 200, 254), 100);
assert.equal(focusedFieldOffset(200, 50, 500, 10, 64), 140);
assert.equal(focusedFieldOffset(5, 50, 500, 10, 64), 0);
assert.equal(focusedFieldOffset(0, 500, 500, 600, 654), 0);
const config = JSON.parse(fs.readFileSync(path.join(root, 'apps/merchant/app.json'), 'utf8'));
assert.equal(config.expo.android.softwareKeyboardLayoutMode, 'resize');
function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const target = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(target) : [target];
  });
}
let forms = 0;
for (const file of walk(path.join(root, 'apps/merchant/app')).filter(file => file.endsWith('.tsx'))) {
  const source = fs.readFileSync(file, 'utf8');
  if (!/<TextInput\b/.test(source)) continue;
  forms++;
  assert.match(source, /KeyboardAwareTextInput as TextInput/, file);
  assert.match(source, /<KeyboardAwareScrollView\b/, file);
}
assert.ok(forms >= 6);
console.log('Keyboard geometry and all ' + forms + ' current input screens passed static checks.');
