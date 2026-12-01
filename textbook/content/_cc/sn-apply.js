// 수능판(sn): 문항 파일(uNN-q.js)의 '이렇게 나온다' O/X(patterns)를 개념 계획에 끼워 넣는다.
//   patterns = { '01': [[문장, 'O'|'X', 틀린 이유], …], … } — 키는 수능판 개념 번호
//   문항 파일에 그 번호가 없으면 개념 계획(_cc/sn-<책>.js)에 적힌 pattern을 그대로 쓴다.
const two = (n) => String(n).padStart(2, '0');
export function snPatterns(cc, byUnit) {
  const out = { ...cc };
  for (const [no, pats] of Object.entries(byUnit)) {
    if (!pats || !out[no]) continue;
    out[no] = { ...out[no], concepts: out[no].concepts.map((c, i) => (pats[two(i + 1)] ? { ...c, pattern: pats[two(i + 1)] } : c)) };
  }
  return out;
}
