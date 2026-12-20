#!/usr/bin/env python3
"""Enrich mp3-library-collection.csv from Apple Music library export."""

from __future__ import annotations

import argparse
import csv
import hashlib
import plistlib
import random
import re
from pathlib import Path

CSV_PATH = Path(__file__).with_name("mp3-library-collection.csv")

DESCRIPTION_OPENINGS = [
    "That moment when the",
    "Hard not to notice how the",
    "Still chasing that",
    "Caught a flash of",
    "Obsessed with the way the",
    "The whole groove pivots once the",
    "Tiny detail worth stealing:",
    "Second-drop energy hits when the",
    "Intro tease finally gives way to the",
    "The pocket opens up as the",
    "Left-field move:",
    "Under the surface, the",
    "That transition where the",
    "Feels like the track breathes through the",
    "Would sample the",
    "The tension releases via the",
    "First listen hook was the",
    "Rhythm section locks because the",
    "Unexpected color from the",
    "Mood shift driven by the",
    "Kept rewinding the",
    "Classic move:",
    "Modern twist on the",
    "Barely there until the",
    "Everything gels around the",
]

DESCRIPTION_CORES = [
    "reese bass starts crawling under the break",
    "amen chop gets pitched down half a tone",
    "sub roll drops into a clean 808-style tail",
    "ghost snare fills start ghosting the backbeat",
    "halftime switch loosens the hats without losing drive",
    "rimshot shuffle pulls the groove forward",
    "pad stab marks the downbeat like a cue",
    "vocal snippet feels sampled but sits perfectly dry",
    "roller groove keeps the bass static while tops move",
    "tearout impact hits with almost no warning",
    "two-step swing shows up in the percussion bed",
    "breakbeat edit disguises a simple four-on-the-floor",
    "modulated tom run sets up the drop",
    "filtered noise sweep hides the kick mute",
    "tape-warped chord blooms into the room",
    "field recording layer adds grit under the kick",
    "slow filter sweep opens the stereo field",
    "granular cloud hovers before the motif returns",
    "distant motif repeats with one note changed",
    "modular drift keeps changing the harmonic center",
    "reverb wash makes the tail feel infinite",
    "909 rim pattern tightens against the clap",
    "rumble kick sits mono while tops go wide",
    "acid squelch line climbs one semitone per bar",
    "hat pattern shifts from straight to triplet feel",
    "synth drone holds while the bass does the work",
    "filter climb on the lead feels hands-on, not automated",
    "analog bass line pushes the chorus forward",
    "stacked chorus vocals widen without getting messy",
    "gated reverb snare defines the backbeat",
    "arp figure interlocks with the bass in 3/4 over 4/4",
    "call-and-response between synth and vocal ad-lib",
    "muted trumpet sample feels dusty and human",
    "piano chord voicing avoids the obvious root on top",
    "string pad inverts when the hook returns",
    "percussion loop drops out for one bar of pure sub",
    "delay throw on the last syllable pulls you into the next section",
    "reverse cymbal is short — almost editorial, not cliché",
    "sidechain pump is felt more than heard on the pads",
    "octave jump in the bass line resets the energy",
]

DESCRIPTION_CONTEXTS = [
    "before the kick slams back in",
    "right as the hats tighten for the second phrase",
    "when the sub finally unlocks in mono",
    "through the breakdown without losing tempo feel",
    "into the second chorus with more aggression",
    "after the DJ-friendly intro strip",
    "where the mix breathes for half a bar",
    "as the ride creeps in on the offbeats",
    "during the bridge when everything thins out",
    "on the last eight before the outro loop",
    "while the percussion drops to a single shaker",
    "once the reverb tail is the only thing left",
    "exactly where a drop would be expected — but doesn't come",
    "when the bass swaps patch without stopping the groove",
    "as the stereo image collapses to center for one hit",
    "where the groove feels almost broken — on purpose",
    "during the long mix transition with no kick",
    "when the energy dips but the tension stays",
    "over the dubby tail that keeps rolling",
    "at the handoff between two tracks in the mix",
]

DESCRIPTION_TAGS = [
    "Worth building a sketch around this feel.",
    "Could translate to a 16-bar loop in {genre}.",
    "Reference for a future sound-design session.",
    "Reminds me to leave space before the drop.",
    "Good lesson in restraint — less notes, more impact.",
    "Steal the timing, not the timbre.",
    "Note to self: try this with a darker kick.",
    "Might work as a transition tool in a live set.",
    "File under: groove research.",
    "Perfect example of tension without clutter.",
]

