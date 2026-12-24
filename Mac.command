#!/bin/zsh -f
set -eu
cd "${0:A:h}/Mapping"
base="$HOME/Library/Containers/org.mixxx.mixxx/Data/Library/Application Support/Mixxx"
if [[ ! -d "$base" ]]; then
  print "Open Mixxx once first. For a custom location follow README.md."
  exit 1
fi
dest="$base/controllers"
mkdir -p "$dest"
files=(Xponent01.js Xponent01.midi.xml)
for f in $files; do
  [[ -s "$f" ]] || exit 1
  if [[ -e "$dest/$f" || -L "$dest/$f" ]]; then
    cmp -s "$f" "$dest/$f" || { print "Existing file differs. No files copied: $f"; exit 1; }
  fi
done
for f in $files; do
  [[ -e "$dest/$f" ]] || cp -n "$f" "$dest/$f"
  cmp "$f" "$dest/$f"
done
print 'Mapping installed. In Mixxx Preferences > Controllers select Xponent | Two Decks 0.1 and enable it.'
open -a Mixxx
