#!/usr/bin/env python3
"""Add newly uploaded R2 music objects to the existing BADBEAR.MUSIC catalog.

Reads an AWS CLI S3 ListObjectsV2 JSON response from stdin or a file.
Does NOT edit, rename, move, or delete anything in Cloudflare R2.
Does NOT remove, reorder, or rewrite existing track records.
"""
import argparse
import json
import re
import sys
import unicodedata
from pathlib import Path

PREFIX = "badbear-music/audios/"
AUDIO_EXTENSIONS = {".mp3", ".wav", ".m4a", ".flac", ".ogg", ".aac", ".opus"}


def slug(text):
    text = unicodedata.normalize("NFKD", text)
    text = "".join(ch for ch in text if not unicodedata.combining(ch))
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-") or "track"


def title(filename):
    stem = Path(filename).stem
    return re.sub(r"\s+", " ", stem.replace("_", " ").strip()) or stem


def library_name(folder):
    special = {
        "bachata": "Bachata",
        "huayno": "Huayno",
        "badbear-latin": "Badbear Latin",
        "badbear.cumbia": "Badbear Cumbia",
        "badbear.salsa": "Badbear Salsa",
        "badbear.urban": "Badbear Urban",
        "badbear.valada": "Badbear Balada",
        "musica variada": "Música variada",
    }
    return special.get(folder, folder.replace(".", " ").replace("-", " ").title())


def synchronize(source, objects):
    marker = "  const libraries = "
    start = source.find(marker)
    if start == -1:
        raise ValueError("Cannot locate libraries in catalog.js")
    array_start = start + len(marker)
    decoder = json.JSONDecoder()
    libraries, consumed = decoder.raw_decode(source[array_start:].lstrip())
    offset = len(source[array_start:]) - len(source[array_start:].lstrip())
    end = array_start + offset + consumed
    if not isinstance(libraries, list):
        raise ValueError("Catalog libraries must be a JSON array")
    by_folder = {}
    known = set()
    for library in libraries:
        for track in library.get("tracks", []):
            known.add(track["src"])
            folder = track["src"].split("/", 2)
            if len(folder) == 3:
                by_folder[folder[1]] = library

    added = []
    new_libraries = []
    keys = sorted({entry.get("Key", "") for entry in objects.get("Contents", [])})
    for key in keys:
        if not key.startswith(PREFIX):
            continue
        relative = key[len(PREFIX):]
        pieces = relative.split("/")
        if len(pieces) != 2:
            continue  # do not guess libraries from nested directories
        folder, filename = pieces
        if not folder or not filename or Path(filename).suffix.lower() not in AUDIO_EXTENSIONS:
            continue
        src = "audios/" + relative
        if src in known:
            continue
        library = by_folder.get(folder)
        if library is None:
            library = {
                "id": slug(folder),
                "name": library_name(folder),
                "accent": "orange",
                "tracks": [],
            }
            if any(item["id"] == library["id"] for item in libraries):
                raise ValueError("Duplicate generated library id: " + library["id"])
            libraries.append(library)
            by_folder[folder] = library
            new_libraries.append(library["name"])
        ids = {track["id"] for track in library["tracks"]}
        base_id = slug(filename.rsplit(".", 1)[0])
        track_id = f"{library['id']}-{base_id}"
        suffix = 2
        while track_id in ids:
            track_id = f"{library['id']}-{base_id}-{suffix}"
            suffix += 1
        library["tracks"].append({"id": track_id, "title": title(filename), "src": src})
        known.add(src)
        added.append(src)

    if not added:
        return source, added, new_libraries
    updated = source[:array_start] + json.dumps(libraries, ensure_ascii=False, indent=2) + source[end:]
    return updated, added, new_libraries


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--objects", required=True, help="S3 ListObjectsV2 JSON path")
    parser.add_argument("--catalog", default="badbear-music/catalog.js")
    args = parser.parse_args()
    catalog_path = Path(args.catalog)
    original = catalog_path.read_text(encoding="utf-8")
    objects = json.loads(Path(args.objects).read_text(encoding="utf-8"))
    if objects.get("IsTruncated"):
        raise ValueError("R2 listing is truncated; retrieve every page before syncing")
    updated, added, new_libraries = synchronize(original, objects)
    if added:
        catalog_path.write_text(updated, encoding="utf-8")
    print(f"New libraries: {len(new_libraries)}; added tracks: {len(added)}")
    for name in new_libraries:
        print("NEW LIBRARY: " + name)
    for name in added:
        print("NEW TRACK: " + name)


if __name__ == "__main__":
    main()
