"""Add solved examples at the end of the example section of a topic.
usage: python3 scripts/theory/examples.py <content.txt> <examples.txt>
Examples file: '@@<chapter key>:<topic>' lines, then blocks separated by a blank line:
first line '? question', every further line is one step of the answer.
Numbers continue from the last example of the topic. A question that is already there is skipped."""
import re, sys, unicodedata
f, ef = sys.argv[1:3]; s = open(f).read(); adds = {}; done = skip = 0
for b in re.split(r'(?m)^@@', open(ef).read())[1:]:
    h, t = b.split('\n', 1)
    for e in re.split(r'\n\s*\n', t.strip()):
        q, *a = e.strip().split('\n')
        if not q.startswith('? ') or not a: sys.exit('bad example in ' + h + ': ' + e[:80])
        adds.setdefault(h.strip(), []).append((unicodedata.normalize('NFC', q[2:].strip()), a))
key, out = None, []
for p in re.split(r'(?m)^(?=#{1,2} )', s):
    m = re.match(r'# (\S+) \|', p); key = m[1] if m else key
    m = re.match(r'## विषय (\d+):', p); k = m and f'{key}:{m[1]}'
    if k in adds:
        heads = list(re.finditer(r'(?m)^### .*$', p)); 
        i = next((i for i, h in reversed(list(enumerate(heads))) if 'उदाहरण' in h[0]
                  and '**उदाहरण 1:' in p[h.start():heads[i + 1].start() if i + 1 < len(heads) else len(p)]), None)
        if i is None: sys.exit('no example section in ' + k)
        end = heads[i + 1].start() if i + 1 < len(heads) else len(p)
        body, rest = p[:end].rstrip('\n'), p[end:]
        n = max(map(int, re.findall(r'(?m)^\*\*उदाहरण (\d+):', body[heads[i].start():])))
        for q, a in adds.pop(k):
            if q in unicodedata.normalize('NFC', body): skip += 1; continue
            n += 1; done += 1; body += f'\n\n**उदाहरण {n}:** {q}\n\n**हल:** ' + '\n\n'.join(a)
        p = body + '\n\n' + rest
    out.append(p)
if adds: sys.exit('no such topic: ' + ', '.join(adds))
open(f, 'w').write(''.join(out)); print(f'{f}: {done} examples added, {skip} already there')
