import difflib, json, os, re, sys
import numpy as np, soundfile as sf
from scipy.signal import butter, resample_poly, sosfilt

SR = 48000


def plain(word):
    return re.sub(r"[^a-z0-9]", "", word.lower())


def match(shown, heard, length):
    marks = [None] * len(shown)
    names = [plain(w) for w in shown]
    for a, b, n in difflib.SequenceMatcher(None, names, [plain(h[0]) for h in heard], False).get_matching_blocks():
        for i in range(n):
            marks[a + i] = heard[b + i][1]
    if marks[0] is None:
        marks[0] = heard[0][1] if heard else 0.0
    known = [i for i, m in enumerate(marks) if m is not None] + [len(shown)]
    marks.append(length)
    for a, b in zip(known, known[1:]):
        size = np.cumsum([0] + [len(names[i]) + 1 for i in range(a, b)])
        for i in range(a + 1, b):
            marks[i] = marks[a] + (marks[b] - marks[a]) * size[i - a] / size[-1]
    return [round(float(m), 3) for m in marks]


def trim(sound):
    loud = np.flatnonzero(np.abs(sound) > 0.012)
    return sound[max(0, loud[0] - 240) : loud[-1] + 1200]


def main(project):
    from kokoro_onnx import Kokoro
    from pywhispercpp.model import Model

    spec = json.load(open(os.path.join(project, "reel.json"), encoding="utf-8"))
    voice = spec["voice"]
    store = os.environ.get("KOKORO_HOME", os.path.expanduser("~/.cache/hyperframes/tts"))
    speaker = Kokoro(f"{store}/models/kokoro-v1.0.onnx", f"{store}/voices/voices-v1.0.bin")
    ears = Model(os.environ.get("WHISPER_MODEL", "base.en"), print_progress=False, print_realtime=False)
    build = os.path.join(project, "build")
    os.makedirs(build, exist_ok=True)
    track, words, now = np.zeros(int(SR * spec["length"])), [], 0.0
    for line in voice["lines"]:
        sound, rate = speaker.create(line["say"], voice.get("name", "am_michael"), line.get("speed", voice.get("speed", 1.1)))
        sound = trim(sound)
        length = len(sound) / rate
        padded = np.concatenate([sound, np.zeros(rate)])
        parts = ears.transcribe(resample_poly(padded, 2, 3).astype(np.float32), token_timestamps=True, max_len=1, split_on_word=True)
        heard = [(p.text.strip(), p.t0 / 100) for p in parts if plain(p.text)]
        shown = line.get("show", line["say"]).split()
        marks = match(shown, heard, length)
        start = line.get("at", round(now + 0.12, 2))
        late = " STARTS BEFORE THE LAST LINE ENDS" if start < now - 0.01 else ""
        over = " RUNS PAST THE END" if start + length > spec["length"] else ""
        sound = sosfilt(butter(2, 85, "high", fs=SR, output="sos"), resample_poly(sound, 2, 1))
        sound *= 0.13 / np.sqrt(np.mean(sound[np.abs(sound) > 0.01] ** 2))
        at = int(start * SR)
        piece = sound[: max(0, len(track) - at)]
        track[at : at + len(piece)] += piece
        words += [{"w": w, "s": round(start + a, 3), "e": round(start + b, 3), "end": i == len(shown) - 1} for i, (w, a, b) in enumerate(zip(shown, marks, marks[1:]))]
        now = start + length
        print(f"{start:6.2f} to {now:6.2f}  {len(line['say'].split()) / length:.1f} words/s  {line['say']}\n{'':17} heard: {' '.join(h[0] for h in heard)}{late}{over}")
    sf.write(os.path.join(build, "voice.wav"), np.tanh(track * 1.4) / 1.4, SR)
    json.dump(words, open(os.path.join(build, "words.json"), "w"), indent=0)


if __name__ == "__main__":
    main(sys.argv[1])
