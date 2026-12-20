"""Puts the reasoning examples into their topics: python3 scripts/theory/logic-maths.py scripts/theory/logic-maths-*.txt
A file has '@@NN:T' lines (chapter:topic) with '? question' and one solution step per line. Run it again after a change:
the old block is replaced. Chapters 1-2 have no maths-NN.txt, so their content file is changed and renumbered."""
import os, re, sys
H = 'तर्क वाले (logical): सोचिए, फिर लिखिए'
files = {}
for f in sys.argv[1:]:
    for b in re.split(r'(?m)^@@', open(f, encoding='utf-8').read())[1:]:
        k, t = b.split('\n', 1); n, v = k.strip().split(':')
        src = f'scripts/theory/maths-{n}.txt'; raw = os.path.exists(src)
        p = src if raw else f'scripts/content/12-hindi-class12-maths-{n}.txt'
        s = files.get(p) or open(p, encoding='utf-8').read()
        secs = re.split(r'(?m)^(?=## )', s)
        i = next(i for i, x in enumerate(secs) if x.startswith(f'## विषय {v}:')); x = secs[i]
        x = re.sub(r'(?ms)^(! |### \d+\. उदाहरण, )' + re.escape(H) + r'\n.*?(?=^### |^!|^Q |\Z)', '', x)
        t = t.strip('\n')
        if raw: t = f'! {H}\n{t}\n'
        else:
            c = max([int(m) for m in re.findall(r'(?m)^\*\*उदाहरण (\d+):', x)] or [0]); out = [f'### 0. उदाहरण, {H}']
            for l in t.split('\n'):
                if l.startswith('? '): c += 1; out += [f'**उदाहरण {c}:** {l[2:]}', '**हल:**']
                elif not l.startswith('% '): out.append(l)
            t = '\n'.join(out) + '\n'
        m = re.search(r'(?m)^### (\d+\. )?(आम गलतियाँ|यहाँ छात्र)', x) if not raw else re.search(r'(?m)^### आम गलतियाँ', x)
        m = m or re.search(r'(?m)^Q ', x)
        e = m.start() if m else len(x.rstrip('\n')) + 1
        x = x[:e] + t + x[e:]
        if not raw:
            h = iter(range(1, 999)); x = re.sub(r'(?m)^### \d+\. ', lambda _: f'### {next(h)}. ', x)
        secs[i] = x; files[p] = ''.join(secs)
for p, s in files.items(): open(p, 'w', encoding='utf-8').write(s); print(p)