COMMENT_LINES_A = [
    "Session note: HPF everything non-bass below 35 Hz on the mix bus.",
    "Printed a safety bounce before touching the master fader.",
    "Checked mono compatibility on phones — low mids held up.",
    "A/B against reference at matched loudness (~-14 LUFS integrated).",
    "Kept faders-first balance; plugins only for intent, not habit.",
    "Parallel compression on drums, blend around 15% for snap.",
    "De-esser before vocal comp; sibilance tamed without dulling.",
    "Sidechain send to bass bus, release synced to groove (~120 ms).",
    "EQ move: narrow cut at 320 Hz on pad stack, +2 dB air at 12 kHz.",
    "Pan automation on delay return, 30% wide for the hook only.",
    "Stem export: drums / bass / music / FX, 24-bit WAV.",
    "Limiter ceiling -1.0 dBTP; true-peak watch on inter-sample peaks.",
    "Tape saturation on group bus, drive barely tickling the meter.",
    "NY compression on room mics, crush return filtered above 200 Hz.",
    "Delay throw automated on last word; feedback trimmed to 25%.",
    "Sub group mono below 120 Hz; sides high-passed gently.",
    "Recall snapshot saved before client notes pass.",
    "CPU headroom check: freeze heavy synth tracks pre-bounce.",
    "Clock locked to interface; no drift on long mix recordings.",
    "Marked alternate take in folder — tighter kick in drop.",
    "Rough mix v4 — bridge still pending arrangement call.",
    "M/S EQ on master for width, minimal on low end.",
    "Clipper on drum bus for transient control, not loudness.",
    "Vocal rider printed; manual automation kept for ad-libs.",
    "Reverb send high-pass at 400 Hz to keep mud out.",
    "Multiband on bass only; wideband comp avoided on full mix.",
    "Checked phase on layered claps — flipped one sample.",
    "Dither only on final 16-bit export; 24-bit master archived.",
    "Gain staging: peaks around -12 dBFS on channels pre-bus.",
    "Marked loop points for DJ use — intro clean, outro long.",
]

COMMENT_LINES_B = [
    "TODO: revisit snare sample after room mic comp.",
    "Client asked for louder chorus — revisit with multiband, not limiter.",
    "Backup verified on RAID + cloud after this pass.",
    "Filter automation copied to second project for remix idea.",
    "Noise floor OK on quiet intro; no gating needed.",
    "Kick/sub relationship solid on club system test.",
    "Edit: crossfades on ambient tails to kill clicks.",
    "Marked favorite for beta search tests (fav filter).",
    "Search keywords to hit later: sidechain, reese, roller, dub.",
    "Left comment for future me: don't overdo stereo widening on subs.",
    "Tempo map locked; no elastic audio on live drums.",
    "Instrumental bounce exported for sync pitch deck.",
    "Vocal chain: 1073-style pre → LA-style comp → tape delay.",
    "Drum bus: SSL-style comp, slow attack, fast release.",
    "Saturation stack: tape + console color, very light.",
    "Automation snapshot before last-minute level ride.",
    "Mix note: leave 3 dB headroom on 2-bus pre-master.",
    "Checked translation on earbuds — mids still readable.",
    "Marked section for sample clearance research.",
    "Reference track imported at -23 LUFS for honest A/B.",
    "Subtle chorus widener on synth hook, mono-safe.",
    "Print pre-master instrumental for licensing folder.",
    "Session tempo {tempo} BPM — grid only for overdubs.",
]

COMMENT_LINES_B_MIX = [
    "Long-form mix: note hh:mm:ss timestamps in description fields.",
    "Marked loop points for DJ use — intro clean, outro long.",
    "Checked energy arc over full runtime before noting timestamps.",
]

COMMENT_LINES_C = [
    "Album context: {album}.",
    "Artist lane: {artist}.",
    "Track ref: {title}.",
    "Genre tag in library: {genre}.",
    "Duration synced from Music.app export ({duration}).",
]

COMMENT_MIX = "Mix flag synced from Regroupement=Mixes in Music.app."
COMMENT_COMPILATION = "Compilation flag synced from Music.app metadata."


def norm(value: str) -> str:
    return re.sub(r"\s+", " ", (value or "").strip().lower())


