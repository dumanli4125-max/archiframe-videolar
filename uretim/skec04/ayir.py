# ayir.py <girdi video/ses> <ortam.wav> [<ses.wav>] — konuşmayı ortam sesinden ayırır (UVR MDX-Net Inst_HQ_3, onnxruntime)
import sys, subprocess, numpy as np, onnxruntime as ort, wave, os
MODEL = os.environ.get('MDX_MODEL', os.path.expanduser('~/.cache/uvr/UVR-MDX-NET-Inst_HQ_3.onnx'))  # indir: github.com/TRvlvr/model_repo/releases/download/all_public_uvr_models/UVR-MDX-NET-Inst_HQ_3.onnx
NFFT, HOP, DIMF, DIMT, COMP = 6144, 1024, 3072, 256, 1.022
NB = NFFT // 2 + 1; TRIM = NFFT // 2; CH = HOP * (DIMT - 1); GEN = CH - 2 * TRIM
WIN = np.hanning(NFFT + 1)[:-1].astype(np.float32)
def stft(x):                                   # x: (n,) → (NB, T) complex
    p = np.pad(x, TRIM, mode='reflect'); T = 1 + (len(p) - NFFT) // HOP
    fr = np.lib.stride_tricks.as_strided(p, (T, NFFT), (p.strides[0] * HOP, p.strides[0]))
    return np.fft.rfft(fr * WIN, axis=1).T
def istft(S, n):                               # S: (NB, T) complex → (n,)
    fr = np.fft.irfft(S.T, n=NFFT, axis=1) * WIN; T = fr.shape[0]
    y = np.zeros(NFFT + HOP * (T - 1), np.float64); w = np.zeros_like(y)
    for t in range(T): y[t*HOP:t*HOP+NFFT] += fr[t]; w[t*HOP:t*HOP+NFFT] += WIN**2
    return (y / np.maximum(w, 1e-8))[TRIM:TRIM + n]
def load(p):
    b = subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','2','-ar','44100','-f','f32le','-'], capture_output=True).stdout
    return np.frombuffer(b, np.float32).reshape(-1, 2).T.copy()
def save(p, x):
    d = (np.clip(x.T, -1, 1) * 32767).astype('<i2'); w = wave.open(p, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(44100); w.writeframes(d.tobytes()); w.close()
def ayir(mix):
    s = ort.InferenceSession(MODEL, providers=['CPUExecutionProvider']); name = s.get_inputs()[0].name
    n = mix.shape[1]; pad = GEN - n % GEN
    mp = np.concatenate([np.zeros((2, TRIM), np.float32), mix, np.zeros((2, pad + TRIM), np.float32)], 1); out = []
    for i in range(0, n + pad, GEN):
        w = mp[:, i:i + CH]; S = [stft(w[c]) for c in range(2)]
        X = np.stack([S[0].real, S[0].imag, S[1].real, S[1].imag])[None, :, :DIMF, :].astype(np.float32)
        Y = s.run(None, {name: X})[0][0]; Z = np.zeros((4, NB, DIMT), np.float32); Z[:, :DIMF] = Y
        y = np.stack([istft(Z[0] + 1j * Z[1], CH), istft(Z[2] + 1j * Z[3], CH)])
        out.append(y[:, TRIM:-TRIM])
    return (np.concatenate(out, 1)[:, :n] * COMP).astype(np.float32)
if __name__ == '__main__':
    mix = load(sys.argv[1]); inst = ayir(mix); save(sys.argv[2], inst)
    if len(sys.argv) > 3: save(sys.argv[3], mix - inst)
    r = lambda x: 20*np.log10(np.sqrt(np.mean(x**2)) + 1e-9)
    print(f"karışım {r(mix):.1f} dB, ortam {r(inst):.1f} dB, konuşma {r(mix-inst):.1f} dB")
