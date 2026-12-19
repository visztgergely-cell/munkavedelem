#!/usr/bin/env bash
# Static checks for the site. Usage: bash tests/check.sh
cd "$(dirname "$0")/.." || exit 1
fail=0
f() { echo "FAIL: $*"; fail=1; }

services="munkavedelem tuzvedelem kornyezetvedelem erintesvedelem villamvedelem munkaegeszsegugy oktatas tanfolyamok engedelyek"
pages="index.html"; for s in $services; do pages="$pages $s.html"; done

for p in $pages; do
  [ -f "$p" ] || { f "$p missing"; continue; }
  grep -q '<title>[^<]\+</title>' "$p" || f "$p: no title"
  grep -q '<meta name="description" content="[^"]\+"' "$p" || f "$p: no meta description"
  grep -q 'class="skip-link"' "$p" || f "$p: no skip link"
  for a in szolgaltatasok referenciak rolunk kapcsolat; do
    grep -q "href=\"\(index.html\)\?#$a\"" "$p" || f "$p: menu link #$a missing"
  done
  grep -q 'href="tel:+36209541018"' "$p" || f "$p: header phone missing"
  grep -q 'href="/' "$p" && f "$p: root-absolute href"
  for h in $(sed 's/<!--.*-->//' "$p" | grep -o '\(href\|src\)="[^"]*"' | sed 's/^[a-z]*="//; s/"$//; s/#.*//' | grep -v ':' | grep -v '^$'); do
    [ -f "$h" ] || f "$p: broken link $h"
  done
done

# anchors on the main page
for a in szolgaltatasok referenciak rolunk kapcsolat; do grep -q "id=\"$a\"" index.html || f "index.html: section #$a missing"; done
for s in $services; do grep -q "href=\"$s.html\"" index.html || f "index.html: no link to $s"; done
grep -q 'src="img/hero.jpg"' index.html || f "index.html: hero image missing"
for p in $pages; do grep -q 'brand-float"><a href="index.html">Fire-Work Safety Kft.</a></p>' "$p" || f "$p: brand home link missing"; done
grep -q '2008-ban' index.html && grep -q '25 év' index.html || f "index.html: stats missing"
n=$(grep -c '<li class="ref"' index.html); [ "$n" = 30 ] || f "index.html: $n references, want 30"
[ "$(grep -c 'target="_blank" rel="noopener"' index.html)" = 8 ] || f "index.html: want 8 client links (dead ones unlinked 2026-12-19)"

grep -l 'Ésszerűbb' *.html >/dev/null 2>&1 && f "'Ésszerűbb' still present"
grep -q 'Észszerűbb' tuzvedelem.html || f "tuzvedelem.html: 'Észszerűbb' missing"

chk() { grep -qF "$2" "$1" 2>/dev/null || f "$1: missing text '$2'"; }
chk munkavedelem.html "Némi aggodalommal gondol arra"
chk munkavedelem.html "Ügyfeleink képviselete a hatóságokkal szemben"
chk tuzvedelem.html "Országos Tűzvédelmi Szabályzat"
chk kornyezetvedelem.html "Telephely-engedélyeztetési eljárás"
chk erintesvedelem.html "kettős és megerősített szigetelésű berendezések minősítése"
chk villamvedelem.html "két felhő között keletkező nagyfeszültségű villamos kisülés"
chk munkaegeszsegugy.html "elegendő számú oktatott elsősegélynyújtó van-e"
chk oktatas.html "tegyék rendszeressé a szakmai képzéseket"
chk tanfolyamok.html "Könnyű- és nehézgépkezelői tanfolyam"
chk engedelyek.html "Pontforrás-engedélyek"
chk index.html "2008-ban alakult két munkavédelemmel"
chk index.html "1993. évi XCIII. törvény"
chk index.html "info@munkavedelemcenter.hu"
chk index.html "+36-26-310-446"

grep -q ':focus-visible' style.css || f "style.css: no :focus-visible"
grep -q 'prefers-reduced-motion' style.css || f "style.css: no reduced-motion rule"

[ $fail = 0 ] && echo OK
exit $fail
