import json, os, sys
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt

SR = 48000
MOODS = {
    "drive": dict(bpm=126, chords=[(0, 3, 7, 10), (-4, 0, 3, 7), (3, 7, 10, 14), (-2, 2, 5, 9)], kick=[0, 4, 8, 12], clap=[4, 12], hat=[2, 6, 10, 14], bass=[2, 3, 6, 7, 10, 11, 14, 15], arp=[0, 2, 3, 5, 7, 8, 10, 13], swing=0.0, cut=2600),
    "phonk": dict(bpm=132, chords=[(0, 3, 7, 12), (0, 3, 7, 12), (-4, 0, 3, 8), (-2, 2, 5, 10)], kick=[0, 3, 6, 10, 13], clap=[4, 12], hat=[0, 2, 4, 6, 8, 10, 12, 14, 15], bass=[0, 3, 6, 10, 13], arp=[0, 3, 6, 8, 11, 14], swing=0.0, cut=1500),
    "lofi": dict(bpm=84, chords=[(0, 3, 7, 10, 14), (5, 8, 12, 15), (-2, 2, 5, 9, 12), (3, 7, 10, 14)], kick=[0, 7, 10], clap=[4, 12], hat=[0, 2, 4, 6, 8, 10, 12, 14], bass=[0, 7, 10], arp=[3, 6, 11, 14], swing=0.16, cut=1300),
    "pulse": dict(bpm=112, chords=[(0, 7, 12, 15), (0, 7, 12, 17), (-4, 3, 8, 12), (-2, 5, 10, 14)], kick=[0, 6, 8], clap=[4, 12], hat=[2, 6, 10, 14], bass=[0, 3, 6, 8, 11, 14], arp=[0, 3, 4, 6, 8, 11, 12, 14], swing=0.05, cut=1900),
}


def cut(x, f, kind, order=2):
    return sosfilt(butter(order, f, kind, fs=SR, output="sos"), x, axis=0)


def span(seconds):
    return np.arange(int(SR * seconds)) / SR


def pitch(note):
    return 440 * 2 ** ((note - 69) / 12)


def kick(hard):
    t = span(0.34)
    body = np.sin(2 * np.pi * (47 * t + (110 + 60 * hard) / 30 * (1 - np.exp(-30 * t)))) * np.exp(-t / 0.12)
    click = cut(np.random.default_rng(1).standard_normal(len(t)), 2500, "high") * np.exp(-t / 0.004)
    return np.tanh((body + click * 0.22) * (1.4 + hard * 2))


def clap(rng):
    t = span(0.24)
    bursts = sum(np.where(t >= d, np.exp(-np.maximum(t - d, 0) / 0.011), 0) for d in (0, 0.012, 0.023))
    return cut(rng.standard_normal(len(t)), [900, 7000], "band") * (bursts + np.exp(-t / 0.07) * 0.6)


def hat(rng, tail):
    t = span(0.16)
    return cut(rng.standard_normal(len(t)), 7500, "high") * np.exp(-t / tail)


def tone(mood, note, seconds, cutoff, rng):
    t = span(seconds)
    f = pitch(note)
    if mood == "phonk":
        x = np.sign(np.sin(2 * np.pi * f * t)) + np.sign(np.sin(2 * np.pi * f * 1.504 * t))
        return cut(x, [f * 0.9, 7000], "band") * np.exp(-t / 0.13) * 0.5
    if mood == "lofi":
        x = np.sin(2 * np.pi * f * t + 1.6 * np.exp(-t * 7) * np.sin(2 * np.pi * f * t)) + 0.12 * np.sin(2 * np.pi * f * 7 * t) * np.exp(-t * 26)
        return cut(x, 2400, "low") * np.exp(-t / 0.7) * np.minimum(t / 0.004, 1)
    x = sum(np.sin(2 * np.pi * f * k * t + k) / k**1.2 * np.exp(-t * k * 3.5) for k in range(1, 9))
    return cut(x, cutoff, "low") * np.exp(-t / 0.2) * np.minimum(t / 0.003, 1)


def pad(chord, seconds, cutoff, rng):
    t = span(seconds)
    sides = []
    for tune in ((-9, 6), (-5, 10)):
        x = sum(2 * ((t * pitch(n) * 2 ** (c / 1200) + rng.random()) % 1) - 1 for n in chord for c in tune)
        sides.append(cut(x, cutoff, "low"))
    edge = np.minimum(1, t / 0.06) * np.minimum(1, (seconds - t) / 0.1)
    return np.stack(sides, 1) * edge[:, None]


