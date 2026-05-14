#!/usr/bin/env python3
"""
Generate a strict Sparkae notes CSV from a local iTunes-style MP3 tree (read-only).

Requires: pip install mutagen

Event clip times (CSV `startTime` / `endTime` / `duration`):
- `duration` = full track length (from MP3), same family as today.
- `startTime` / `endTime` = deterministic in-track clip window with **start < end ≤ duration**
  (markers as hh:mm:ss; not all rows start at 00:00:00).

Label:
- About half the rows get a **reused** fictitious imprint name (deterministic from path);
  the rest stay empty for `l:` / empty-label tests.

Usage:
  python3 scripts/generate-mp3-library-csv.py \\
    --music-root "/Volumes/Guillaume/Musique/MP3/Music" \\
    --output tests/fixtures/csv/mp3-library-collection.csv

Does not modify the music directory.
"""

from __future__ import annotations

import argparse
import io
import itertools
import os
import re
import sys
import uuid
from datetime import datetime, timezone

try:
    from mutagen.mp3 import MP3
except ImportError:
    print("Install mutagen: python3 -m pip install --user mutagen", file=sys.stderr)
    sys.exit(1)


def utc_ms(dt: datetime) -> int:
    return int(dt.timestamp() * 1000)


EPOCH_2020_MS = utc_ms(datetime(2020, 1, 1, 0, 0, 0, tzinfo=timezone.utc))


def now_utc_ms() -> int:
    return utc_ms(datetime.now(timezone.utc))


def invented_created_ms(path: str, index: int, now_ms: int) -> int:
    """Deterministic ms in [2020-01-01 UTC, now]."""
    span = max(0, now_ms - EPOCH_2020_MS)
    if span == 0:
        return EPOCH_2020_MS
    h = (hash(path) ^ (index * 1_000_003)) & ((1 << 62) - 1)
    offset = h % (span + 1)
    return EPOCH_2020_MS + offset


def invented_updated_ms_or_empty(created_ms: int, path: str, index: int, now_ms: int) -> str:
    """Half the rows: empty (never updated). Other half: ms in (created, now]."""
    if index % 2 == 0:
        return ""
    span = max(0, now_ms - created_ms)
    if span <= 0:
        return str(now_ms)
    h = (hash(path + "\n" + str(index)) ^ (index << 3)) & ((1 << 62) - 1)
    bump = 1 + (h % span)  # strictly after created when span >= 1
    return str(min(created_ms + bump, now_ms))

CSV_HEADER = [
    "id",
    "createdAt",
    "updatedAt",
    "artist",
    "album",
    "title",
    "genre",
    "startTime",
    "endTime",
    "description",
    "year",
    "duration",
    "trackNumber",
    "tempo",
    "label",
    "isCompilation",
    "isMix",
    "favorite",
    "comments",
]


def fmt_hms(total_seconds: float) -> str:
    seconds = max(1, int(round(total_seconds)))
    seconds = min(seconds, 99 * 3600 + 59 * 60 + 59)
    hh = seconds // 3600
    mm = (seconds % 3600) // 60
    ss = seconds % 60
    return f"{hh:02d}:{mm:02d}:{ss:02d}"


def fmt_hms_markers(total_seconds: int) -> str:
    """hh:mm:ss for clip markers; allows 00:00:00 (unlike fmt_hms used for duration floor)."""
    seconds = max(0, min(int(total_seconds), 99 * 3600 + 59 * 60 + 59))
    hh = seconds // 3600
    mm = (seconds % 3600) // 60
    ss = seconds % 60
    return f"{hh:02d}:{mm:02d}:{ss:02d}"


