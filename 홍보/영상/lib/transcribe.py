# 강사가 찍은 영상의 말을 글자로 받아 적기 (편집할 구간 찾기·자막 만들기용)
#   사용: python3 -I 홍보/영상/lib/transcribe.py <영상.mp4> <결과 폴더> [모델: small|medium]
#   결과: <결과 폴더>/<영상 이름>.json (문장마다 시작·끝 초, 단어 시각), .srt(자막), .txt(시각 붙은 원고)
#   준비: pip install faster-whisper (처음 한 번 모델을 받는다, CPU로 돌림)
#   강사 영상·받아 적은 글은 개인정보가 섞일 수 있으므로 저장소에 올리지 않는다(결과 폴더는 저장소 밖 또는 out/).
import json
import os
import subprocess
import sys
import time

import numpy as np

from faster_whisper import WhisperModel

src, outdir = sys.argv[1], sys.argv[2]
size = sys.argv[3] if len(sys.argv) > 3 else 'medium'
os.makedirs(outdir, exist_ok=True)
name = os.path.splitext(os.path.basename(src))[0]


def ts(t, sep=','):
    ms = int(round(t * 1000))
    return f'{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d}{sep}{ms % 1000:03d}'


t0 = time.time()
model = WhisperModel(size, device='cpu', compute_type='int8', cpu_threads=os.cpu_count() or 4)
# 소리는 ffmpeg로 풀어서 넘긴다(설치된 PyAV 판과 맞지 않는 문제를 피함)
pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True, check=True).stdout
audio = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768.0
segs, info = model.transcribe(audio, language='ko', vad_filter=True, word_timestamps=True, beam_size=1,
                              initial_prompt='통합사회 수업입니다. 수능, 내신, 예비 고1, 고3, 개념, 기출, 모의고사, 평가원.')
rows = []
for s in segs:
    rows.append({'start': round(s.start, 2), 'end': round(s.end, 2), 'text': s.text.strip(),
                 'words': [{'t': round(w.start, 2), 'e': round(w.end, 2), 'w': w.word.strip()} for w in (s.words or [])]})
    print(f'[{ts(s.start, ".")[3:8]}] {s.text.strip()}', flush=True)

json.dump({'source': os.path.basename(src), 'duration': info.duration, 'segments': rows},
          open(os.path.join(outdir, f'{name}.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
with open(os.path.join(outdir, f'{name}.srt'), 'w', encoding='utf-8') as f:
    for i, r in enumerate(rows, 1):
        f.write(f"{i}\n{ts(r['start'])} --> {ts(r['end'])}\n{r['text']}\n\n")
with open(os.path.join(outdir, f'{name}.txt'), 'w', encoding='utf-8') as f:
    for r in rows:
        f.write(f"[{ts(r['start'], '.')[:8]}] {r['text']}\n")
print(f'끝: {len(rows)}문장, 영상 {info.duration / 60:.1f}분, {time.time() - t0:.0f}초 걸림', file=sys.stderr)
