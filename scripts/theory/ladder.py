"""Replace the worked examples of a topic by a ladder of examples, basic to advanced.
usage: python3 scripts/theory/ladder.py <content.txt> <ladder.txt>
Ladder file: '@@<chapter key>:<topic>' (add ' = heading, heading' to replace those sections, as questions, instead of the examples), then '! level heading', '? question', one step per line, '* lesson learnt'.
``` blocks are copied as they are. Safe to run again: the old example sections of the topic are replaced."""
import re, sys
f, lf = sys.argv[1:3]; s = open(f, encoding='utf-8').read(); adds = {}
for b in re.split(r'(?m)^@@', open(lf, encoding='utf-8').read())[1:]:
    h, t = b.split('\n', 1); h, _, names = h.partition(' = '); names = [x.strip() for x in names.split(',')] if names else None; out, n, code = [], 0, False
    for l in t.split('\n'):
        l = l.strip()
        if l.startswith('```'): code = not code; out.append(l)
        elif code: out.append(l)
        elif not l: pass
        elif l.startswith('! '): out.append(('### 0. ' if names else '### 0. उदाहरण, ') + l[2:])
        elif l.startswith('? '): n += 1; out += [f'**{"प्रश्न" if names else "उदाहरण"} {n}:** {l[2:]}', '**हल:**']
        elif l.startswith('* '): out.append('> ' + l[2:])
        elif l.startswith('Q '): sys.exit('line starts with Q: ' + l)
        else: out.append(l)
    adds.setdefault(h.strip(), []).append(('\n'.join(out) + '\n', n, names))
key, parts = None, []
for p in re.split(r'(?m)^(?=#{1,2} )', s):
    m = re.match(r'# (\S+) \|', p); key = m[1] if m else key
    m = re.match(r'## विषय (\d+):', p); k = m and f'{key}:{m[1]}'
    for body, n, names in adds.pop(k, []):
        sec = re.split(r'(?m)^(?=### )', p)
        old = [i for i, x in enumerate(sec) if (m := re.match(r'### \d+\. (.*)', x)) and (m[1] in names if names else re.match('हल सहित उदाहरण$|उदाहरण, स्तर', m[1]))]
        if not old: sys.exit('no example section in ' + k)
        # MCQ lines stand at the end of the last section: keep them
        body += ''.join(l + '\n' for i in old for l in sec[i].split('\n') if l.startswith('Q ') and ' | ' in l)
        sec = [x for i, x in enumerate(sec) if i < old[0]] + [body] + [x for i, x in enumerate(sec) if i > old[0] and i not in old]
        p = ''.join(sec); c = iter(range(1, 999)); p = re.sub(r'(?m)^### \d+\. ', lambda _: f'### {next(c)}. ', p); print(k, n, 'examples')
    parts.append(p)
if adds: sys.exit('no such topic: ' + ', '.join(adds))
open(f, 'w', encoding='utf-8').write(''.join(parts))
