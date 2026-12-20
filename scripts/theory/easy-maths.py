"""Puts the "from zero" theory at the start of the topics: python3 scripts/theory/easy-maths.py scripts/theory/easy-maths-*.txt
A theory file has '@@NN:T' lines (chapter NN, topic T) with the text below. Topics that already have it are skipped."""
import re, sys
for f in sys.argv[1:]:
    for b in re.split(r'(?m)^@@', open(f, encoding='utf-8').read())[1:]:
        h, t = b.split('\n', 1); n, k = h.strip().split(':'); p = f'scripts/theory/maths-{n}.txt'; s = open(p, encoding='utf-8').read()
        if t.split('\n', 1)[0] in s: continue
        s, c = re.subn(rf'(?m)^(## विषय {k}: .*\n)', lambda m: m[1] + t.rstrip('\n') + '\n', s)
        if c != 1: sys.exit(f'{h}: topic found {c} times')
        open(p, 'w', encoding='utf-8').write(s); print(h, 'added')
