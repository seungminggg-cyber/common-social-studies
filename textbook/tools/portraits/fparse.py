# 얼굴 부위 나누기(BiSeNet, CelebAMask-HQ 19종): 0 배경 1 피부 2·3 눈썹 4·5 눈 6 안경 7·8 귀 9 귀걸이 10 코 11 입 안 12·13 입술 14 목 15 목걸이 16 옷 17 머리카락 18 모자
import os, cv2, numpy as np, onnxruntime as ort
_S = None
def parse(img_bgr):
    global _S
    if _S is None: _S = ort.InferenceSession(os.environ.get('FPARSE'), providers=['CPUExecutionProvider'])
    H, W = img_bgr.shape[:2]
    x = cv2.resize(cv2.cvtColor(img_bgr, cv2.COLOR_BGR2RGB), (512, 512), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
    x = (x - [0.485, 0.456, 0.406]) / [0.229, 0.224, 0.225]
    out = _S.run(None, {'input': x.transpose(2, 0, 1)[None].astype(np.float32)})[0][0]
    prob = np.exp(out - out.max(0)); prob /= prob.sum(0)
    return np.stack([cv2.resize(p, (W, H), interpolation=cv2.INTER_LINEAR) for p in prob])  # 19×H×W