def clip_start_end_duration_hms(total_length_sec: float, path: str, index: int) -> tuple[str, str, str]:
    """
    Vary start/end within the track. Guarantees:
      0 <= start_sec < end_sec <= dur_sec
    where dur_sec is the rounded total length (same scale as duration field).
    """
    dur_sec = max(1, int(round(total_length_sec)))
    dur_hms = fmt_hms(total_length_sec)

    if dur_sec <= 1:
        return fmt_hms_markers(0), fmt_hms_markers(1), dur_hms

    h = (hash(path) ^ (index * 524_287)) & 0xFFFFFFFF
    max_start = dur_sec - 1
    start_sec = h % (max_start + 1)
    gap_space = dur_sec - start_sec
    bump = 1 + ((h // 17) % gap_space)
    end_sec = start_sec + bump
    if end_sec > dur_sec:
        end_sec = dur_sec
    if end_sec <= start_sec:
        end_sec = min(start_sec + 1, dur_sec)

    return fmt_hms_markers(start_sec), fmt_hms_markers(end_sec), dur_hms


def escape_semicolon_field(value: str) -> str:
    if any(ch in value for ch in ';\n"'):
        return '"' + value.replace('"', '""') + '"'
    return value


def _norm_id3_compare_key(s: str) -> str:
    """Fold ID3 text variants (e.g. duplicate artist tokens) for deduping."""
    return re.sub(r"[^a-z0-9]+", "", s.lower())


def _norms_partition_anchor(anchor_norm: str, piece_norms: list[str]) -> bool:
    """True if piece norms can be concatenated in some order to equal anchor_norm (no leftovers)."""
    if not piece_norms or not anchor_norm:
        return False
    if sum(len(p) for p in piece_norms) != len(anchor_norm):
        return False
    for perm in itertools.permutations(piece_norms):
        if "".join(perm) == anchor_norm:
            return True
    return False


def tpe1_artist_from_frame(frame) -> str:
    """
    Like id3_text_from_frame, but also drops TPE1 fragments that only spell out
    the same collaboration as the longest value (e.g. '36 & zakè' + '36' + 'zakè').
    """
    if frame is None:
        return ""
    raw = getattr(frame, "text", []) or []
    parts = [str(x).strip() for x in raw if str(x).strip()]
    if not parts:
        return ""
    best_by_key: dict[str, str] = {}
    for p in parts:
        k = _norm_id3_compare_key(p)
        if not k:
            continue
        prev = best_by_key.get(k)
        if prev is None or len(p) > len(prev):
            best_by_key[k] = p
    values = sorted(best_by_key.values(), key=lambda s: (-len(s), s.lower()))
    if len(values) == 1:
        return values[0]
    anchor = values[0]
    rest = values[1:]
    an = _norm_id3_compare_key(anchor)
    rns = [_norm_id3_compare_key(r) for r in rest]
    if _norms_partition_anchor(an, rns):
        return anchor
    return " / ".join(values)


def id3_text_from_frame(frame) -> str:
    """
    Join ID3 text list without naive concatenation (avoids 'Artist AArtist B' glitches).
    Segments that normalize to the same key keep the longest spelling (e.g. '36 & zakè' vs '36zakè').
    Distinct keys are joined with ' / ' (common for multiple lead artists).
    """
    if frame is None:
        return ""
    raw = getattr(frame, "text", []) or []
    parts = [str(x).strip() for x in raw if str(x).strip()]
    if not parts:
        return ""
    if len(parts) == 1:
        return parts[0]
    best_by_key: dict[str, str] = {}
    for p in parts:
        k = _norm_id3_compare_key(p)
        if not k:
            continue
        prev = best_by_key.get(k)
        if prev is None or len(p) > len(prev):
            best_by_key[k] = p
    ordered = sorted(best_by_key.values(), key=lambda s: (-len(s), s.lower()))
    return " / ".join(ordered)


# Deterministic “session log” copy (producer jargon); not meant as factual liner notes.
# Each row appends the relative file path so description and comments are never duplicated
# within one export (one MP3 path per row).
_PROD_DESC_A = [
    "Low-passed pads, slow filter sweeps; leave headroom on the 2-bus.",
    "Glue comp on drum bus; parallel smash for punch, blend ~18%.",
    "Mono-compatible low end; high-pass sides gently from ~120 Hz.",
    "Tape-style saturation on groups; drive subtle, watch inter-sample peaks.",
    "Vocal ride automation printed; de-esser before compression.",
    "Wide stereo on pads, anchored kick/mono sub under 90 Hz.",
    "Sidechain ducking light on pads from kick; release tuned to groove.",
    "Reference pass at ~-14 LUFS integrated; true-peak under -1 dBTP.",
    "Stem prep: drums / bass / music / FX; print 24-bit WAV safety.",
    "Reverb sends: short plate on claps, long hall on pads, predelay ~35 ms.",
    "Saturation on bass bus only; mids clean for translation on phones.",
    "Automation pass on master: -0.3 dB dip pre-chorus lift.",
]

_PROD_DESC_B = [
    "Saturation: tape + console color stacked lightly.",
    "Mix notes: tighten low mids around 250 Hz on music bus.",
    "Master chain: EQ -> comp -> clipper -> limiter; clipper barely tickling.",
    "Arrangement: intro hook in 8 bars; first drop at chorus A.",
    "Editing: crossfades on ambient tails to kill clicks.",
    "Monitoring: A/B on NS-10 + full-range; check mono collapse.",
    "FX: delay throws on last word of hook; feedback ~28%.",
    "Dynamics: multiband only on bass; wideband comp on mix.",
    "Tuning: bass guitar cents nudged at chorus for pocket.",
    "Export: 48 kHz session, dither on final 16-bit if needed.",
    "Rough balance before processing; faders-first philosophy.",
    "QC: headphone pass for sibilance and ear fatigue.",
]

_PROD_COMMENTS_A = [
    "Bounce: pre-master instrumental for sync pitch.",
    "Stems printed; no processing on master fader yet.",
    "Rough mix v3 — client notes pending on bridge.",
    "Alt take flagged: tighter kick sample swapped in drop.",
    "Session tempo map locked; no warp on live drums.",
    "ADR bleed check: none; room tone under dialogue bed.",
    "Print: 24/48 WAV; filenames match ISRC placeholders.",
    "Comping: best phrases from takes 2–5 on chorus double.",
    "HPF audit on every channel; nothing useless sub-30 Hz.",
    "Clip gain staged before EQ; clip indicators clean.",
    "Subgroup: parallel NY compression on room mics.",
    "Delivery spec: -16 LUFS short-term peaks noted for streaming.",
]

_PROD_COMMENTS_B = [
    "TODO: recall vocal chain after mic change.",
    "Safe copy on cloud + local RAID; checksum verified.",
    "Mix bus: linear phase EQ only on surgical moves.",
    "Automation snapshot saved before last client pass.",
    "Track sheet: mic list + preamp settings in session notes.",
    "Rough vocoder send muted — revisit after hook rewrite.",
    "Limiter bypassed for stem export; ceiling +0.3 dB IT.",
    "Clock: external 10 MHz; interface locked.",
    "Version tag in session folder: _mix2024_working.",
    "Loudness match reference track imported to -23 LUFS for A/B.",
    "MIDI frozen on arps; CPU headroom for overdubs.",
    "Backup: incremental after each comping pass.",
]


def producer_session_description(path: str, index: int, title: str, rel: str) -> str:
    h = (hash(path) ^ (index * 524_287)) & 0xFFFFFFFF
    a = _PROD_DESC_A[h % len(_PROD_DESC_A)]
    b = _PROD_DESC_B[(h // 13) % len(_PROD_DESC_B)]
    return f"{a} {b} Track: {title}. Reel: {rel}."


def producer_session_comments(path: str, index: int, album: str, rel: str) -> str:
    h = (hash(path + "\0comments") ^ index) & 0xFFFFFFFF
    a = _PROD_COMMENTS_A[h % len(_PROD_COMMENTS_A)]
    b = _PROD_COMMENTS_B[(h // 11) % len(_PROD_COMMENTS_B)]
    return f"{a} {b} Album context: {album}. Lane ref: {rel}."


def track_no_from_frame(trck) -> str:
    if trck is None:
        return ""
    text = "/".join(getattr(trck, "text", []) or [])
    m = re.match(r"^(\d+)", text.strip())
    return m.group(1) if m else ""


def year_from_tags(audio: MP3) -> str:
    for key in ("TDRC", "TYER", "TORY"):
        frame = audio.get(key)
        if frame is None:
            continue
        raw = getattr(frame, "text", []) or []
        text = "".join(str(x) for x in raw).strip()
        m = re.search(r"(19\d{2}|20\d{2})", text)
        if m:
            return m.group(1)
    return ""


def grouping_text(audio: MP3) -> str:
    """Apple 'Grouping' / French 'Regroupement' (often GRP1 in ID3)."""
    return id3_text_from_frame(audio.get("GRP1"))


def fake_tempo(path: str) -> str:
    return str(70 + (hash(path) % 61))


# Fictitious imprint names — reused across many rows (not real catalog data).
FAKE_RECORD_LABELS = (
    "Ultimae Records",
    "Hospital Productions",
    "Metalheadz",
    "Critical Music",
    "31 Recordings",
    "Exit Records",
    "Dispatch Recordings",
    "Vision Recordings",
    "Subtitles Music",
    "Drumcode",
    "Cocoon Recordings",
    "Warp Records",
    "Ninja Tune",
    "Aleph Zero",
    "Abstrakt Dimensions",
    "Grey Area Audio",
    "Northscape Imprint",
    "Pulseweight Ltd",
)


def invented_label(path: str, index: int) -> str:
    """~50% empty; otherwise a deterministic pick from FAKE_RECORD_LABELS (many notes share each name)."""
    if index % 2 != 0:
        return ""
    pick = (hash(path + "\x1flabel") ^ (index * 2654435761)) % len(FAKE_RECORD_LABELS)
    return FAKE_RECORD_LABELS[pick]


def deterministic_favorite(index: int) -> str:
    """At least 25% favorites: every 4th row (deterministic, stable across regenerations)."""
    return "true" if index % 4 == 0 else "false"


def indicates_mix_from_grouping(text: str) -> bool:
    """True when Grouping / Regroupement (GRP1) signals a DJ or continuous mix, not a generic label."""
    s = text.strip()
    if not s:
        return False
    lowered = s.lower()
    if "dj mix" in lowered or "continuous mix" in lowered:
        return True
    return bool(re.search(r"\bmix(es)?\b", s, re.I))


def row_from_mp3(path: str, rel: str, index: int, now_ms: int) -> list[str]:
    rel_l = rel.replace("\\", "/")
    is_compilation = "/Compilations/" in f"/{rel_l}/" or rel_l.startswith("Compilations/")

    try:
        audio = MP3(path)
    except Exception:
        audio = None

    if audio is not None:
        artist = tpe1_artist_from_frame(audio.get("TPE1"))
        album = id3_text_from_frame(audio.get("TALB"))
        title = id3_text_from_frame(audio.get("TIT2"))
        genre = id3_text_from_frame(audio.get("TCON"))
        length = float(getattr(audio.info, "length", 0) or 0)
        trk = track_no_from_frame(audio.get("TRCK"))
        yr = year_from_tags(audio)
        mix_group = grouping_text(audio)
    else:
        artist = album = title = genre = trk = yr = ""
        mix_group = ""
        length = 0.0

    base = os.path.basename(path)
    stem = os.path.splitext(base)[0]
    if not title:
        title = stem.strip() or "Untitled"

    parts = rel_l.split("/")
    if not artist:
        artist = "Various Artists" if is_compilation else (parts[0].strip() if parts else "Unknown Artist")
        if not artist:
            artist = "Unknown Artist"

    if not album:
        album = parts[-2].strip() if len(parts) >= 2 else "Unknown Album"
        if not album:
            album = "Unknown Album"

    if not genre:
        genre = "Electronic"

    if length <= 1:
        length = 240.0

    start, end, dur = clip_start_end_duration_hms(length, path, index)

    if not yr:
        yr = "2000"

    if trk:
        n = int(trk)
        if n < 1 or n > 999:
            trk = ""
    if not trk:
        m = re.match(r"^(\d+)", stem)
        if m:
            n = int(m.group(1))
            if 1 <= n <= 999:
                trk = str(n)

    is_mix = indicates_mix_from_grouping(mix_group)

    desc = producer_session_description(path, index, title, rel_l)
    comments = producer_session_comments(path, index, album, rel_l)
    label = invented_label(path, index)
    tempo = fake_tempo(path)

    created_ms = invented_created_ms(path, index, now_ms)
    updated_cell = invented_updated_ms_or_empty(created_ms, path, index, now_ms)

    return [
        str(uuid.uuid4()),
        str(created_ms),
        updated_cell,
        artist,
        album,
        title,
        genre,
        start,
        end,
        desc,
        yr,
        dur,
        trk,
        tempo,
        label,
        "true" if is_compilation else "false",
        "true" if is_mix else "false",
        deterministic_favorite(index),
        comments,
    ]


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--music-root", required=True)
    parser.add_argument("--output", required=True)
    args = parser.parse_args()

    root = os.path.abspath(args.music_root)
    out_path = os.path.abspath(args.output)

    mp3_paths: list[tuple[str, str]] = []
    for dirpath, _, files in os.walk(root):
        for name in files:
            if not name.lower().endswith(".mp3"):
                continue
            full = os.path.join(dirpath, name)
            rel = os.path.relpath(full, root)
            mp3_paths.append((full, rel))

    mp3_paths.sort(key=lambda x: x[1].lower())

    now_ms = now_utc_ms()

    buf = io.StringIO()
    buf.write(";".join(CSV_HEADER) + "\n")

    for i, (full, rel) in enumerate(mp3_paths):
        cells = row_from_mp3(full, rel, i, now_ms)
        buf.write(";".join(escape_semicolon_field(c) for c in cells) + "\n")

    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    with open(out_path, "w", encoding="utf-8", newline="\n") as f:
        f.write(buf.getvalue())

    n = len(mp3_paths)
    print(f"Wrote {out_path} with {n} data rows.")


if __name__ == "__main__":
    main()
