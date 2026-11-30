// 강사가 찍은 영상에서 한 구간을 잘라 쇼츠(세로) 또는 가로 클립으로 만들기
//   사용: node 홍보/영상/clip.mjs c01 --src <원본 영상 폴더> --tr <받아 적은 글 폴더>
//         (받아 적기: python3 -I 홍보/영상/lib/transcribe.py <영상> <글 폴더>)
//   결과: 홍보/영상/out/<클립 이름>/클립.mp4, 자막.srt, 설명_복사용.txt, 미리보기.png
//   원본 영상·받아 적은 글은 저장소에 올리지 않는다(학원 이름·개인정보가 섞일 수 있음). 클립 원고(content/c*.js)만 올린다.
//
// 클립 원고(content/cNN-*.js)가 정하는 것
//   source: 원본 파일 이름, in/out: 자를 구간(초), cuts: [[a,b], …] 구간 안에서 빼낼 곳(말 더듬·군말)
//   html: 화면 위 칸(제목 등, 1080×1920 투명 바탕), layers: [{ html, at: 말하는 단어 'w:61' 또는 초, fade }]
//   fixes: 받아 적기 잘못을 고치는 표 { '앤수': 'N수' }, endCard: { html, dur } 끝 화면
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync, rmSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { icon } from '../../textbook/lib/icons.js';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const ROOT = dirname(fileURLToPath(import.meta.url));
const FONT = join(ROOT, '../../textbook/node_modules/pretendard/dist/web/variable/woff2/PretendardVariable.woff2');
const argv = process.argv.slice(2);
const opt = (k) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : undefined; };
const SRC = opt('--src'), TR = opt('--tr');
const want = argv.filter((a, i) => !a.startsWith('--') && !(i && ['--src', '--tr'].includes(argv[i - 1])));
if (!SRC || !TR || !want.length) { console.error('사용: node 홍보/영상/clip.mjs c01 --src <원본 폴더> --tr <받아 적은 글 폴더>'); process.exit(1); }

const fmt = (t, sep = ',') => { const ms = Math.max(0, Math.round(t * 1000)); return `${String(Math.floor(ms / 3600000)).padStart(2, '0')}:${String(Math.floor(ms / 60000) % 60).padStart(2, '0')}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}${sep}${String(ms % 1000).padStart(3, '0')}`; };
const wmHTML = `<div class="wm"><i></i><span><span class="s">통합사회</span> 승민<span class="t">T</span></span></div>`;
const H = { icon, wm: wmHTML };