def ms_to_hms(ms: int) -> str:
    total = max(0, int(round(ms / 1000)))
    hours, rem = divmod(total, 3600)
    minutes, seconds = divmod(rem, 60)
    return f"{hours:02d}:{minutes:02d}:{seconds:02d}"


def hms_to_seconds(value: str) -> int:
    value = (value or "").strip()
    if not value:
        return 0
    parts = value.split(":")
    if len(parts) == 3:
        hours, minutes, seconds = (int(p) for p in parts)
        return hours * 3600 + minutes * 60 + seconds
    if len(parts) == 2:
        minutes, seconds = (int(p) for p in parts)
        return minutes * 60 + seconds
    return int(parts[0])


def make_rng(*parts: object) -> random.Random:
    seed = int(hashlib.sha256("|".join(str(p) for p in parts).encode()).hexdigest()[:16], 16)
    return random.Random(seed)


def genre_vocab(genre: str) -> list[str]:
    g = norm(genre)
    if "drum" in g and "bass" in g:
        return [
            "roller",
            "reese",
            "amen",
            "sub-heavy",
            "halftime",
            "neuro",
            "liquid",
            "jump-up",
        ]
    if "ambient" in g or "drone" in g:
        return ["pad", "tape-haze", "field-rec", "modular", "dubby", "slow-evolve", "granular"]
    if "techno" in g or "electro" in g:
        return ["rumble", "909", "acid", "warehouse", "hypnotic", "filter-sweep"]
    if "dubstep" in g or "garage" in g or "bass" in g:
        return ["wobble", "two-step", "sub-drop", "skippy", "dark-garage"]
    if "house" in g:
        return ["disco-sample", "open-hat", "piano-stab", "four-on-the-floor"]
    return ["groove", "texture", "hook", "transition", "mood", "pulse"]


def build_description(row: dict, index: int, used: set[str]) -> str:
    rng = make_rng("desc", index, row["artist"], row["title"], row["album"])
    genre = row["genre"] or "Electronic"
    tags = genre_vocab(genre)

    for _ in range(64):
        opening = rng.choice(DESCRIPTION_OPENINGS)
        core = rng.choice(DESCRIPTION_CORES)
        context = rng.choice(DESCRIPTION_CONTEXTS)
        tag = rng.choice(DESCRIPTION_TAGS).format(genre=genre)
        flavor = rng.choice(tags)
        if row["isMix"] == "true":
            text = (
                f"Long-form mix moment ({flavor}): {opening.lower()} {core} {context}. "
                f"Marked for timestamp QA across {row['duration']} runtime. {tag}"
            )
        else:
            text = f"{opening} {core} {context}. {tag} ({flavor} lane in {genre}.)"
        if text not in used:
            used.add(text)
            return text

    fallback = (
        f"{row['title']} — {rng.choice(DESCRIPTION_CORES)} {rng.choice(DESCRIPTION_CONTEXTS)} "
        f"({genre}, {rng.choice(tags)})."
    )
    used.add(fallback)
    return fallback


def build_comment(row: dict, index: int, used: set[str]) -> str:
    rng = make_rng("comment", index, row["id"], row["title"])
    tempo = row["tempo"] or "unset"
    meta_lines = list(COMMENT_LINES_C)
    if row["isMix"] == "true":
        meta_lines.append(COMMENT_MIX)
    if row["isCompilation"] == "true":
        meta_lines.append(COMMENT_COMPILATION)

    for _ in range(64):
        a = rng.choice(COMMENT_LINES_A)
        b_pool = COMMENT_LINES_B + (COMMENT_LINES_B_MIX if row["isMix"] == "true" else [])
        b = rng.choice(b_pool).format(tempo=tempo)
        c = rng.choice(meta_lines).format(
            album=row["album"],
            artist=row["artist"],
            title=row["title"],
            genre=row["genre"],
            duration=row["duration"],
        )
        parts = [a, b, c]
        rng.shuffle(parts)
        text = " ".join(parts)
        if text not in used:
            used.add(text)
            return text

    fallback = f"{rng.choice(COMMENT_LINES_A)} Track: {row['title']}."
    used.add(fallback)
    return fallback


