// 표지용 지형 음영 그림 만들기 (2026-12-13, MINIMAP 표지 '세련되고 점잖은' 견본)
//   AWS Terrain Tiles(terrarium, 개념서 지형도와 같은 자료 — 출처는 책 끝 '사진·자료 출처'에 이미 있음)를 받아
//   웹 메르카토르 격자 그대로 이어 붙이고(textbook/tools/terrain/mosaic.py), relief.py로 두 가지 색 음영을 칠한다.
//   makeRelief(name, { w, s, e, n, z, pal }) → { png, meta, proj } — proj는 같은 격자의 d3 메르카토르(벡터 겹치기용, 단위 px)
import { existsSync, mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { homedir, tmpdir } from 'node:os';
import { createRequire } from 'node:module';
import { d3 } from './mmap-geo.js';

const ROOT = dirname(fileURLToPath(import.meta.url));
const TB = join(ROOT, '../../textbook');
const require = createRequire(join(TB, 'package.json'));
const { feature } = require('topojson-client');
const TILES = process.env.TERRAIN_TILES || join(homedir(), '.cache', 'terrain-tiles');
const OUT = join(ROOT, '../out/cover/relief');
const tileX = (lon, z) => Math.floor(((lon + 180) / 360) * 2 ** z);
const tileY = (lat, z) => { const r = (lat * Math.PI) / 180; return Math.floor(((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * 2 ** z); };

export function makeRelief(name, { w, s, e, n, z, pal }) {
  mkdirSync(OUT, { recursive: true });
  const png = join(OUT, `${name}.png`), metaF = join(OUT, `${name}.json`);
  const key = JSON.stringify({ w, s, e, n, z, pal });
  if (!(existsSync(png) && existsSync(metaF) && JSON.parse(readFileSync(metaF, 'utf8')).key === key)) {
    const list = [];
    for (let tx = tileX(w, z); tx <= tileX(e, z); tx++) for (let ty = tileY(n, z); ty <= tileY(s, z); ty++) {
      if (!existsSync(join(TILES, String(z), String(tx), `${ty}.png`))) list.push(`${z}/${tx}/${ty}`);
    }
    if (list.length) {
      console.log(`  고도 타일 ${list.length}개 내려받는 중 (z=${z})`);
      const lf = join(tmpdir(), `relief-${process.pid}.txt`);
      writeFileSync(lf, list.join('\n') + '\n');
      execFileSync('sh', ['-c', `cat ${lf} | xargs -P 16 -I{} sh -c 'f=${TILES}/{}.png; mkdir -p $(dirname $f); curl -sf --max-time 60 -o $f https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{}.png || rm -f $f'`]);
      rmSync(lf);
    }
    // 육지 마스크용 나라 경계(GeoJSON)
    const topo = JSON.parse(readFileSync(join(TB, 'data/geo/countries-kor-10m.json'), 'utf8'));
    const gj = join(tmpdir(), `relief-land-${process.pid}.json`);
    writeFileSync(gj, JSON.stringify(feature(topo, topo.objects.countries)));
    const work = join(tmpdir(), `relief-${name}`);
    execFileSync('python3', ['-I', join(TB, 'tools/terrain/mosaic.py'), TILES, String(z), String(w), String(s), String(e), String(n), work, gj], { stdio: ['ignore', 'ignore', 'inherit'] });
    execFileSync('python3', ['-I', join(ROOT, 'relief.py'), work, png, JSON.stringify(pal)], { stdio: ['ignore', 'ignore', 'inherit'] });
    const meta = JSON.parse(readFileSync(work + '.json', 'utf8'));
    writeFileSync(metaF, JSON.stringify({ ...meta, key }));
    for (const ext of ['.json', '.f32', '.mask']) rmSync(work + ext, { force: true });
    rmSync(gj, { force: true });
  }
  const meta = JSON.parse(readFileSync(metaF, 'utf8'));
  const N = 256 * 2 ** meta.z;
  const proj = d3.geoMercator().scale(N / (2 * Math.PI)).translate([N / 2 - meta.X0, N / 2 - meta.Y0]);
  return { png, meta, proj };
}
