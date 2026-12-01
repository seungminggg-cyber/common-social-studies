// 수능판(sn) 단원 파일 처음 만들기: 내신판(제본판)을 출발점으로 복사한다.
//   node tools/sn-setup.mjs <책> [<책> …]   예) node tools/sn-setup.mjs t1-1 t1-2
//   만드는 것: content/sn-<책>.js, content/_sn-<책>/uNN.js(본문), uNN-q.js(문제), content/_cc/sn-<책>.js(개념 계획 사본, exam 태그 뺌)
//   이미 있는 단원 파일은 건드리지 않는다(견본 등).
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const T = fileURLToPath(new URL('../content/', import.meta.url));
const js = (o) => JSON.stringify(o, null, 2);
function stripExamTags(src) { // 개념 계획에서 exam: [ … ] 배열을 지운다(수능판 문항은 문항마다 concept·type)
  let out = '', i = 0;
  for (;;) {
    const m = src.slice(i).search(/\n\s*exam: \[/);
    if (m < 0) { out += src.slice(i); break; }
    const st = i + m; const open = src.indexOf('[', st); let d = 0, e = open;
    for (; e < src.length; e++) { if (src[e] === '[') d++; else if (src[e] === ']' && --d === 0) break; }
    let end = e + 1; if (src[end] === ',') end++;
    out += src.slice(i, st); i = end;
  }
  return out;
}
for (const b of process.argv.slice(2)) {
  const mod = (await import(`${T}${b}.js`)).default;
  const dir = `${T}_sn-${b}/`; mkdirSync(dir, { recursive: true });
  const nos = [];
  for (const u of mod.units) {
    nos.push(u.no);
    if (existsSync(`${dir}u${u.no}.js`)) { console.log(`${b} ${u.no}: 이미 있음 — 건너뜀`); continue; }
    const body = { no: u.no, title: u.title, questions: u.questions, point: u.point, concept: u._raw || u.concept };
    const exam = (u.exam || []).map(({ concept, type, ...q }) => q);
    writeFileSync(`${dir}u${u.no}.js`, `// 수능 MINIMAP ${mod.subject} ${mod.chapter.no}-${u.no} ${u.title} — 본문 (내신 MINIMAP 제본판에서 출발, 수능판으로 줄이고 다시 쓸 것)\nimport q from './u${u.no}-q.js';\n\nexport default {\n  ...${js(body).slice(0, -1).trimEnd()},\n  ...q, // 개념 확인·수능형 문제는 u${u.no}-q.js\n};\n`.replace('{\n  ...{', '{\n'));
    writeFileSync(`${dir}u${u.no}-q.js`, `// 수능 MINIMAP ${mod.subject} ${mod.chapter.no}-${u.no} — 문제(개념 확인 O/X·빈칸, 수능형 문제·예시문항 쌍둥이). 지금은 내신판 사본 — 출제 기준(textbook/수능/출제기준.md)대로 새로 쓸 것\nexport const patterns = {}; // '이렇게 나온다' O/X: { '01': [[문장, 'O'|'X', 틀린 이유], …] } (수능판 개념 번호)\n\nexport default ${js({ check: u.check, exam })};\n`);
    console.log(`${b} ${u.no}: 만듦`);
  }
  const ccSn = `${T}_cc/sn-${b}.js`;
  if (!existsSync(ccSn)) writeFileSync(ccSn, `// 수능 MINIMAP ${mod.subject} ${mod.chapter.no} — 개념 계획(수능판). 처음엔 내신판 사본(exam 태그 뺌)\n` + stripExamTags(readFileSync(`${T}_cc/${b}.js`, 'utf8')));
  else writeFileSync(ccSn, stripExamTags(readFileSync(ccSn, 'utf8')));
  const imports = nos.map((n) => `import u${n} from './_sn-${b}/u${n}.js';\nimport { patterns as p${n} } from './_sn-${b}/u${n}-q.js';`).join('\n');
  writeFileSync(`${T}sn-${b}.js`, `// 수능 MINIMAP ${mod.subject} ${mod.chapter.no}. ${mod.chapter.title} — 수능판 내용 (2028 수능 예시문항 39개 분석으로 줄이고 다시 씀)\n// 설계: textbook/수능/분석/목차안.json, 개념지도-t*.json, 카드/*.json / 기준: textbook/수능/본문기준.md, 출제기준.md\n// 문제는 _sn-${b}/uNN-q.js(patterns = 이렇게 나온다 O/X), 문항 싣는 순서는 _sn-${b}/order.json(node build.mjs sn-${b} h order)\n${imports}\nimport { withCC } from './_cc/apply.js';\nimport { snPatterns } from './_cc/sn-apply.js';\nimport cc from './_cc/sn-${b}.js';\n\nconst book = {\n  edition: 'sn',\n  subject: '${mod.subject}',\n  chapter: { no: '${mod.chapter.no}', title: '${mod.chapter.title}' },\n  units: [${nos.map((n) => `u${n}`).join(', ')}],\n};\n\nexport default withCC(book, snPatterns(cc, { ${nos.map((n) => `'${n}': p${n}`).join(', ')} }));\n`);
  console.log(`${b}: content/sn-${b}.js`);
}
