"""The Headline From Crypto's Last Day - make.fun bounty entry
u-jackxyz72-the-headline-from-crypto-s-last-day-7da6dd4c

Reads the single-line newspaper headline from entry.txt (shipped beside
this program) and writes it, exactly, to /output/entry.txt.

Python 3 stdlib only. No network, no randomness, no wall-clock time:
two runs produce byte-identical output.
"""

import os
import sys

MAX_CHARS = 200


def entry_path() -> str:
    """entry.txt lives beside this program, wherever the grader runs it."""
    return os.path.join(os.path.dirname(os.path.abspath(__file__)),
                         "entry.txt")


def output_path() -> str:
    """The grader sets MAKEFUN_OUTPUT_DIR=/output; default to /output."""
    return os.path.join(os.environ.get("MAKEFUN_OUTPUT_DIR", "/output"),
                         "entry.txt")


def load_entry() -> str:
    with open(entry_path(), "r", encoding="utf-8", newline="") as fh:
        raw = fh.read()
    # A UTF-8 byte-order mark is an encoding artifact, not part of the
    # headline: strip one leading BOM so the entry starts with its first word.
    if raw.startswith("\ufeff"):
        raw = raw[1:]
    # entry.txt is one line; drop only the file's own trailing newline.
    entry = raw.rstrip("\r\n")
    if not 1 <= len(entry) <= MAX_CHARS:
        print(f"Entry is {len(entry)} chars, outside the 1-{MAX_CHARS} "
              f"range", file=sys.stderr)
        sys.exit(1)
    if "\n" in entry or "\r" in entry:
        print("Entry must be a single line", file=sys.stderr)
        sys.exit(1)
    if entry.strip() == "":
        print("Entry must not be empty or whitespace only", file=sys.stderr)
        sys.exit(1)
    return entry


def main() -> int:
    entry = load_entry()

    path = output_path()
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8", newline="\n") as fh:
        fh.write(entry)
    # The grader reads /output as a different user: make it world-readable.
    os.chmod(path, 0o644)

    # Read back and verify: exact content, one line, within the limit.
    with open(path, "r", encoding="utf-8", newline="") as fh:
        back = fh.read()
    if back != entry:
        print("Read-back mismatch: file content differs from entry",
              file=sys.stderr)
        return 1
    if len(back.split("\n")) != 1:
        print("Expected 1 line in entry.txt", file=sys.stderr)
        return 1

    size = len(back.encode("utf-8"))
    print(f"Wrote {len(entry)} chars ({size} bytes UTF-8) to {path}")
    print(f"Verified read-back: {back!r}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
