// MINT 문제집 앞표지 2차 견본 (2026-12-13) — 강사: "네온 두 안 모두 마음에 안 든다. 주간지는 네온 느낌 말고
// 좀 더 따뜻하고 친근한 디자인과 글꼴" → 크림색 종이 바탕, 민트·살구·버터 색, 둥근 글꼴과 손글씨.
//   W1 민트 노트   — 플래너 노트 표지: 천 테이프 띠, 점 모눈, 손글씨 다짐, '오늘의 MINT' 체크 카드
//   W2 스티커 판   — 칭찬 스티커 판: 중단원 30칸(통합사회1 14 + 통합사회2 16)에 한 단원 끝낼 때마다 스티커
//   W3 미니와 함께 — 개념서 안쪽 마스코트 '미니'(지도 핀)가 연필을 들고 반겨 주는 표지
// 반마다 색: 수능반 = 민트, 내신반 = 살구. 왼쪽 위(또는 오른쪽 위) 반 이름 스티커.
// 글꼴(눈누 npm, 인쇄 사용 가능 — 글꼴 판매만 금지): 카페24 써라운드(제목), 티머니 둥근바람(W2 제목), 교보손글씨 2019(손글씨), 나눔스퀘어라운드(작은 글씨, OFL)
// 실행: node cover/build-cover.mjs mintwarm → out/cover/MINT-표지견본2.pdf, png/
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { esc } from './sheet.js';
import { BLEED } from './tokens.js';

const ROOT = dirname(fileURLToPath(import.meta.url));
const NM = join(ROOT, '../../textbook/node_modules/@noonnu');
const DECO = join(ROOT, '../../textbook/assets/deco');
const W = 210, H = 297, B = BLEED;
const f = (v) => +(+v).toFixed(2);
const mm = (v) => `${f(v)}mm`;

export const WARM_CSS = [
  ['MintTitle', 'cafe24-ssurround/fonts/cafe24ssurround-normal.woff'],
  ['MintRound', 'tmoney-round-wind-extra-bold/fonts/tmoneyroundwindextrabold-normal.woff'],
  ['MintHand', 'kyobo-hand/fonts/kyobohand-normal.woff'],
  ['MintSans', 'nanum-square-round/fonts/nanumsquareround-normal.woff'],
].map(([n, p]) => `@font-face{font-family:'${n}';src:url('${pathToFileURL(join(NM, p)).href}') format('woff');}`).join('\n');

const PAL = {
  수능반: { key: '#3DAE8F', dark: '#1F5A4C', soft: '#DDF2EA', accent: '#F08A6C', tag: '수능반', kind: '통합사회 수능형 실전 문제집', exam: '수능 대비 · 2022 개정 교육과정', ten: '수능형 10문제' },
  내신반: { key: '#EE8A68', dark: '#7A3E2C', soft: '#FDE7DC', accent: '#3DAE8F', tag: '내신반', kind: '통합사회 내신 실전 문제집', exam: '내신 대비 · 2022 개정 교육과정', ten: '실전 10문제' },
};
const CREAM = '#FBF5EA', INK = '#4A3B32', BUTTER = '#F6D36B';
const SUBJ = '통합사회1 · 통합사회2';
const LINE = '중단원 30개 · 핵심 개념 한 쪽 + 10문제';

// 글자(재단선 상자 기준 mm)
const T = (s, o) => `<div class="abs" style="${o.right != null ? `right:${mm(o.right)};` : `left:${mm(o.x ?? 0)};`}top:${mm(o.y)};${o.w ? `width:${mm(o.w)};` : ''}text-align:${o.align || 'left'};font-family:'${o.font || 'MintSans'}';font-size:${o.size}pt;color:${o.color || INK};letter-spacing:${o.ls || 0}em;line-height:${o.lh || 1.2};white-space:nowrap;${o.rot ? `transform:rotate(${o.rot}deg);transform-origin:left top;` : ''}${o.extra || ''}">${s}</div>`;
const svgFull = (inner, defs = '') => `<svg class="abs" style="left:-${B}mm;top:-${B}mm;width:${W + 2 * B}mm;height:${H + 2 * B}mm" viewBox="${-B} ${-B} ${W + 2 * B} ${H + 2 * B}" xmlns="http://www.w3.org/2000/svg"><defs>${defs}</defs>${inner}</svg>`;
const sheet = (bg, inner) => `<section class="sheet" style="background:${bg}"><div class="t" style="overflow:visible">${inner}</div></section>`;
const shadow = (id) => `<filter id="${id}" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="1.2" stdDeviation="1.4" flood-color="#5a4630" flood-opacity=".18"/></filter>`;
// 반 이름 스티커(둥근 원, 살짝 기울임)
const sticker = (p, cx, cy, r = 16, rot = -9) => `<g transform="rotate(${rot} ${cx} ${cy})"><circle cx="${cx}" cy="${f(cy + 0.9)}" r="${r}" fill="#000" opacity=".12"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="${p.accent}"/><circle cx="${cx}" cy="${cy}" r="${f(r - 1.6)}" fill="none" stroke="#fff" stroke-width=".5" stroke-dasharray="1.4 1.1" opacity=".9"/>
  <text x="${cx}" y="${f(cy + r * 0.2)}" text-anchor="middle" font-family="MintTitle" font-size="${f(r * 0.62)}" fill="#fff">${esc(p.tag)}</text></g>`;