def build_event_window(duration_seconds: int, index: int, is_mix: bool) -> tuple[str, str]:
    rng = make_rng("window", index, duration_seconds, is_mix)
    if duration_seconds <= 0:
        return "00:00:00", "00:00:00"

    if duration_seconds <= 8:
        start = 0
        end = max(1, duration_seconds - 1)
        return ms_to_hms(start * 1000), ms_to_hms(end * 1000)

    if is_mix or duration_seconds >= 3600:
        start = rng.randint(60, min(max(120, duration_seconds // 3), max(120, duration_seconds - 120)))
        span = rng.randint(120, min(480, max(180, duration_seconds // 10)))
        end = min(duration_seconds - 5, start + span)
    elif duration_seconds <= 180:
        start = rng.randint(5, max(6, min(40, duration_seconds // 3)))
        max_span = max(1, min(60, duration_seconds - start - 1))
        span = rng.randint(1, max(15, max_span)) if max_span >= 15 else rng.randint(1, max_span)
        end = min(duration_seconds - 1, start + span)
    else:
        start = rng.randint(10, max(11, int(duration_seconds * 0.55)))
        max_span = max(1, min(180, int((duration_seconds - start) * 0.35)))
        span = rng.randint(20, max(20, max_span)) if max_span >= 20 else rng.randint(1, max_span)
        end = min(duration_seconds - 2, start + span)

    if end <= start:
        end = min(duration_seconds - 1, start + 10)
    return ms_to_hms(start * 1000), ms_to_hms(end * 1000)


def load_xml_index(xml_path: Path) -> dict[tuple[str, str, str], dict]:
    with xml_path.open("rb") as handle:
        library = plistlib.load(handle)

    index: dict[tuple[str, str, str], dict] = {}
    for track in library["Tracks"].values():
        if track.get("Track Type") != "File":
            continue
        key = (norm(track.get("Artist", "")), norm(track.get("Name", "")), norm(track.get("Album", "")))
        index.setdefault(key, track)
    return index


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Enrich mp3-library-collection.csv from an Apple Music library export."
    )
    parser.add_argument(
        "--xml-path",
        required=True,
        type=Path,
        help="Path to the Apple Music / iTunes library XML export.",
    )
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    xml_index = load_xml_index(args.xml_path)

    with CSV_PATH.open(newline="", encoding="utf-8") as handle:
        reader = csv.DictReader(handle, delimiter=";")
        fieldnames = reader.fieldnames
        rows = list(reader)

    used_descriptions: set[str] = set()
    used_comments: set[str] = set()
    unmatched = 0
    mix_updates = 0
    duration_updates = 0

    for index, row in enumerate(rows):
        key = (norm(row["artist"]), norm(row["title"]), norm(row["album"]))
        track = xml_index.get(key)
        if track is None:
            key_fallback = (norm(row["artist"]), norm(row["title"]), "")
            track = next(
                (
                    candidate
                    for candidate_key, candidate in xml_index.items()
                    if candidate_key[0] == key_fallback[0] and candidate_key[1] == key_fallback[1]
                ),
                None,
            )
        if track is not None:
            row["duration"] = ms_to_hms(track["Total Time"])
            row["isCompilation"] = "true" if track.get("Compilation") else "false"
            new_mix = "true" if track.get("Grouping") == "Mixes" else "false"
            if row["isMix"] != new_mix:
                mix_updates += 1
            row["isMix"] = new_mix
            duration_updates += 1
        else:
            unmatched += 1

        duration_seconds = hms_to_seconds(row["duration"])
        start, end = build_event_window(duration_seconds, index, row["isMix"] == "true")
        row["startTime"] = start
        row["endTime"] = end
        row["description"] = build_description(row, index, used_descriptions)
        row["comments"] = build_comment(row, index, used_comments)

    with CSV_PATH.open("w", newline="", encoding="utf-8") as handle:
        writer = csv.DictWriter(
            handle,
            fieldnames=fieldnames,
            delimiter=";",
            quoting=csv.QUOTE_MINIMAL,
            lineterminator="\n",
        )
        writer.writeheader()
        writer.writerows(rows)

    print(f"Updated {len(rows)} rows")
    print(f"XML matches: {len(rows) - unmatched}/{len(rows)} (unmatched: {unmatched})")
    print(f"Duration/isCompilation refreshed: {duration_updates}")
    print(f"isMix changes: {mix_updates}")
    print(f"Unique descriptions: {len(used_descriptions)}")
    print(f"Unique comments: {len(used_comments)}")


if __name__ == "__main__":
    main()
