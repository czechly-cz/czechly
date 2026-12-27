"""Render public Czechly study material into two on-demand mono MP3 sets.
No live TTS API, API keys, uploads of text, student data, or model weights in the PWA.
"""
import argparse
import hashlib
import io
import json
import re
import subprocess
import tempfile
import wave
from pathlib import Path

BASE = Path("apps/web/public")
VOICE_PATH = BASE / "audio" / "cs"
VOICES = ("jirka", "kasandra")


def read_index():
    js = (BASE / "clips-cs.js").read_text(encoding="utf-8")
    index = json.loads(js.split("Object.freeze(", 1)[1].rsplit(");", 1)[0])
    assert 20 <= len(index) <= 3000
    for line, key in index.items():
        assert 0 < len(line) <= 300 and hashlib.sha256(line.encode()).hexdigest()[:20] == key
    return index


def download(voice, folder):
    name = f"cs_CZ-{voice}-medium.onnx"
    revision = "359644ca2de0e64cbc0c66712cc1edd9db39f1e6" if voice == "kasandra" else "main"
    url = f"https://huggingface.co/rhasspy/piper-voices/resolve/{revision}/cs/cs_CZ/{voice}/medium/"
    for suffix in ("", ".json"):
        path = folder / (name + suffix)
        subprocess.run(["curl", "--fail", "--location", "--silent", "--show-error", "--retry", "3",
                        "--proto", "=https", "--max-time", "180", "--output", str(path),
                        url + path.name], check=True)
    model = folder / name
    config = json.loads((folder / (name + ".json")).read_text())
    assert config["audio"]["sample_rate"] == 22050
    assert config["espeak"]["voice"].startswith("cs")
    if voice == "jirka":
        assert hashlib.sha256(model.read_bytes()).hexdigest() == "9bc0b76bb8f26e1d542bf7ed2ce8a6c764605a5f6edcc7663bd637d0b684c5d9"
    else:
        assert hashlib.sha256(model.read_bytes()).hexdigest() == "09d08aa23691ed2d53fb3db242cfe82b189adf9c1812dd5fe928b5789ed76df7"
    print("Source", voice, "sha256", hashlib.sha256(model.read_bytes()).hexdigest(), flush=True)
    return model


def synthesize(model, line):
    import numpy as np
    import lameenc
    from piper_tts import SynthesisConfig
    from mutagen.mp3 import MP3
    settings = SynthesisConfig(length_scale=1.04, noise_scale=0.48,
                               noise_w_scale=0.32, sentence_silence=0.32)
    # Say the date as an ordinal. Pause between minimal pairs instead of reading ×.
    line = line.replace("Dne 12. května", "Dne dvanáctého května")
    parts = line.split(" × ")
    if line in ("chléb, chodím", "řeka, tři, dobře", "děkuji, tělo, něco"):
        parts = line.split(", ")
    pcm = []
    rate = 22050
    for phrase in parts:
        buf = io.BytesIO()
        with wave.open(buf, "wb") as w:
            model.synthesize_wav(phrase, w, syn_config=settings)
        buf.seek(0)
        with wave.open(buf, "rb") as wav:
            assert wav.getframerate() == rate and wav.getsampwidth() == 2 and wav.getnchannels() == 1
            samples = np.frombuffer(wav.readframes(wav.getnframes()), dtype="<i2").astype(np.float32)
            assert len(samples) > rate * 0.1 and np.max(np.abs(samples)) > 250, phrase
            # Keep leading/trailing consonants and leave a little headroom for MP3.
            pcm.append((samples * (27000.0 / np.max(np.abs(samples)))).astype("<i2").tobytes())
    audio = bytes(2 * 1200) + bytes(2 * 8800).join(pcm) + bytes(2 * 2400)
    enc = lameenc.Encoder()
    enc.set_bit_rate(80)
    enc.set_in_sample_rate(rate)
    enc.set_channels(1)
    enc.set_quality(2)
    result = bytes(enc.encode(audio) + enc.flush())
    duration = MP3(io.BytesIO(result)).info.length
    assert .20 < duration < 40 and abs(duration - len(audio) / (rate * 2)) < .4, line
    return result, duration


def render(name, target):
    from piper_tts import PiperVoice
    index = read_index()
    missing = {line:key for line,key in index.items() if not (VOICE_PATH / name / (key + ".mp3")).is_file()}
    target.mkdir(parents=True, exist_ok=True)
    if not missing:
        print("All recordings are present")
        return
    with tempfile.TemporaryDirectory() as tmp:
        model = PiperVoice.load(str(download(name, Path(tmp))))
        seconds = 0
        for n, (line, key) in enumerate(missing.items(), 1):
            audio, duration = synthesize(model, line)
            (target / (key + ".mp3")).write_bytes(audio)
            seconds += duration
            if n % 100 == 0:
                print(f"{name}: {n}/{len(index)}", flush=True)
        print(f"{name}: {len(missing)} validated MP3 clips, {seconds:.1f} seconds", flush=True)


def check():
    index = read_index()
    expected = {key + ".mp3" for key in index.values()}
    for name in VOICES:
        folder = VOICE_PATH / name
        assert folder.is_dir() and not folder.is_symlink()
        assert expected.issubset({file.name for file in folder.iterdir()})
        for file in folder.iterdir():
            assert not file.is_symlink() and file.is_file() and re.fullmatch(r"[a-f0-9]{20}\.mp3", file.name)
            assert 1800 <= file.stat().st_size <= 405000
            with file.open("rb") as f:
                assert f.read(2) in (b"\xff\xf3", b"\xff\xf2", b"\xff\xfb")
        print(name, len(expected), "files verified", sum(f.stat().st_size for f in folder.iterdir()), "bytes")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("action", choices=["check", *VOICES])
    args = parser.parse_args()
    if args.action == "check":
        check()
    else:
        render(args.action, Path("voice-out") / args.action)
