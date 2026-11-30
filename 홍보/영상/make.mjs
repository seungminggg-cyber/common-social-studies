// 영상 만들기 — 원고(content/*.js) → AI 목소리 → 시간표 → 장면(HTML) 프레임 캡처 → mp4
//   사용: node 홍보/영상/make.mjs v01                (이름이 v01로 시작하는 원고)
//         node 홍보/영상/make.mjs v01 --stills       (영상 대신 문장마다 정지 화면 PNG — 빠른 확인용)
//         node 홍보/영상/make.mjs v01 --draft        (작은 화면·낮은 프레임으로 빨리 만들어 보기)
//         node 홍보/영상/make.mjs v01 --voice ko-KR-InJoonNeural   (목소리 바꿔 보기)
//         node 홍보/영상/make.mjs v01 --audio 녹음폴더  (AI 목소리 대신 강사 녹음: 녹음폴더/01.m4a, 02.m4a … 문장 순서대로)
//         node 홍보/영상/make.mjs v01 --audio 녹음.m4a   (한 번에 녹음한 파일 — 문장 사이 1초 쉰 곳에서 자동으로 나눔, 틀리면 5초 쉬고 그 문장부터 다시)
//   결과: 홍보/영상/out/<원고 이름>/  영상.mp4, 썸네일.png, 자막.srt, 설명_복사용.txt
//   준비: (cd textbook && npm install) — 글꼴·아이콘. pip install edge-tts. ffmpeg.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync, rmSync, statSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawn, spawnSync, execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { icon } from '../../textbook/lib/icons.js';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const ROOT = dirname(fileURLToPath(import.meta.url));
const FONT = join(ROOT, '../../textbook/node_modules/pretendard/dist/web/variable/woff2/PretendardVariable.woff2');
if (!existsSync(FONT)) { console.error('글꼴이 없습니다. textbook 폴더에서 npm install 을 먼저 하세요.'); process.exit(1); }

// ── 명령줄 ──
const argv = process.argv.slice(2);
const flag = (k) => argv.includes(k);
const opt = (k) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : undefined; };
const want = argv.filter((a, i) => !a.startsWith('--') && !(i && ['--voice', '--audio', '--workers', '--only'].includes(argv[i - 1])));
const STILLS = flag('--stills'), DRAFT = flag('--draft');
const WORKERS = +(opt('--workers') || 4);

// 원고들이 함께 쓰는 작은 부품
const wmHTML = `<div class="wm"><i></i><span><span class="s">통합사회</span> 승민<span class="t">T</span></span></div>`;
export const H = {
  icon,
  wm: wmHTML,
  top: (no, title) => `<div class="v-top">${wmHTML}<div class="v-ch">${no ? `<b>${no}</b>` : ''}${title || ''}</div></div>`,
};

const files = readdirSync(join(ROOT, 'content')).filter((f) => f.endsWith('.js') && want.some((w) => f.startsWith(w)));
if (!files.length) { console.error('만들 원고가 없습니다. 예: node 홍보/영상/make.mjs v01'); process.exit(1); }