const files = readdirSync(join(ROOT, 'content')).filter((f) => f.endsWith('.js') && want.some((w) => f.startsWith(w)));
const browser = await chromium.launch();
for (const f of files) {
  const name = f.replace(/\.js$/, '');
  const spec = (await import(pathToFileURL(join(ROOT, 'content', f)).href)).default(H);
  const out = join(ROOT, 'out', name);
  rmSync(out, { recursive: true, force: true }); mkdirSync(join(out, '.l'), { recursive: true });
  const [W, Hh] = spec.size || [1080, 1920];
  const src = join(SRC, spec.source);
  const tr = JSON.parse(readFileSync(join(TR, spec.source.replace(/\.\w+$/, '') + '.json'), 'utf8'));

  // 1) 시간 다시 매기기: 구간 안에서 cuts를 빼면 클립 안 시각이 어떻게 되는지
  const keep = [];
  let a = spec.in;
  for (const [c0, c1] of [...(spec.cuts || [])].sort((x, y) => x[0] - y[0])) { if (c0 > a) keep.push([a, c0]); a = Math.max(a, c1); }
  if (spec.out > a) keep.push([a, spec.out]);
  const toClip = (t) => { let acc = 0; for (const [k0, k1] of keep) { if (t < k0) return acc; if (t <= k1) return acc + (t - k0); acc += k1 - k0; } return acc; };
  const inKeep = (t) => keep.some(([k0, k1]) => t >= k0 && t < k1);
  const clipLen = keep.reduce((s, [k0, k1]) => s + k1 - k0, 0);
  const endDur = spec.endCard ? spec.endCard.dur || 2.5 : 0;
  const total = clipLen + endDur;

  // 2) 자막: 받아 적은 단어를 한 줄 14~18자 정도로 묶는다(말이 끊기는 곳에서 줄을 바꿈)
  const fixes = Object.entries(spec.fixes || {});
  const words = tr.segments.flatMap((s) => s.words).filter((w) => w.t >= spec.in - 0.05 && w.t < spec.out && inKeep(w.t));
  let subs = [];
  let cur = null;
  const MAX = spec.subMax || 16;
  // spec.lines(자막 줄을 직접 쓴 것)가 있으면, 글자 수를 세며 받아 적은 단어에 맞춰 시각만 가져온다
  if (spec.lines) {
    const bare = (s) => s.replace(/[^\p{L}\p{N}]/gu, '');
    let wi = 0;
    subs = spec.lines.map((text) => {
      const need = bare(text).length;
      let got = 0; const first = words[wi];
      let last = first;
      while (wi < words.length && got < need - 1) { got += bare(words[wi].w).length; last = words[wi]; wi++; }
      if (!first) throw new Error(`${name}: 자막 줄이 말보다 많음 — '${text}'`);
      return { start: toClip(first.t), end: toClip(last.e), text, fixed: true };
    });
  }
  (spec.lines ? [] : words).forEach((w) => {
    const gap = cur ? w.t - cur.lastEnd : 0;
    const len = cur ? cur.text.replace(/\s/g, '').length : 0;
    if (!cur || len + w.w.length > MAX || gap > 0.6 || /[.?!]$/.test(cur.text)) {
      if (cur) subs.push(cur);
      cur = { start: toClip(w.t), text: w.w, lastEnd: w.e };
    } else { cur.text += ' ' + w.w; cur.lastEnd = w.e; }
    cur.end = toClip(w.e);
  });
  if (cur) subs.push(cur);
  subs.forEach((s, i) => {
    for (const [k, v] of fixes) s.text = s.text.split(k).join(v);
    s.text = s.text.replace(/[.,]$/, '');
    s.end = Math.min(i < subs.length - 1 ? subs[i + 1].start : clipLen, Math.max(s.end + 0.25, s.start + 0.8));
  });
  for (const [k, v] of Object.entries(spec.subText || {})) if (subs[+k]) subs[+k].text = v;  // 한 줄을 통째로 고칠 때

  // '언제': w:단어 → 그 단어를 말하는 클립 안 시각, 숫자 → 클립 안 초
  const when = (at) => {
    if (typeof at === 'number') return at;
    const m = String(at).match(/^w:(.+?)([+-][\d.]+)?$/);
    const ww = words.find((x) => x.w.includes(m[1]));
    if (!ww) throw new Error(`${name}: 단어 '${m[1]}'를 찾지 못함`);
    return toClip(ww.t) + (m[2] ? parseFloat(m[2]) : 0);
  };

  // 3) 그림 칸들을 투명 PNG로 (위 칸, 그때그때 나오는 그림, 자막 줄, 끝 화면)
  const fontsCss = existsSync(join(ROOT, '../lib/fonts.css')) ? readFileSync(join(ROOT, '../lib/fonts.css'), 'utf8') : '';
  const brand = (fontsCss + readFileSync(join(ROOT, '../lib/brand.css'), 'utf8')).replaceAll('FONT_URL', pathToFileURL(FONT).href)
    .replaceAll('FONTS/', pathToFileURL(join(ROOT, '../lib/fonts')).href + '/');
  const base = `html,body{background:transparent!important;margin:0;width:${W}px;height:${Hh}px;overflow:hidden}
    .cv{position:absolute;inset:0;width:${W}px;height:${Hh}px}
    .sub{position:absolute;left:50%;transform:translateX(-50%);top:${spec.subTop ?? 1300}px;width:max-content;max-width:${W - 120}px;
      padding:16px 30px 18px;background:rgba(10,14,32,.86);color:#fff;font-size:${spec.subSize || 58}px;font-weight:750;letter-spacing:-0.03em;line-height:1.3;text-align:center;border-radius:10px}`;
  const page = await browser.newPage({ viewport: { width: W, height: Hh }, deviceScaleFactor: 1 });
  const shot = async (html, file) => {
    await page.setContent(`<!doctype html><html lang="ko"><head><meta charset="utf-8"><style>${brand}${base}${spec.css || ''}</style></head><body><div class="cv">${html}</div></body></html>`);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: file, omitBackground: true });
  };
  const layers = [];  // [png, 시작, 끝, 서서히]
  await shot(spec.bg || '', join(out, '.l/bg.png'));
  await shot(spec.html || '', join(out, '.l/top.png')); layers.push([join(out, '.l/top.png'), 0, clipLen, 0]);
  for (const [i, l] of (spec.layers || []).entries()) { const p = join(out, `.l/l${i}.png`); await shot(l.html, p); layers.push([p, when(l.at), l.until !== undefined ? when(l.until) : clipLen, l.fade ?? 0.3]); }
  for (const [i, s] of subs.entries()) { const p = join(out, `.l/s${i}.png`); await shot(`<div class="sub">${s.text.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</div>`, p); layers.push([p, s.start, s.end, 0]); }
  if (spec.endCard) { const p = join(out, '.l/end.png'); await shot(spec.endCard.html, p); layers.push([p, clipLen, total, 0.35]); }
  await page.close();

  // 4) ffmpeg로 합치기: 바탕 → 원본(위아래 검은 띠 자르고 폭에 맞춤) → 그림 칸들
  const crop = spec.crop || 'crop=1920:912:0:84';
  const vY = spec.videoTop ?? 700;
  const seg = keep.map(([k0, k1], i) => `[0:v]trim=${k0}:${k1},setpts=PTS-STARTPTS[v${i}];[0:a]atrim=${k0}:${k1},asetpts=PTS-STARTPTS[a${i}]`).join(';');
  const cat = `${keep.map((_, i) => `[v${i}][a${i}]`).join('')}concat=n=${keep.length}:v=1:a=1[vc][ac]`;
  const inputs = ['-i', src, '-loop', '1', '-t', String(total), '-i', join(out, '.l/bg.png')];
  layers.forEach(([p]) => inputs.push('-loop', '1', '-t', String(total), '-i', p));
  let g = `${seg};${cat};[vc]${crop},scale=${W}:-2,setsar=1,tpad=stop_mode=clone:stop_duration=${endDur}[vs];[1:v]format=rgba[bg0];[bg0][vs]overlay=0:${vY}:shortest=0[c0]`;
  layers.forEach(([, t0, t1, fade], i) => {
    const li = i + 2;
    g += `;[${li}:v]format=rgba${fade ? `,fade=in:st=${t0.toFixed(3)}:d=${fade}:alpha=1` : ''}[p${i}];[c${i}][p${i}]overlay=0:0:enable='between(t,${t0.toFixed(3)},${t1.toFixed(3)})'[c${i + 1}]`;
  });
  g += `;[ac]apad=pad_dur=${endDur},afade=t=in:d=0.08,afade=t=out:st=${(clipLen - 0.25).toFixed(3)}:d=0.25,loudnorm=I=-14:TP=-1.5:LRA=11[aout]`;
  const mp4 = join(out, '클립.mp4');
  execFileSync('ffmpeg', ['-y', '-v', 'error', ...inputs, '-filter_complex', g, '-map', `[c${layers.length}]`, '-map', '[aout]', '-t', String(total),
    '-r', '30', '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-ar', '48000', '-movflags', '+faststart', mp4], { stdio: 'inherit' });
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-ss', String(Math.min(clipLen - 0.5, (spec.previewAt ?? clipLen * 0.6))), '-i', mp4, '-frames:v', '1', join(out, '미리보기.png')]);
  writeFileSync(join(out, '자막.srt'), subs.map((s, i) => `${i + 1}\n${fmt(s.start)} --> ${fmt(s.end)}\n${s.text}\n`).join('\n'));
  if (spec.description) writeFileSync(join(out, '설명_복사용.txt'), spec.description.trim() + '\n');
  rmSync(join(out, '.l'), { recursive: true, force: true });
  console.log(`✓ ${relative(process.cwd(), mp4)} (${total.toFixed(1)}초, 자막 ${subs.length}줄)`);
}
await browser.close();
