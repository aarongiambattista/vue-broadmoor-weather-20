import sharp from 'sharp';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const out = (name) => join(here, name);

// --- Weather mark drawn in a 0..400 coordinate space (sun behind a cloud) ---
const SUN = '#FFCE3A';
const CLOUD = '#FFFFFF';

function rays(cx, cy, rIn, rOut, n = 8) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + Math.PI / 8;
    const x1 = cx + Math.cos(a) * rIn;
    const y1 = cy + Math.sin(a) * rIn;
    const x2 = cx + Math.cos(a) * rOut;
    const y2 = cy + Math.sin(a) * rOut;
    s += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${SUN}" stroke-width="16" stroke-linecap="round"/>`;
  }
  return s;
}

// art group markup (within 0..400)
const ART = `
  <g>
    <text x="232" y="340" font-family="DM Sans, Segoe UI, Arial, sans-serif" font-size="350" font-weight="700" fill="#FFFFFF" fill-opacity="0.62" text-anchor="middle">G</text>
    ${rays(150, 150, 86, 122)}
    <circle cx="150" cy="150" r="70" fill="${SUN}"/>
    <g>
      <rect x="118" y="238" width="214" height="74" rx="37" fill="${CLOUD}"/>
      <circle cx="205" cy="232" r="70" fill="${CLOUD}"/>
      <circle cx="143" cy="262" r="52" fill="${CLOUD}"/>
      <circle cx="280" cy="256" r="60" fill="${CLOUD}"/>
    </g>
  </g>`;

function sky(id, top, bottom) {
  return `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${top}"/>
    <stop offset="1" stop-color="${bottom}"/>
  </linearGradient>`;
}

// place the 400-space ART into a target canvas, scaled + centered
function placeArt(size, artSpan, offsetY = 0) {
  const s = artSpan / 400;
  const tx = (size - artSpan) / 2;
  const ty = (size - artSpan) / 2 + offsetY;
  return `<g transform="translate(${tx},${ty}) scale(${s})">${ART}</g>`;
}

function svgDoc(size, inner) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${inner}</svg>`;
}

async function render(svg, file) {
  await sharp(Buffer.from(svg)).png().toFile(out(file));
  console.log('wrote', file);
}

const SKY_TOP = '#5AB9FF';
const SKY_BOTTOM = '#2E7DF6';
const DARK_TOP = '#1B2A4A';
const DARK_BOTTOM = '#0C1730';

// icon background (gradient only)
await render(
  svgDoc(1024, `<defs>${sky('g', SKY_TOP, SKY_BOTTOM)}</defs><rect width="1024" height="1024" fill="url(#g)"/>`),
  'icon-background.png',
);

// icon foreground (transparent, art within adaptive safe zone ~60%)
await render(svgDoc(1024, placeArt(1024, 600)), 'icon-foreground.png');

// legacy / round icon (gradient + art)
await render(
  svgDoc(1024, `<defs>${sky('g', SKY_TOP, SKY_BOTTOM)}</defs><rect width="1024" height="1024" fill="url(#g)"/>${placeArt(1024, 720)}`),
  'icon-only.png',
);

// splash (light) with title
function splash(file, top, bottom) {
  const title = `<text x="1366" y="2060" font-family="DM Sans, Segoe UI, Helvetica, Arial, sans-serif" font-size="150" font-weight="700" fill="#FFFFFF" text-anchor="middle">Broadmoor Weather</text>`;
  return render(
    svgDoc(2732, `<defs>${sky('g', top, bottom)}</defs><rect width="2732" height="2732" fill="url(#g)"/>${placeArt(2732, 920, -240)}${title}`),
    file,
  );
}
await splash('splash.png', SKY_TOP, SKY_BOTTOM);
await splash('splash-dark.png', DARK_TOP, DARK_BOTTOM);

console.log('done');
