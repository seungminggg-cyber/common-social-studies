// 사진 자료 (위키미디어 공용에서 라이선스를 확인하고 내려받은 사진)
// assets/photos/<id>.jpg + assets/photos/credits.json { id: { caption, title, author, license, licenseUrl, page } }
// 사진마다 저작자·라이선스를 그림 아래와 책 끝 '사진 출처' 쪽에 적는다 (CC BY·CC BY-SA 조건)
import { readFileSync, existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const DIR = new URL('../assets/photos/', import.meta.url).pathname;
let CREDITS = null;
export function credits() {
  if (!CREDITS) CREDITS = existsSync(DIR + 'credits.json') ? JSON.parse(readFileSync(DIR + 'credits.json', 'utf8')) : {};
  return CREDITS;
}
// 지도·통계·아이콘 자료 출처 (assets/credits-data.json)
let DATA = null;
export function creditsData() {
  return (DATA ||= JSON.parse(readFileSync(new URL('../assets/credits-data.json', import.meta.url), 'utf8')));
}
export function hasPhoto(id) {
  return !!id && existsSync(`${DIR}${id}.jpg`) && !!credits()[id];
}
export const photoUrl = (id) => pathToFileURL(`${DIR}${id}.jpg`).href;
// 사상가 초상: 얼굴을 정중앙에 맞춰 자른 정사각형(tools/photos/face-crop.py → assets/photos/face/). 출처·라이선스는 원본과 같다
// 2026-12-15 강사 2차: 사상가 얼굴을 같은 펜 그림 모양으로 다시 그린 것(assets/photos/draw/). FACEDIR=draw일 때 먼저 쓰고, 없으면 face/의 사진
// FACEDIR=draw(펜 그림) 또는 FACEDIR=ai(그림 AI로 만든 컬러 일러스트) — 그 폴더에 있는 사람만 바꿔 씀
const faceDir = () => (/^[a-z]+$/.test(process.env.FACEDIR || '') ? process.env.FACEDIR : '');
export const isDrawnFace = (id) => !!faceDir() && existsSync(`${DIR}${faceDir()}/${id}.jpg`);
export const hasFace = (id) => isDrawnFace(id) || existsSync(`${DIR}face/${id}.jpg`);
export const faceUrl = (id) => pathToFileURL(`${DIR}${isDrawnFace(id) ? faceDir() : 'face'}/${id}.jpg`).href;
// 짧은 출처 (그림 아래): "작가 / CC BY-SA 4.0"
export function shortCredit(id) {
  const c = credits()[id];
  if (!c) return '';
  // 저작자가 정해 둔 표기 문구가 있으면 그대로 쓴다 (라이선스가 이미 들어 있으면 덧붙이지 않음)
  if (c.attribution) return /cc-?by|cc0|public domain/i.test(c.attribution) ? c.attribution : `${c.attribution} / ${c.license}`;
  const who = (c.author || '').replace(/\s*\(.*?\)\s*/g, ' ').trim() || '작자 미상';
  if (/^CC0/i.test(c.license)) return `${who} / CC0`;
  return /public domain|^PD/i.test(c.license) ? `${who} / 퍼블릭 도메인` : `${who} / ${c.license}`;
}
// 책 안에서 쓴 사진 id 모으기 (사진 블록 + 사상가 초상)
export function collectPhotos(root) {
  const used = new Set();
  const walk = (x) => {
    if (Array.isArray(x)) return x.forEach(walk);
    if (!x || typeof x !== 'object') return;
    if (x.t === 'photo') for (const it of x.items || []) if (hasPhoto(it.src)) used.add(it.src);
    // 사상가 초상·날개 사진 (그림 AI로 새로 그린 사상가 초상은 원본 사진을 쓰지 않으므로 빼고 collectDrawn에서 모음)
    if (typeof x.photo === 'string' && hasPhoto(x.photo) && !(x.t === 'thinker' && isDrawnFace(x.photo))) used.add(x.photo);
    Object.values(x).forEach(walk);
  };
  walk(root);
  return [...used];
}
// 책 안에서 쓴, 그림 AI로 그린 사상가 초상 id
export function collectDrawn(root) {
  const used = new Set();
  const walk = (x) => {
    if (Array.isArray(x)) return x.forEach(walk);
    if (!x || typeof x !== 'object') return;
    if (x.t === 'thinker' && typeof x.photo === 'string' && isDrawnFace(x.photo)) used.add(x.photo);
    Object.values(x).forEach(walk);
  };
  walk(root);
  return [...used];
}