// 민트 잎 낙서(손으로 그린 듯한 선)
const leaf = (x, y, s, rot, col) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M0 0 C6 -9 18 -10 24 -4 C18 4 7 6 0 0 Z" fill="${col}" opacity=".9"/><path d="M0 0 C8 -3 15 -4 22 -4" fill="none" stroke="#fff" stroke-width=".7" stroke-linecap="round" opacity=".85"/><path d="M0 0 L-4 3" stroke="${col}" stroke-width="1" stroke-linecap="round"/></g>`;
// 손글씨 체크 표시
const check = (x, y, s, col) => `<path d="M${x} ${f(y + s * 0.5)} L${f(x + s * 0.38)} ${f(y + s * 0.9)} L${f(x + s)} ${y}" fill="none" stroke="${col}" stroke-width="${f(s * 0.16)}" stroke-linecap="round" stroke-linejoin="round"/>`;
// 연필 낙서
const pencil = (x, y, rot, s = 1) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><rect x="0" y="-2.6" width="34" height="5.2" rx=".8" fill="${BUTTER}" stroke="${INK}" stroke-width=".45"/><rect x="34" y="-2.6" width="5" height="5.2" fill="#E9B8B0" stroke="${INK}" stroke-width=".45"/><path d="M0 -2.6 L-7 0 L0 2.6 Z" fill="#F3E3C7" stroke="${INK}" stroke-width=".45" stroke-linejoin="round"/><path d="M-4.6 -.9 L-7 0 L-4.6 .9 Z" fill="${INK}"/><path d="M4 -2.6 V2.6 M30 -2.6 V2.6" stroke="${INK}" stroke-width=".3" opacity=".5"/></g>`;
const bottom = (p) => T(esc(LINE), { x: 26, y: 280, size: 8.4, color: INK }) + T(esc(p.exam), { right: 16, y: 280, size: 8.4, color: INK });

// ───────── W1 민트 노트 ─────────
function w1(cls) {
  const p = PAL[cls];
  let dots = '';
  for (let x = 26; x < W - 4; x += 6) for (let y = 6; y < H - 4; y += 6) dots += `<circle cx="${x}" cy="${y}" r=".32" fill="#E4D8C2"/>`;
  const band = `<rect x="${-B}" y="${-B}" width="${18 + B}" height="${H + 2 * B}" fill="${p.key}"/><line x1="15" y1="${-B}" x2="15" y2="${H + B}" stroke="#fff" stroke-width=".45" stroke-dasharray="2.4 1.6" opacity=".8"/><line x1="3" y1="${-B}" x2="3" y2="${H + B}" stroke="#fff" stroke-width=".45" stroke-dasharray="2.4 1.6" opacity=".8"/>`;
  // 체크 카드
  const cx = 30, cy = 150, cw = 150, ch = 92;
  const rows = ['핵심 개념 한 쪽', p.ten, '틀린 문제 다시 보기', '개념서 쪽으로 돌아가기'];
  const card = `<g filter="url(#w1sh)"><rect x="${cx}" y="${cy}" width="${cw}" height="${ch}" rx="4" fill="#fff"/></g>
    <rect x="${cx + 8}" y="${cy - 4}" width="26" height="8" fill="${BUTTER}" opacity=".75" transform="rotate(-6 ${cx + 21} ${cy})"/>
    <rect x="${cx + cw - 32}" y="${cy - 4}" width="26" height="8" fill="${p.soft}" opacity=".95" transform="rotate(5 ${cx + cw - 19} ${cy})"/>
    ${rows.map((_, i) => { const y = cy + 26 + i * 15; return `<rect x="${cx + 12}" y="${y - 4.6}" width="7" height="7" rx="1.6" fill="none" stroke="${INK}" stroke-width=".55"/>${i < 2 ? check(cx + 12.6, y - 6.6, 8, p.key) : ''}<line x1="${cx + 24}" y1="${y + 3.6}" x2="${cx + cw - 14}" y2="${y + 3.6}" stroke="#EADFCB" stroke-width=".4"/>`; }).join('')}
    ${pencil(cx + cw - 32, cy + ch - 9, -18, 0.9)}`;
  const svg = svgFull(`<rect x="${-B}" y="${-B}" width="${W + 2 * B}" height="${H + 2 * B}" fill="${CREAM}"/>${dots}${band}${card}
    ${leaf(171, 86, 1.25, -28, p.key)}${leaf(176, 92, 0.9, 20, p.dark)}
    <path d="M30 66 C55 63 80 68 108 64" fill="none" stroke="${p.accent}" stroke-width="1.1" stroke-linecap="round" opacity=".85"/>
    ${sticker(p, 177, 34)}`, shadow('w1sh'));
  const texts = [
    T('승민T 통합사회', { x: 30, y: 17, size: 10, color: INK, font: 'MintTitle', ls: 0.04 }),
    T('하루 한 단원, 차곡차곡', { x: 30, y: 52, size: 22, color: p.dark, font: 'MintHand' }),
    T('MINT', { x: 26, y: 66, size: 118, color: p.dark, font: 'MintTitle', ls: 0.02, lh: 1 }),
    T(esc(p.kind), { x: 30, y: 116, size: 19, color: INK, font: 'MintTitle' }),
    T(esc(SUBJ), { x: 30, y: 128.5, size: 11.5, color: INK, ls: 0.03 }),
    T('오늘의 MINT', { x: cx + 12, y: cy + 7, size: 17, color: p.dark, font: 'MintHand' }),
    ...rows.map((r, i) => T(esc(r), { x: cx + 24, y: cy + 19.4 + i * 15, size: 16, color: INK, font: 'MintHand' })),
    bottom(p),
  ].join('');
  return sheet(CREAM, svg + texts);
}

// ───────── W2 스티커 판 ─────────
function w2(cls) {
  const p = PAL[cls];
  const gx = 31, gy = 150, cell = 25, r = 9.2, cols = 6;
  const faces = ['smile', 'star', 'check', 'smile', 'heart', 'check', 'star', 'smile', 'check'];
  const fills = [p.key, BUTTER, p.accent, p.key, p.accent, BUTTER, p.key, p.accent, BUTTER];
  const face = (k, x, y) => ({
    smile: `<circle cx="${f(x - 2.8)}" cy="${f(y - 1.6)}" r=".95" fill="${INK}"/><circle cx="${f(x + 2.8)}" cy="${f(y - 1.6)}" r=".95" fill="${INK}"/><path d="M${f(x - 3.6)} ${f(y + 1.6)} Q${x} ${f(y + 5)} ${f(x + 3.6)} ${f(y + 1.6)}" fill="none" stroke="${INK}" stroke-width=".8" stroke-linecap="round"/>`,
    star: `<path d="${Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? 2.6 : 5.6; return `${i ? 'L' : 'M'}${f(x + rr * Math.cos(a))} ${f(y + rr * Math.sin(a))}`; }).join(' ')} Z" fill="#fff"/>`,
    check: check(x - 4, y - 3.6, 8, '#fff'),
    heart: `<path d="M${x} ${f(y + 4)} C${f(x - 6)} ${f(y - 0.5)} ${f(x - 4)} ${f(y - 5.5)} ${x} ${f(y - 2.2)} C${f(x + 4)} ${f(y - 5.5)} ${f(x + 6)} ${f(y - 0.5)} ${x} ${f(y + 4)} Z" fill="#fff"/>`,
  }[k]);
  let board = `<g filter="url(#w2sh)"><rect x="${gx - 9}" y="${gy - 15}" width="${cols * cell + 18}" height="${5 * cell + 22}" rx="7" fill="#fff"/></g>`;
  for (let i = 0; i < 30; i++) {
    const x = gx + (i % cols) * cell + cell / 2 - 2, y = gy + Math.floor(i / cols) * cell + cell / 2;
    const t2 = i >= 14, no = String(t2 ? i - 13 : i + 1).padStart(2, '0');
    if (i < faces.length) {
      const rot = ((i * 37) % 17) - 8;
      board += `<g transform="rotate(${rot} ${x} ${y})"><circle cx="${x}" cy="${f(y + 0.7)}" r="${r}" fill="#000" opacity=".1"/><circle cx="${x}" cy="${y}" r="${r}" fill="${fills[i]}"/>${face(faces[i], x, y)}</g>`;
    } else {
      board += `<circle cx="${x}" cy="${y}" r="${r}" fill="${t2 ? p.soft : '#F7F1E6'}" stroke="${t2 ? p.key : '#D9CBB4'}" stroke-width=".45" stroke-dasharray="1.3 1"/>
        <text x="${x}" y="${f(y + 1.7)}" text-anchor="middle" font-family="MintSans" font-size="5" fill="${t2 ? p.dark : '#A8977C'}">${no}</text>`;
    }
  }
  // 과목 표시(스티커 판 위)
  const lab = `<circle cx="${gx}" cy="${gy - 8.4}" r="1.6" fill="#D9CBB4"/><circle cx="${gx + 40}" cy="${gy - 8.4}" r="1.6" fill="${p.key}"/>`;
  const svg = svgFull(`<rect x="${-B}" y="${-B}" width="${W + 2 * B}" height="${H + 2 * B}" fill="${p.soft}"/>
    <circle cx="186" cy="-6" r="46" fill="#fff" opacity=".45"/><circle cx="14" cy="128" r="28" fill="#fff" opacity=".35"/>
    ${board}${lab}
    <text x="105" y="88" text-anchor="middle" font-family="MintRound" font-size="58" fill="#fff" stroke="${p.dark}" stroke-width="3.2" stroke-linejoin="round" paint-order="stroke" letter-spacing="1.5">MINT</text>
    ${leaf(160, 52, 1.1, -32, p.key)}${leaf(47, 92, 0.85, 200, p.accent)}`, shadow('w2sh'));
  const texts = [
    `<div class="abs" style="left:16mm;top:14mm;font-family:'MintTitle';font-size:12pt;color:#fff;background:${p.dark};border-radius:99px;padding:1.6mm 4.4mm 1.3mm">${esc(p.tag)}</div>`,
    T('승민T 통합사회', { right: 16, y: 16, size: 10, color: p.dark, font: 'MintTitle', ls: 0.04 }),
    T(esc(p.kind), { x: 0, w: W, align: 'center', y: 96, size: 20, color: p.dark, font: 'MintTitle' }),
    T(esc(SUBJ), { x: 0, w: W, align: 'center', y: 108.5, size: 11.5, color: INK, ls: 0.03 }),
    T('한 단원 끝낼 때마다 스티커 하나!', { x: 0, w: W, align: 'center', y: 121, size: 19, color: p.dark, font: 'MintHand' }),
    T('통합사회1', { x: gx + 3, y: gy - 10.6, size: 8.4, color: '#8E7D62' }),
    T('통합사회2', { x: gx + 43, y: gy - 10.6, size: 8.4, color: p.dark }),
    bottom(p),
  ].join('');
  return sheet(p.soft, svg + texts);
}

// ───────── W3 미니와 함께 ─────────
function w3(cls) {
  const p = PAL[cls];
  const masc = pathToFileURL(join(DECO, 'mascot-hi.svg')).href;
  const svg = svgFull(`<rect x="${-B}" y="${-B}" width="${W + 2 * B}" height="${H + 2 * B}" fill="${CREAM}"/>
    <circle cx="105" cy="108" r="66" fill="${BUTTER}" opacity=".55"/><circle cx="105" cy="108" r="52" fill="${p.soft}"/>
    <g filter="url(#w3sh)"><image href="${masc}" x="58" y="56" width="94" height="94"/></g>
    ${pencil(132, 132, -52, 1.15)}
    ${leaf(36, 72, 1.5, -20, p.key)}${leaf(44, 82, 1.0, 30, p.dark)}${leaf(170, 150, 1.3, 160, p.key)}
    <g filter="url(#w3sh)"><path d="M118 28 h66 a7 7 0 0 1 7 7 v14 a7 7 0 0 1 -7 7 h-48 l-9 8 l1 -8 h-10 a7 7 0 0 1 -7 -7 v-14 a7 7 0 0 1 7 -7 z" fill="#fff"/></g>
    ${sticker(p, 30, 32, 15, -10)}`, shadow('w3sh'));
  const texts = [
    T('오늘은 몇 번 단원?', { x: 120, y: 36.6, w: 70, align: 'center', size: 17, color: p.dark, font: 'MintHand' }),
    T('MINT', { x: 0, w: W, align: 'center', y: 178, size: 110, color: p.dark, font: 'MintTitle', ls: 0.03, lh: 1 }),
    T(esc(p.kind), { x: 0, w: W, align: 'center', y: 226, size: 20, color: INK, font: 'MintTitle' }),
    T(esc(SUBJ), { x: 0, w: W, align: 'center', y: 238.5, size: 11.5, color: INK, ls: 0.03 }),
    T('승민T 통합사회', { x: 0, w: W, align: 'center', y: 252, size: 10, color: p.dark, font: 'MintTitle', ls: 0.04 }),
    bottom(p),
  ].join('');
  return sheet(CREAM, svg + texts);
}

export const MINT_WARM = { W1: { name: '민트 노트', face: w1 }, W2: { name: '스티커 판', face: w2 }, W3: { name: '미니와 함께', face: w3 } };
