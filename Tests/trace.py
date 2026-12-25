"""Summarize local Xponent trace JSON without publishing device information."""
import json
import sys
from collections import defaultdict
from pathlib import Path

def summarize(doc):
    if not isinstance(doc, dict) or doc.get("schema") != 1 or doc.get("columns") != ["ms","status","data1","data2"]:
        raise ValueError("expected Xponent trace schema 1")
    rows = doc.get("events")
    if not isinstance(rows, list) or not 1 <= len(rows) <= 20000:
        raise ValueError("expected 1 to 20000 events")
    groups = defaultdict(list)
    last = -1
    for i, row in enumerate(rows):
        if not isinstance(row,list) or len(row)!=4 or not all(type(v) is int for v in row):
            raise ValueError(f"invalid event {i}")
        ms, status, a, b = row
        kind = status & 240
        if ms < last or not (128 <= status <= 239 and kind in (128,144,176,224) and 0 <= a <= 127 and 0 <= b <= 127):
            raise ValueError(f"invalid time or MIDI bytes at {i}")
        last = ms
        key = 'pitch' if kind == 224 else f'CC {a}' if kind == 176 else f'note {a}'
        value = a+128*b if kind == 224 else 0 if kind == 128 else b
        groups[(1+(status&15),key)].append(value)
    print(f"{len(rows)} events in {last-rows[0][0]} ms. Channels are one-based.")
    if len(rows)==20000:
        print("Capture limit reached. Record shorter passes.")
    for (ch,key),values in sorted(groups.items()):
        detail = f"min {min(values)} max {max(values)}"
        if key.startswith("note"):
            off = values.count(0)
            detail = f"presses {len(values)-off} releases {off}"
        print(f"CH {ch:2}  {key:9}  {len(values):5}  {detail}")

if __name__ == "__main__":
    if len(sys.argv)!=2:
        sys.exit("Usage: python3 Tests/trace.py PATH_TO_TRACE")
    try:
        summarize(json.loads(Path(sys.argv[1]).read_text(encoding="utf-8")))
    except (ValueError,OSError) as exc:
        sys.exit(str(exc))
