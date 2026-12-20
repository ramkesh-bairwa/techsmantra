"""Adds a topic before the practice sets: python3 scripts/theory/more-maths.py "<topic title>" scripts/theory/more-maths-*.txt
A file has '@@NN' lines (chapter) with the text of the topic below. A chapter that already has the topic is skipped."""
import re, sys
title = sys.argv[1]
for f in sys.argv[2:]:
    for b in re.split(r'(?m)^@@', open(f, encoding='utf-8').read())[1:]:
        n, t = b.split('\n', 1); p = f'scripts/theory/maths-{n.strip()}.txt'; s = open(p, encoding='utf-8').read()
        if f': {title}\n' in s: continue
        m = re.search(r'(?m)^## विषय (\d+): हल सहित अभ्यास माला$', s); assert m, p; k = int(m[1])
        rest = re.sub(r'(?m)^## विषय (\d+):', lambda x: f'## विषय {int(x[1]) + 1}:', s[m.start():])
        open(p, 'w', encoding='utf-8').write(s[:m.start()] + f'## विषय {k}: {title}\n' + t.rstrip('\n') + '\n' + rest); print(p, 'added')
