/* eslint-disable no-console */
const fs = require('fs');
const path = require('path');

function patchFile(filePath, find, replace) {
  if (!fs.existsSync(filePath)) return { filePath, status: 'missing' };
  const original = fs.readFileSync(filePath, 'utf8');
  if (!original.includes(find)) return { filePath, status: 'already_patched_or_changed' };
  const updated = original.replace(find, replace);
  fs.writeFileSync(filePath, updated, 'utf8');
  return { filePath, status: 'patched' };
}

// Workaround for: TypeError: getDevServer is not a function (it is Object)
// Some React Native versions export getDevServer as a default export; CJS require() returns an object.
const target = path.join(
  __dirname,
  '..',
  'node_modules',
  '@expo',
  'metro-runtime',
  'src',
  'messageSocket.native.ts'
);

const find = "  const getDevServer = require('react-native/Libraries/Core/Devtools/getDevServer');";
const replace = [
  "  const getDevServerModule = require('react-native/Libraries/Core/Devtools/getDevServer');",
  '  const getDevServer = getDevServerModule?.default ?? getDevServerModule;',
].join('\n');

const result = patchFile(target, find, replace);
if (process.env.CI || process.env.EXPO_DEBUG) {
  console.log('[postinstall] expo metro-runtime getDevServer patch:', result.status, result.filePath);
}

