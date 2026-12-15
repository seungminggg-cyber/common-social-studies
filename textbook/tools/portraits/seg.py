# 배경 지우기(isnet-general-use, onnxruntime): 맞춘 그림 → 0..1 마스크
import os, numpy as np, cv2
import onnxruntime as ort
_S = None
def seg(bgr):
    global _S
    if _S is None:
        _S = ort.InferenceSession(os.environ['ISNET'], providers=['CPUExecutionProvider'])
    h, w = bgr.shape[:2]
    x = cv2.resize(bgr[..., ::-1], (1024, 1024), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
    x = (x - 0.5) / 1.0
    x = x.transpose(2, 0, 1)[None]
    y = _S.run(None, {_S.get_inputs()[0].name: x})[0][0, 0]
    y = (y - y.min()) / max(1e-6, y.max() - y.min())
    return cv2.resize(y, (w, h), interpolation=cv2.INTER_LINEAR)