def compose(length, mood="drive", bpm=None, key=45, drop=None, breaks=(), seed=1):
    m = MOODS[mood]
    bpm = bpm or m["bpm"]
    step = 60 / bpm / 4
    bar = step * 16
    drop = bar * 2 if drop is None else drop
    rng = np.random.default_rng(seed)
    out, pump = np.zeros((int(SR * length), 2)), np.ones(int(SR * length))
    drums = np.zeros_like(out)

    def put(buf, at, x, gain, pan=0.0):
        i = int(at * SR)
        if i < 0:
            x, i = x[-i:], 0
        x = x[: max(0, len(buf) - i)]
        if len(x):
            buf[i : i + len(x)] += (x if x.ndim == 2 else np.stack([x * np.sqrt(1 - pan), x * np.sqrt(1 + pan)], 1)) * gain

    order = rng.permutation(4)
    first = int(np.ceil(drop / bar))
    begin = drop - first * bar
    drumkick, snare = kick(mood == "phonk"), clap(rng)
    for b in range(int(np.ceil((length - begin) / bar))):
        t0 = begin + b * bar
        chord = [key + 12 + n for n in m["chords"][b % 4]]
        full = b >= first
        rest = any(t0 - 0.01 <= x < t0 + bar - 0.01 for x in breaks)
        rise = 1.0 if full else 0.25 + 0.75 * (b + 1) / (first + 1)
        put(out, t0, pad(chord, bar, m["cut"] * (1 if full else rise * 0.5), rng), 0.03 if mood != "lofi" else 0.016)
        if mood == "lofi":
            for n, note in enumerate(chord):
                put(out, t0 + n * 0.018, tone(mood, note + 12, 1.6, 0, rng), 0.12, (n - 2) * 0.15)
        for s in range(16):
            at = t0 + s * step + (step * m["swing"] * 2 if s % 2 else 0)
            if s in m["arp"]:
                note = chord[(s * 5 + order[b % 4]) % len(chord)] + (12 if mood != "lofi" else 24)
                put(out, at, tone(mood, note, 0.6, m["cut"] * (1.5 if full else rise), rng), (0.17 if mood != "lofi" else 0.07) * (0.6 + 0.4 * rise), (-0.4, 0.4)[s % 2])
            if s in m["bass"] and full and (not rest or s == 0):
                t = span(step * (3 if mood in ("phonk", "lofi") else 0.95))
                f = pitch(chord[0] - 24 if chord[0] > 52 else chord[0] - 12)
                x = np.tanh((np.sin(2 * np.pi * f * t) + 0.45 * np.sign(np.sin(2 * np.pi * f * t))) * (3.5 if mood == "phonk" else 1.3))
                put(out, at, cut(x, 900 if mood == "phonk" else 600, "low") * np.minimum(1, t / 0.004) * np.minimum(1, (t[-1] - t) / 0.02), 0.2)
            if at >= 0 and s in m["kick"] and (full or (b >= first - 1 and s % 8 == 0)) and (not rest or s == 0):
                put(drums, at, drumkick, 0.55 if full else 0.25)
                i = int(at * SR)
                dip = 1 - 0.6 * np.exp(-span(0.3) / 0.09)
                pump[i : i + len(dip)] = np.minimum(pump[i : i + len(dip)], dip[: max(0, len(pump) - i)])
            if s in m["clap"] and full and not rest:
                put(drums, at, snare, 0.26)
            if s in m["hat"] and (full or b == first - 1) and not rest:
                put(drums, at, hat(rng, 0.05 if s % 4 == 2 else 0.02), 0.11 * (0.8 + 0.4 * rng.random()), 0.2)
    if drop > 1:
        t = span(min(drop, bar))
        noise = rng.standard_normal(len(t))
        swell = cut(noise, [500, 4000], "band") * 0.6 + cut(noise, 5000, "high")
        put(out, drop - len(t) / SR, swell * (t / t[-1]) ** 2.6, 0.09)
        boom = span(1.4)
        put(drums, drop, np.sin(2 * np.pi * (40 * boom + 3 * (1 - np.exp(-14 * boom)))) * np.exp(-boom / 0.4), 0.4)
        put(drums, drop, cut(rng.standard_normal(len(boom)), 4000, "high") * np.exp(-boom / 0.5), 0.08)
    if mood == "lofi":
        put(out, 0, cut(rng.standard_normal(len(out)) * (rng.random(len(out)) > 0.9993), [900, 6000], "band"), 0.25)
    x = out * pump[:, None] + drums
    fade = int(SR * 0.02)
    x[-fade:] *= np.linspace(1, 0, fade)[:, None]
    x[:fade] *= np.linspace(0, 1, fade)[:, None]
    x = np.tanh(x * 1.2)
    return x / np.abs(x).max() * 0.8, begin, bar


if __name__ == "__main__":
    spec = json.load(open(os.path.join(sys.argv[1], "reel.json"), encoding="utf-8"))
    x, begin, bar = compose(spec["length"], **spec.get("music", {}))
    os.makedirs(os.path.join(sys.argv[1], "build"), exist_ok=True)
    sf.write(os.path.join(sys.argv[1], "build", "music.wav"), x, SR)
    beats = np.arange(begin, spec["length"], bar / 4)
    print(f"one beat {bar / 4:.3f} s, one bar {bar:.3f} s, bars start at", " ".join(f"{b:.2f}" for b in beats[::4] if b >= 0))
    small = cut(x, 200, "high")
    print(f"loudness left on a phone speaker: {20 * np.log10(small.std() / x.std()):.1f} dB (keep above -9)")
