import sharp from "sharp";
import { mkdirSync, writeFileSync } from "node:fs";

mkdirSync("public/icons", { recursive: true });
mkdirSync("public/screenshots", { recursive: true });

const BG_DARK = "#171616";
const BG_MID = "#272424";
const BG_LIGHT = "#322e2e";
const CORAL = "#f95c4b";
const CORAL_SOFT = "#ff7a6b";
const CORAL_LIGHT = "#ff9a8b";
const TEXT = "#f5f1ef";
const MUTE = "#a69b98";
const LINE = "#3a3434";

const mark = (s = 1, ox = 0, oy = 0) => `
  <g transform="translate(${ox} ${oy}) scale(${s})">
    <path d="M146 352 L146 160 L256 272 L366 160 L366 352" fill="none" stroke="url(#g)" stroke-width="40"
      stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="256" cy="392" r="17" fill="${CORAL}"/>
  </g>`;

const defs = `
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${CORAL}"/><stop offset="1" stop-color="${CORAL_LIGHT}"/>
    </linearGradient>
    <radialGradient id="bg" cx="0.3" cy="0.2" r="1">
      <stop offset="0" stop-color="${BG_MID}"/><stop offset="0.6" stop-color="${BG_DARK}"/><stop offset="1" stop-color="${BG_DARK}"/>
    </radialGradient>
  </defs>`;

const iconAny = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${defs}
  <rect width="512" height="512" rx="118" fill="url(#bg)"/>
  <rect x="3" y="3" width="506" height="506" rx="115" fill="none" stroke="${LINE}" stroke-width="3"/>
  ${mark()}</svg>`;

const iconMask = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${defs}
  <rect width="512" height="512" fill="url(#bg)"/>
  ${mark(0.7, 76.8, 70)}</svg>`;

const out = async (svg, file, size) =>
  sharp(Buffer.from(svg)).resize(size, size).png().toFile(`public/icons/${file}`);

await out(iconAny, "icon-192-v2.png", 192);
await out(iconAny, "icon-512-v2.png", 512);
await out(iconMask, "maskable-192-v2.png", 192);
await out(iconMask, "maskable-512-v2.png", 512);
await out(iconMask, "apple-touch-icon-v2.png", 180);
await out(iconAny, "favicon-32-v2.png", 32);
writeFileSync("public/icons/icon-v2.svg", iconAny);

const F = 'font-family="Helvetica, Arial, sans-serif"';
const bar = (x, y, w, pct, col) => `
  <rect x="${x}" y="${y}" width="${w}" height="10" rx="5" fill="${BG_LIGHT}"/>
  <rect x="${x}" y="${y}" width="${(w * pct) / 100}" height="10" rx="5" fill="${col}"/>`;

function screen(W, H, wide) {
  const pad = wide ? 120 : 36;
  const cw = wide ? 520 : W - pad * 2;
  const cx = wide ? W / 2 - cw / 2 : pad;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  ${defs}
  <rect width="${W}" height="${H}" fill="${BG_DARK}"/>
  <circle cx="${W * 0.85}" cy="${H * 0.05}" r="${H * 0.5}" fill="${CORAL}" opacity="0.06"/>
  <circle cx="${W * 0.1}" cy="${H * 0.95}" r="${H * 0.45}" fill="${CORAL_SOFT}" opacity="0.05"/>
  <g transform="translate(${cx} ${wide ? 40 : 60})">
    <rect width="48" height="48" rx="14" fill="url(#bg)" stroke="${LINE}"/>
    <g transform="scale(0.094) translate(0 0)">${mark(1, 0, 0)}</g>
    <text x="64" y="32" ${F} font-size="24" font-weight="700" fill="${TEXT}">MaxStats</text>
    <text x="0" y="110" ${F} font-size="${wide ? 34 : 40}" font-weight="700" fill="${TEXT}">Real Madrid</text>
    <text x="0" y="${wide ? 152 : 158}" ${F} font-size="${wide ? 34 : 40}" font-weight="700" fill="${TEXT}">vs Barcelona</text>
    <text x="0" y="${wide ? 186 : 196}" ${F} font-size="18" fill="${MUTE}">La Liga · Sáb 21:00</text>

    <rect y="${wide ? 215 : 230}" width="${cw}" height="190" rx="24" fill="${BG_MID}" stroke="${LINE}"/>
    <text x="28" y="${wide ? 255 : 270}" ${F} font-size="16" fill="${MUTE}" letter-spacing="2">PROBABILIDADES 1X2</text>
    ${[
      ["Local", 48, CORAL],
      ["Empate", 24, MUTE],
      ["Visitante", 28, CORAL_SOFT],
    ]
      .map(
        ([l, p, c], i) => `
      <text x="28" y="${(wide ? 296 : 311) + i * 42}" ${F} font-size="18" fill="#cbd9f2">${l}</text>
      ${bar(130, (wide ? 286 : 301) + i * 42, cw - 250, p, c)}
      <text x="${cw - 28}" y="${(wide ? 296 : 311) + i * 42}" ${F} font-size="18" font-weight="700" fill="${c}" text-anchor="end">${p}%</text>`,
      )
      .join("")}

    <rect y="${wide ? 430 : 445}" width="${cw}" height="130" rx="24" fill="${BG_MID}" stroke="${LINE}"/>
    <text x="28" y="${wide ? 470 : 485}" ${F} font-size="16" fill="${MUTE}" letter-spacing="2">GOLES ESPERADOS</text>
    <text x="${cw * 0.18}" y="${wide ? 530 : 545}" ${F} font-size="44" font-weight="700" fill="${CORAL}" text-anchor="middle">1.84</text>
    <text x="${cw * 0.5}" y="${wide ? 530 : 545}" ${F} font-size="44" font-weight="700" fill="${TEXT}" text-anchor="middle">3.02</text>
    <text x="${cw * 0.82}" y="${wide ? 530 : 545}" ${F} font-size="44" font-weight="700" fill="${CORAL_SOFT}" text-anchor="middle">1.18</text>
  </g>
  ${
    wide
      ? ""
      : `<rect x="0" y="${H - 120}" width="${W}" height="120" fill="${BG_MID}"/>
  <line x1="0" x2="${W}" y1="${H - 120}" y2="${H - 120}" stroke="${LINE}"/>
  ${["Inicio", "Ligas", "Apuestas", "Perfil"]
    .map(
      (t, i) =>
        `<circle cx="${W * (0.125 + i * 0.25)}" cy="${H - 78}" r="13" fill="none" stroke="${
          i === 1 ? CORAL : MUTE
        }" stroke-width="3"/><text x="${W * (0.125 + i * 0.25)}" y="${H - 36}" ${F} font-size="18" fill="${
          i === 1 ? CORAL : MUTE
        }" text-anchor="middle">${t}</text>`,
    )
    .join("")}`
  }
  </svg>`;
}

await sharp(Buffer.from(screen(540, 960, false)))
  .png()
  .toFile("public/screenshots/narrow-v2.png");
await sharp(Buffer.from(screen(1280, 720, true)))
  .png()
  .toFile("public/screenshots/wide-v2.png");

console.log("assets v2 ok");