const CACHE = join(ROOT, 'out/.cache');
mkdirSync(CACHE, { recursive: true });
const sh = (cmd, args) => execFileSync(cmd, args, { stdio: ['ignore', 'pipe', 'pipe'] }).toString();
const durOf = (f) => parseFloat(sh('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]));
const fmtT = (t, sep = ',') => { const ms = Math.round(t * 1000); const h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, s = Math.floor(ms / 1000) % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}${sep}${String(ms % 1000).padStart(3, '0')}`; };
const clean = (s) => s.replace(/\|/g, ' ').replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();

// 강사 녹음 준비 → 문장마다 wav 경로 목록
//   폴더: 01.m4a, 02.m4a … (원고.txt 번호 순서)
//   파일 하나: 문장 사이를 1초쯤 쉬며 한 번에 녹음한 것 → 쉰 곳에서 자동으로 나눔
//   둘 다 앞뒤 무음은 잘라 내고, 낮은 웅웅거림(80Hz 아래)은 걸러 낸다.
function prepareRecording(src, n, dir) {
  rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
  const TRIM = 'highpass=f=80,silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.05,areverse,silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.12,areverse';
  const cut = (input, outF, ss, to) => execFileSync('ffmpeg', ['-y', '-v', 'error', ...(ss !== undefined ? ['-ss', String(ss), '-to', String(to)] : []), '-i', input, '-af', TRIM, '-ac', '1', '-ar', '48000', outF]);
  const res = [];
  if (statSync(src).isDirectory()) {
    for (let i = 0; i < n; i++) {
      const no = String(i + 1).padStart(2, '0');
      const hit = readdirSync(src).find((x) => x.startsWith(no + '.'));
      if (!hit) throw new Error(`녹음 파일이 없습니다: ${no}.* — 원고.txt의 ${no}번 문장`);
      const o = join(dir, `${no}.wav`); cut(join(src, hit), o); res.push(o);
    }
    return res;
  }
  // 한 파일: 0.7초 넘게 조용한 곳을 문장 경계로 본다
  const total = durOf(src);
  const err = spawnSyncText('ffmpeg', ['-v', 'info', '-i', src, '-af', 'highpass=f=80,silencedetect=noise=-38dB:d=0.7', '-f', 'null', '-']);
  const starts = [...err.matchAll(/silence_start: ([\d.]+)/g)].map((m) => +m[1]);
  const ends = [...err.matchAll(/silence_end: ([\d.]+)/g)].map((m) => +m[1]);
  // 틀렸을 때: 5초쯤 조용히 있다가 그 문장을 처음부터 다시 → 바로 앞 덩어리(틀린 것)는 버림
  //   '길다'의 기준 = 평소 쉬는 길이(가운데 값)의 1.6배, 적어도 3초. 강사에게는 '틀리면 5초 쉬기'로 안내.
  const gaps = starts.map((s, k) => (ends[k] ?? total) - s).filter((g, k) => starts[k] > 0.05 && (ends[k] ?? total) < total - 0.05).sort((x, y) => x - y);
  const retake = Math.max(3, (gaps[Math.floor(gaps.length / 2)] || 1) * 1.6);
  const segs = [];
  let from = 0, dropped = 0;
  starts.forEach((s, k) => {
    const e = ends[k] ?? total;
    if (s - from > 0.25) {
      if (e - s >= retake && e < total - 0.3) dropped++;
      else segs.push([from, s]);
    }
    from = e;
  });
  if (total - from > 0.25) segs.push([from, total]);
  if (dropped) console.log(`  다시 읽은 곳 ${dropped}군데: 앞의 것을 버리고 다시 읽은 것을 씀`);
  if (segs.length !== n) {
    console.error(`  ✗ 녹음에서 ${segs.length}덩어리를 찾았는데 원고는 ${n}문장입니다.\n    문장 사이를 1초쯤 쉬고, 문장 중간에는 길게 쉬지 않게 다시 녹음하거나, 문장별 파일(01.m4a …)로 주세요.\n    찾은 덩어리 길이(초): ${segs.map(([a, b]) => (b - a).toFixed(1)).join(', ')}`);
    process.exit(1);
  }
  segs.forEach(([a, b], i) => { const o = join(dir, `${String(i + 1).padStart(2, '0')}.wav`); cut(src, o, Math.max(0, a - 0.08), Math.min(total, b + 0.12)); res.push(o); });
  return res;
}
function spawnSyncText(cmd, args) { return spawnSync(cmd, args, { encoding: 'utf8', maxBuffer: 1 << 26 }).stderr || ''; }

const browser = await chromium.launch();
for (const f of files) {
  const name = f.replace(/\.js$/, '');
  const spec = (await import(pathToFileURL(join(ROOT, 'content', f)).href)).default(H);
  const out = join(ROOT, 'out', name);
  mkdirSync(out, { recursive: true });
  const [W, Hh] = spec.size || [1920, 1080];
  const fps = DRAFT ? 12 : (spec.fps || 30);
  const voice = opt('--voice') || spec.voice || 'ko-KR-SunHiNeural';
  const rate = spec.rate || '+5%';
  const t0 = Date.now();

  // 1) 목소리: 문장마다 mp3 + 단어 시각 (같은 문장·목소리는 다시 만들지 않음)
  const lines = spec.scenes.flatMap((sc) => sc.lines);
  const rec = opt('--audio') ? prepareRecording(opt('--audio'), lines.length, join(out, '.rec')) : null;
  const jobs = [];
  lines.forEach((ln, i) => {
    ln.say = clean(ln.say || ln.t);
    if (rec) { ln.mp3 = rec[i]; ln.words = []; return; }
    const h = createHash('sha1').update(`${voice}|${rate}|${ln.say}`).digest('hex').slice(0, 16);
    ln.mp3 = join(CACHE, `${h}.mp3`); ln.json = join(CACHE, `${h}.json`);
    if (!existsSync(ln.mp3) || !existsSync(ln.json)) jobs.push({ text: ln.say, voice, rate, mp3: ln.mp3, json: ln.json });
  });
  if (jobs.length) {
    const jf = join(CACHE, 'jobs.json');
    writeFileSync(jf, JSON.stringify(jobs));
    console.log(`  목소리 ${jobs.length}문장 만드는 중 (${voice})…`);
    execFileSync('python3', ['-I', join(ROOT, 'lib/tts.py'), jf], { stdio: 'inherit' });
  }
  for (const ln of lines) {
    ln.dur = durOf(ln.mp3);
    if (ln.json) {
      ln.words = JSON.parse(readFileSync(ln.json, 'utf8'));
      // edge-tts mp3 끝의 조용한 꼬리를 잘라 문장 사이가 늘어지지 않게
      const last = ln.words[ln.words.length - 1];
      if (last) ln.dur = Math.min(ln.dur, last.t + last.d + 0.18);
    }
    // 강사 녹음에는 단어 시각이 없으므로 글자 수 비율로 어림한다(움직임이 '그 단어'에 맞춰지도록)
    if (!ln.words.length) {
      const ws = ln.say.split(' ').filter(Boolean);
      const len = (w) => w.replace(/[^\p{L}\p{N}]/gu, '').length || 1;
      const totalLen = ws.reduce((a, w) => a + len(w) + 0.6, 0);
      let c = 0;
      ln.words = ws.map((w) => { const t = 0.05 + (ln.dur - 0.15) * (c / totalLen); c += len(w) + 0.6; return { t, d: 0, w: w.replace(/[.,!?]/g, '') }; });
    }
  }

  // 2) 시간표: 장면 시작·끝, 문장 시작, 자막
  const GAP = spec.gap ?? 0.32, PRE = spec.pre ?? 0.45, POST = spec.post ?? 0.55;
  let cur = 0;
  const scenes = spec.scenes.map((sc, si) => {
    const s = { id: sc.id || `s${si + 1}`, start: cur, inDur: si ? 0.5 : 0.01, outDur: 0.45, lines: [] };
    cur += si ? PRE : 0.35;
    sc.lines.forEach((ln, li) => {
      s.lines.push({ start: cur, dur: ln.dur, words: ln.words, t: ln.t, say: ln.say, mp3: ln.mp3 });
      cur += ln.dur + (li < sc.lines.length - 1 ? (ln.gap ?? GAP) : 0);
    });
    cur += sc.hold ?? POST;
    s.end = cur;
    return s;
  });
  scenes[scenes.length - 1].last = true;
  const total = cur + 0.3;
  // 자막: '|' 로 나눈 조각마다 따로 보여 줌. 조각이 바뀌는 시각은 단어 시각으로 맞춘다.
  const subs = [];
  const bare = (s) => s.replace(/[\s.,!?·'"“”‘’()\-~:]/g, '').replace(/\*\*/g, '');
  scenes.forEach((sc) => sc.lines.forEach((ln, li) => {
    const parts = ln.t.split('|').map((p) => p.trim()).filter(Boolean);
    const nextStart = li < sc.lines.length - 1 ? sc.lines[li + 1].start : ln.start + ln.dur + 0.25;
    let acc = 0;
    const totalChars = bare(ln.t).length;
    const starts = parts.map((p) => {
      const at = acc; acc += bare(p).length;
      if (!at) return ln.start;
      // 단어 시각에서 글자 수가 at에 이르는 단어 찾기
      let c = 0;
      for (const w of ln.words) { if (c >= at) return ln.start + w.t - 0.05; c += bare(w.w).length; }
      return ln.start + ln.dur * (at / totalChars);
    });
    parts.forEach((p, k) => {
      const html = p.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
      subs.push({ start: starts[k], end: k < parts.length - 1 ? starts[k + 1] : Math.min(nextStart, ln.start + ln.dur + 0.6), html, text: p.replace(/\*\*/g, '') });
    });
  }));
  const TL = { total, scenes: scenes.map(({ lines, ...s }) => ({ ...s, lines: lines.map(({ start, dur, words }) => ({ start, dur, words })) })), subs };
  console.log(`  ${name}: ${scenes.length}장면 ${lines.length}문장, ${total.toFixed(1)}초`);

  // 3) 페이지
  const u = W / 1920 * (spec.vertical ? 1920 / 1080 : 1);  // 크기 단위(세로 영상은 1080 폭 기준)
  const vars = `:root{--W:${W}px;--H:${Hh}px;--u:${(W >= Hh ? W / 1920 : W / 1080).toFixed(4)}px;--pad:${spec.pad || (W >= Hh ? 110 : 72)}px;--subB:${spec.subBottom || (W >= Hh ? 64 : 520)}px;--subF:${spec.subSize || (W >= Hh ? 46 : 56)}px;}`;
  // 공통 디자인(디자인 채팅 담당): 글꼴 목록 fonts.css + 색·모양 brand.css. 글꼴 파일은 bash 홍보/lib/get-fonts.sh 로 받음
  const fontsCss = existsSync(join(ROOT, '../lib/fonts.css')) ? readFileSync(join(ROOT, '../lib/fonts.css'), 'utf8') : '';
  const brand = (fontsCss + readFileSync(join(ROOT, '../lib/brand.css'), 'utf8')).replaceAll('FONTS/', relative(out, join(ROOT, '../lib/fonts')).split('\\').join('/') + '/');
  const motion = readFileSync(join(ROOT, 'lib/motion.css'), 'utf8');
  const fontUrl = relative(out, FONT).split('\\').join('/');
  const sceneCSS = `@keyframes scene-in { from { opacity: 0; transform: scale(1.015); } to { opacity: 1; transform: none; } }
    @keyframes scene-out { from { opacity: 1; } to { opacity: 0; } }`;
  const progTicks = spec.progress === false ? '' : `<div class="prog"><i></i>${scenes.slice(1).map((s) => `<s style="left:${(s.start / total * 100).toFixed(3)}%"></s>`).join('')}</div>`;
  const body = `<div class="stage">${spec.scenes.map((sc, i) => `<section class="scene ${sc.cls || ''}" data-scene="${i}">${sc.html}</section>`).join('\n')}
    <div class="sub"></div>${progTicks}</div>`;
  const doc = (inner, extraCSS = '', script = '') => `<!doctype html><html lang="ko"><head><meta charset="utf-8"><style>${brand.replaceAll('FONT_URL', fontUrl)}${vars}${motion}${sceneCSS}${spec.css || ''}${extraCSS}</style></head><body>${inner}${script}</body></html>`;
  const runtime = readFileSync(join(ROOT, 'lib/runtime.js'), 'utf8');
  const htmlPath = join(out, 'index.html');
  writeFileSync(htmlPath, doc(body, '', `<script>window.TL=${JSON.stringify(TL)};</script><script>${runtime}</script>`));

  const scale = DRAFT ? 0.5 : 1;
  const openPage = async () => {
    const p = await browser.newPage({ viewport: { width: W, height: Hh }, deviceScaleFactor: scale });
    const errs = [];
    p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(pathToFileURL(htmlPath).href);
    await p.evaluate(() => document.fonts.ready);
    if (errs.length) throw new Error(errs.join('\n'));
    const bad = await p.evaluate(() => [...document.fonts].filter((x) => x.status === 'error').map((x) => x.family));  // 안 쓰는 글꼴은 'unloaded'로 남으므로 오류만 셈
    if (bad.length) throw new Error('글꼴을 못 불러옴: ' + bad.join(', '));
    return p;
  };

  // 썸네일 (원고에 thumb가 있으면)
  if (spec.thumb) {
    const [tw, th] = spec.thumb.size || [1280, 720];
    const tp = join(out, 'thumb.html');
    writeFileSync(tp, doc(spec.thumb.html, `html,body{width:${tw}px;height:${th}px}` + (spec.thumb.css || '')));
    const p = await browser.newPage({ viewport: { width: tw, height: th }, deviceScaleFactor: 1 });
    await p.goto(pathToFileURL(tp).href);
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: join(out, '썸네일.png') });
    await p.close();
  }

  // 자막 파일·설명 글
  writeFileSync(join(out, '자막.srt'), subs.map((s, i) => `${i + 1}\n${fmtT(s.start)} --> ${fmtT(s.end)}\n${s.text}\n`).join('\n'));
  const chapters = spec.scenes.map((sc, i) => sc.chapter ? `${fmtT(scenes[i].start, '.').slice(3, 8)} ${sc.chapter}` : null).filter(Boolean);
  if (chapters[0] && !chapters[0].startsWith('00:00')) chapters[0] = '00:00' + chapters[0].slice(5);
  writeFileSync(join(out, '원고.txt'), spec.scenes.map((sc, i) => `[${fmtT(scenes[i].start, '.').slice(3, 8)}] ${sc.chapter || sc.id || ''}\n` + sc.lines.map((l, k) => `${String(lines.indexOf(l) + 1).padStart(2, '0')}. ${l.say}`).join('\n')).join('\n\n') + '\n');
  if (spec.description) writeFileSync(join(out, '설명_복사용.txt'), spec.description({ chapters: chapters.join('\n') }).trim() + '\n');

  if (STILLS) {
    // 문장마다 말이 끝나갈 즈음의 화면 한 장
    const p = await openPage();
    const sd = join(out, 'stills'); rmSync(sd, { recursive: true, force: true }); mkdirSync(sd);
    let k = 0;
    for (const sc of scenes) for (const ln of sc.lines) {
      k++;
      await p.evaluate((t) => window.__seek(t), ln.start + ln.dur - 0.05);
      await p.screenshot({ path: join(sd, `${String(k).padStart(2, '0')}.png`) });
    }
    await p.close();
    console.log(`  ✓ 정지 화면 ${k}장: ${relative(process.cwd(), sd)}`);
    continue;
  }

  // 4) 소리: 문장 mp3를 시간표 자리에 놓아 한 파일로 (48kHz 모노)
  const SR = 48000;
  const pcm = Buffer.alloc(Math.ceil(total * SR) * 2);
  for (const sc of scenes) for (const ln of sc.lines) {
    const raw = execFileSync('ffmpeg', ['-v', 'error', '-i', ln.mp3, '-t', String(ln.dur + 0.05), '-f', 's16le', '-ac', '1', '-ar', String(SR), '-'], { maxBuffer: 1 << 28 });
    const at = Math.round(ln.start * SR) * 2;
    // 끝 50ms 페이드로 '틱' 소리 막기
    const n = raw.length >> 1, fade = Math.min(n, SR * 0.05);
    for (let i = 0; i < n && at + i * 2 + 1 < pcm.length; i++) {
      let v = raw.readInt16LE(i * 2);
      if (i > n - fade) v = Math.round(v * (n - i) / fade);
      pcm.writeInt16LE(Math.max(-32768, Math.min(32767, pcm.readInt16LE(at + i * 2) + v)), at + i * 2);
    }
  }
  const wav = join(out, '.voice.wav');
  const hdr = Buffer.alloc(44);
  hdr.write('RIFF', 0); hdr.writeUInt32LE(36 + pcm.length, 4); hdr.write('WAVE', 8); hdr.write('fmt ', 12); hdr.writeUInt32LE(16, 16);
  hdr.writeUInt16LE(1, 20); hdr.writeUInt16LE(1, 22); hdr.writeUInt32LE(SR, 24); hdr.writeUInt32LE(SR * 2, 28); hdr.writeUInt16LE(2, 32); hdr.writeUInt16LE(16, 34);
  hdr.write('data', 36); hdr.writeUInt32LE(pcm.length, 40);
  writeFileSync(wav, Buffer.concat([hdr, pcm]));

  // 5) 프레임: 여러 창이 구간을 나눠 캡처 → 구간마다 ffmpeg로 바로 압축 → 이어 붙이기
  const N = Math.ceil(total * fps);
  const segs = [];
  const per = Math.ceil(N / WORKERS);
  let done = 0;
  await Promise.all(Array.from({ length: WORKERS }, async (_, w) => {
    const a = w * per, b = Math.min(N, a + per);
    if (a >= b) return;
    const seg = join(out, `.seg${w}.mp4`); segs[w] = seg;
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'png', '-i', '-',
      '-c:v', 'libx264', '-preset', DRAFT ? 'veryfast' : 'medium', '-crf', DRAFT ? '26' : '19', '-tune', 'animation', '-pix_fmt', 'yuv420p', '-r', String(fps), seg], { stdio: ['pipe', 'inherit', 'inherit'] });
    const closed = new Promise((res, rej) => ff.on('close', (c) => c ? rej(new Error('ffmpeg 오류 ' + c)) : res()));
    const p = await openPage();
    for (let fi = a; fi < b; fi++) {
      await p.evaluate((t) => window.__seek(t), fi / fps);
      const png = await p.screenshot({ type: 'png' });
      if (!ff.stdin.write(png)) await new Promise((r) => ff.stdin.once('drain', r));
      if (++done % 300 === 0) process.stdout.write(`  프레임 ${done}/${N}\n`);
    }
    ff.stdin.end();
    await closed;
    await p.close();
  }));
  const list = join(out, '.segs.txt');
  writeFileSync(list, segs.filter(Boolean).map((s) => `file '${s}'`).join('\n'));
  const mp4 = join(out, DRAFT ? '영상_초안.mp4' : '영상.mp4');
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy',
    '-af', 'loudnorm=I=-15:TP=-1.5:LRA=11', '-c:a', 'aac', '-b:a', '160k', '-ar', '48000', '-shortest', '-movflags', '+faststart', mp4]);
  for (const s of [...segs.filter(Boolean), list, wav]) rmSync(s, { force: true });
  const mb = (readFileSync(mp4).length / 1048576).toFixed(1);
  console.log(`  ✓ ${relative(process.cwd(), mp4)} (${total.toFixed(1)}초, ${mb}MB, ${((Date.now() - t0) / 1000).toFixed(0)}초 걸림)`);
}
await browser.close();
