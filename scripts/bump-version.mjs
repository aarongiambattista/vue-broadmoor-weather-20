#!/usr/bin/env node
// Bumps the app version for Android and (if present) iOS, keeping them in sync.
//
// Usage:
//   node scripts/bump-version.mjs              -> build number +1, version patch +1 (1.0.1 -> 1.0.2)
//   node scripts/bump-version.mjs 1.3.0        -> build number +1, version set to 1.3.0
//   node scripts/bump-version.mjs --code-only  -> build number +1, version unchanged
//
// Android requires versionCode to strictly increase for every update installed
// over a previous one; versionName is the human-facing label. iOS mirrors these
// as CURRENT_PROJECT_VERSION (build number) and MARKETING_VERSION (version), both
// stored in the Xcode project (ios/App/App.xcodeproj/project.pbxproj). Android is
// the source of truth; iOS is updated to match when the ios/ platform exists.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const gradlePath = join(root, 'android', 'app', 'build.gradle');
const pbxprojPath = join(root, 'ios', 'App', 'App.xcodeproj', 'project.pbxproj');

let g;
try {
  g = readFileSync(gradlePath, 'utf8');
} catch {
  console.error(`Could not read ${gradlePath} — has the android platform been added?`);
  process.exit(1);
}

const codeMatch = g.match(/versionCode\s+(\d+)/);
if (!codeMatch) {
  console.error('versionCode not found in build.gradle');
  process.exit(1);
}
const newCode = parseInt(codeMatch[1], 10) + 1;
g = g.replace(/versionCode\s+\d+/, `versionCode ${newCode}`);

const arg = process.argv[2];
const codeOnly = arg === '--code-only';
let newName = null;

if (!codeOnly) {
  if (arg) {
    newName = arg;
  } else {
    const nameMatch = g.match(/versionName\s+"([^"]+)"/);
    const cur = nameMatch ? nameMatch[1] : '1.0.0';
    const parts = cur.split('.').map((n) => parseInt(n, 10) || 0);
    while (parts.length < 3) parts.push(0);
    parts[2] += 1;
    newName = parts.join('.');
  }
  g = g.replace(/versionName\s+"[^"]+"/, `versionName "${newName}"`);
}

writeFileSync(gradlePath, g);
console.log(
  `Android: versionCode ${newCode}` + (newName ? `, versionName "${newName}"` : ' (versionName unchanged)'),
);

// --- iOS (best-effort: only if the platform has been added) ---
// CURRENT_PROJECT_VERSION and MARKETING_VERSION appear once per build config
// (Debug + Release) in project.pbxproj, so replace every occurrence.
if (existsSync(pbxprojPath)) {
  let p = readFileSync(pbxprojPath, 'utf8');
  let iosChanged = false;

  if (/CURRENT_PROJECT_VERSION = [^;]+;/.test(p)) {
    p = p.replace(/CURRENT_PROJECT_VERSION = [^;]+;/g, `CURRENT_PROJECT_VERSION = ${newCode};`);
    iosChanged = true;
  }
  if (newName && /MARKETING_VERSION = [^;]+;/.test(p)) {
    p = p.replace(/MARKETING_VERSION = [^;]+;/g, `MARKETING_VERSION = ${newName};`);
    iosChanged = true;
  }

  if (iosChanged) {
    writeFileSync(pbxprojPath, p);
    console.log(
      `iOS: CURRENT_PROJECT_VERSION ${newCode}` +
        (newName ? `, MARKETING_VERSION ${newName}` : ' (MARKETING_VERSION unchanged)'),
    );
  } else {
    console.log('iOS: no version keys found in project.pbxproj — skipped.');
  }
} else {
  console.log('iOS: ios/ platform not added yet — skipped.');
}
