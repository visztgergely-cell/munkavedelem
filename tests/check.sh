#!/usr/bin/env bash
# Static checks for the multi-page site. Usage: bash tests/check.sh
cd "$(dirname "$0")/.." || exit 1
fail=0
f() { echo "FAIL: $*"; fail=1; }

pages="index.html szolgaltatasok.html munkavedelem.html tuzvedelem.html kornyezetvedelem.html erintesvedelem.html villamvedelem.html munkaegeszsegugy.html oktatas.html tanfolyamok.html engedelyek.html referenciak.html kapcsolat.html"

for p in $pages; do
  [ -f "$p" ] || { f "$p missing"; continue; }
  grep -q '<title>[^<]\+</title>' "$p" || f "$p: no title"
  grep -q '<meta name="description" content="[^"]\+"' "$p" || f "$p: no meta description"
  grep -q 'class="skip"' "$p" || f "$p: no skip link"
  for h in index.html szolgaltatasok.html referenciak.html kapcsolat.html; do
    grep -q "href=\"$h\"" "$p" || f "$p: menu link $h missing"
  done
  grep -q 'aria-current="page"' "$p" || f "$p: no aria-current"
  grep -q 'href="/' "$p" && f "$p: root-absolute href"
  # every local href resolves
  for h in $(sed 's/<!--.*-->//' "$p" | grep -o '\(href\|src\)="[^"]*"' | sed 's/^[a-z]*="//; s/"$//; s/#.*//' | grep -v ':' | grep -v '^$'); do
    [ -f "$h" ] || f "$p: broken link $h"
  done
done

titles=$(for p in $pages; do grep -o '<title>[^<]*' "$p" 2>/dev/null; done | sort | uniq -d)
[ -z "$titles" ] || f "duplicate titles: $titles"

grep -l 'Ésszerűbb' *.html >/dev/null 2>&1 && f "'Ésszerűbb' still present"
grep -q 'Észszerűbb' tuzvedelem.html 2>/dev/null || f "tuzvedelem.html: 'Észszerűbb' missing"

chk() { grep -qF "$2" "$1" 2>/dev/null || f "$1: missing text '$2'"; }
chk munkavedelem.html "Némi aggodalommal gondol arra"
chk munkavedelem.html "Ügyfeleink képviselete a hatóságokkal szemben"
chk tuzvedelem.html "A tűzvédelem elsődleges feladata a megelőzés."
chk tuzvedelem.html "Országos Tűzvédelmi Szabályzat"
chk kornyezetvedelem.html "Nem ismeri a környezetvédelmi jogszabályokat?"
chk kornyezetvedelem.html "Telephely-engedélyeztetési eljárás"
chk erintesvedelem.html "MSZ 2364-610"
chk erintesvedelem.html "kettős és megerősített szigetelésű berendezések minősítése"
chk villamvedelem.html "26/2005. (V. 28.) OTSZ BM rendelet"
chk villamvedelem.html "két felhő között keletkező nagyfeszültségű villamos kisülés"
chk munkaegeszsegugy.html "elegendő számú oktatott elsősegélynyújtó van-e"
chk oktatas.html "Az oktatások célja, hogy megismertessük a dolgozókat"
chk oktatas.html "tegyék rendszeressé a szakmai képzéseket"
chk tanfolyamok.html "Könnyű- és nehézgépkezelői tanfolyam"
chk engedelyek.html "mi állunk sorban Ön helyett"
chk engedelyek.html "Pontforrás-engedélyek"
chk index.html "2008-ban alakult"
chk index.html "1993. évi XCIII. törvény"
chk kapcsolat.html "info@munkavedelemcenter.hu"
chk kapcsolat.html "+36-26-310-446"

for s in munkavedelem tuzvedelem kornyezetvedelem erintesvedelem villamvedelem munkaegeszsegugy oktatas tanfolyamok engedelyek; do
  grep -q "href=\"$s.html\"" szolgaltatasok.html 2>/dev/null || f "szolgaltatasok.html: no link to $s"
done

n=$(grep -c '<li class="ref' referenciak.html 2>/dev/null); [ "$n" = 30 ] || f "referenciak.html: $n references, want 30"
[ "$(grep -c 'target="_blank" rel="noopener"' referenciak.html 2>/dev/null)" = 20 ] || f "referenciak.html: want 20 client links"

grep -q ':focus-visible' style.css 2>/dev/null || f "style.css: no :focus-visible"
grep -q 'overflow-wrap' style.css 2>/dev/null || f "style.css: no overflow-wrap"
grep -q 'prefers-reduced-motion' style.css 2>/dev/null || f "style.css: no reduced-motion rule"

[ $fail = 0 ] && echo OK
exit $fail
