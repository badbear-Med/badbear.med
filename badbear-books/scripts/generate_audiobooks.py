#!/usr/bin/env python3
"""Create narrated MP3s from BADBEAR.BOOKS chapter HTML. Needs espeak-ng + ffmpeg."""
import argparse, json, re, shutil, subprocess, tempfile
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BOOKS = ("wajomeismo-puro", "wajomeismo-masculino", "wajomeismo-femenino")
VOID = {"br", "img", "hr", "input", "meta", "link", "source", "wbr"}

class Extractor(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack = []
        self.modes = []
        self.hidden = []
        self.parts = {"original": [], "growth": []}

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        classes = set(a.get("class", "").split())
        parent = self.modes[-1] if self.modes else None
        mode = "growth" if "chapter-expansion" in classes else ("original" if "book-text" in classes and parent is None else parent)
        hidden = (self.hidden[-1] if self.hidden else False) or tag in ("script", "style", "button", "nav")
        if tag in VOID:
            if tag == "br" and mode and not hidden:
                self.parts[mode].append(" ")
            return
        self.stack.append(tag)
        self.modes.append(mode)
        self.hidden.append(hidden)
        if mode and not hidden and tag in ("p", "h1", "h2", "h3", "h4", "li"):
            self.parts[mode].append(" ")

    def handle_endtag(self, tag):
        if tag in VOID:
            return
        for i in range(len(self.stack) - 1, -1, -1):
            if self.stack[i] == tag:
                del self.stack[i:]
                del self.modes[i:]
                del self.hidden[i:]
                break

    def handle_data(self, text):
        if self.modes and self.modes[-1] and not self.hidden[-1] and text.strip():
            self.parts[self.modes[-1]].append(text + " ")

def extract(path):
    parser = Extractor()
    parser.feed(path.read_text(encoding="utf-8"))
    return {k: re.sub(r"\s+", " ", "".join(v)).strip() for k, v in parser.parts.items()}

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--output", type=Path, required=True)
    ap.add_argument("--book", choices=BOOKS)
    ap.add_argument("--voice", default="es")
    args = ap.parse_args()
    for binary in ("espeak-ng", "ffmpeg"):
        if not shutil.which(binary):
            ap.error(binary + " is required")
    catalog = {}
    for book in ((args.book,) if args.book else BOOKS):
        for html in sorted((ROOT / book).glob("*.html")):
            if not (html.stem.startswith("capitulo-") or html.stem in ("apertura", "prologo", "epilogo")):
                continue
            data = extract(html)
            modes = {
                "original": data["original"],
                "growth": data["growth"],
                "all": " ".join(filter(None, (data["original"], data["growth"]))),
            }
            for scope, text in modes.items():
                if not text:
                    continue
                relative = f"{book}/{html.stem}/{scope}.mp3"
                dst = args.output / relative
                dst.parent.mkdir(parents=True, exist_ok=True)
                with tempfile.TemporaryDirectory() as td:
                    wav = Path(td) / "speech.wav"
                    subprocess.run(["espeak-ng", "-v", args.voice, "-s", "145", "-w", str(wav), "--stdin"], input=text, text=True, check=True)
                    subprocess.run(["ffmpeg", "-nostdin", "-loglevel", "error", "-y", "-i", str(wav), "-codec:a", "libmp3lame", "-b:a", "48k", str(dst)], check=True)
                catalog.setdefault(book, {}).setdefault(html.stem, {})[scope] = relative
                print("Created", relative, flush=True)
    args.output.mkdir(parents=True, exist_ok=True)
    (args.output / "manifest.json").write_text(json.dumps({"version": 1, "chapters": catalog}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

if __name__ == "__main__":
    main()
