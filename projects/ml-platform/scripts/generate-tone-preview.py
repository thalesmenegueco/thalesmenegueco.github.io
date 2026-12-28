#!/usr/bin/env python3
"""Regenerate TON-03's unreviewed, local-only pedagogical preview WAVs.

Requires the eSpeak NG shared library and Mandarin voice data installed locally.
The application does not require eSpeak, Python, or a synthesis service.
The pinyin voice must receive explicit tone numbers: the Chinese-character
voice was found to flatten the contrast in our initial technical experiment.

Use --context-only to refresh the two word recordings without touching the
eight previously validated isolated syllables.
"""
from argparse import ArgumentParser
from array import array
from ctypes import CDLL, CFUNCTYPE, POINTER, c_char_p, c_int, c_short, c_size_t, c_uint, c_void_p, string_at
from math import cos, pi
from pathlib import Path
import sys
import wave

EXAMPLES = (
    ("01", "ma1"), ("02", "ma2"), ("03", "ma3"), ("04", "ma4"),
    ("05", "yi1"), ("06", "yi2"), ("07", "yi3"), ("08", "yi4"),
    # A single pinyin word, not two tokens separated by a word boundary.
    ("09-v2", "ma1ma5"), ("10-v2", "zhong1guo2"),
)
OUTPUT = Path(__file__).resolve().parents[1] / "public/audio/tones/preview"


def soften_silence_edges(samples: array, rate: int) -> None:
    """Apply a 2 ms raised-cosine ramp next to hard digital-silence boundaries.

    Work only at the edges of exact silence lasting at least 1 ms (and clip
    boundaries). Do not join, shorten or fill phonetic pauses; preserve the
    sampled pitch and the duration of the original connected-word synthesis.
    """
    ramp = max(2, round(rate * 0.002))
    min_silence = max(1, round(rate * 0.001))

    def fade(boundary: int, direction: int) -> None:
        for offset in range(ramp):
            i = boundary + direction * offset
            if not 0 <= i < len(samples):
                break
            gain = (1 - cos(pi * offset / (ramp - 1))) / 2
            samples[i] = round(samples[i] * gain)

    # Find boundaries before editing (the edit itself introduces zero values).
    runs = []
    start = None
    for i, value in enumerate(samples):
        if value == 0 and start is None:
            start = i
        elif value != 0 and start is not None:
            if i - start >= min_silence:
                runs.append((start, i))
            start = None
    if start is not None and len(samples) - start >= min_silence:
        runs.append((start, len(samples)))

    fade(0, 1)
    fade(len(samples) - 1, -1)
    for start, end in runs:
        if start:
            fade(start - 1, -1)
        if end < len(samples):
            fade(end, 1)


def generate(context_only: bool = False) -> None:
    lib = CDLL("libespeak-ng.so.1")
    Callback = CFUNCTYPE(c_int, POINTER(c_short), c_int, c_void_p)
    lib.espeak_Initialize.argtypes = [c_int, c_int, c_char_p, c_int]
    lib.espeak_SetVoiceByName.argtypes = [c_char_p]
    lib.espeak_SetParameter.argtypes = [c_int, c_int, c_int]
    lib.espeak_SetSynthCallback.argtypes = [Callback]
    lib.espeak_Synth.argtypes = [c_char_p, c_size_t, c_uint, c_int, c_uint, c_uint, c_void_p, c_void_p]

    # Synchronous retrieval: no speaker output or external requests.
    rate = lib.espeak_Initialize(2, 0, None, 0)
    if rate <= 0:
        raise RuntimeError("eSpeak NG initialization failed")
    try:
        if lib.espeak_SetVoiceByName(b"cmn-latn-pinyin") != 0:
            raise RuntimeError("eSpeak NG Mandarin pinyin voice not available")
        if lib.espeak_SetParameter(1, 110, 0) != 0:
            raise RuntimeError("Could not set synthesis speed")
        chunks: list[bytes] = []

        @Callback
        def callback(samples, count, _events):
            if samples and count:
                chunks.append(string_at(samples, count * 2))
            return 0

        lib.espeak_SetSynthCallback(callback)
        OUTPUT.mkdir(parents=True, exist_ok=True)
        for name, script in EXAMPLES:
            contextual = name.endswith("-v2")
            if context_only and not contextual:
                continue
            chunks.clear()
            encoded = script.encode("utf-8")
            if lib.espeak_Synth(encoded, len(encoded) + 1, 0, 1, 0, 1, None, None) != 0:
                raise RuntimeError(f"Synthesis failed for example {name}")
            lib.espeak_Synchronize()
            if not chunks:
                raise RuntimeError(f"Empty synthesis for example {name}")
            pcm = array("h")
            pcm.frombytes(b"".join(chunks))
            if contextual:
                soften_silence_edges(pcm, rate)
            if sys.byteorder != "little":
                pcm.byteswap()
            output = OUTPUT / f"{name}.wav"
            with wave.open(str(output), "wb") as wav:
                wav.setparams((1, 2, rate, 0, "NONE", "not compressed"))
                wav.writeframes(pcm.tobytes())
            print(output.name, script)
    finally:
        lib.espeak_Terminate()


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--context-only", action="store_true")
    generate(parser.parse_args().context_only)
