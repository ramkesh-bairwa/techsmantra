"""Puts every step of a worked answer on its own line (the notes format shows each line as a paragraph).
usage: python3 scripts/notes-steps.py <content.txt>...     Safe to run again. Text is never changed, only broken into lines."""
import re, sys
LABEL = r'\*\*(?:हल|उत्तर|Solution|Answer)(?: \([^)]*\))?:'
HI = re.compile('[ऀ-ॿ]')
MATH = re.compile('[=≈≤≥∝]')
ENUM = re.compile(r'\((?:[कखगघङ]|[a-e]|[1-9]|i{1,3}|iv|v)\) ')

def flat(s):
    """True for each character outside brackets and outside **bold**."""
    out, depth, bold, i = [], 0, False, 0
    while i < len(s):
        if s.startswith('**', i): bold = not bold; out += [False, False]; i += 2; continue
        if s[i] in '([{': depth += 1
        out.append(depth == 0 and not bold)
        if s[i] in ')]}': depth = max(0, depth - 1)
        i += 1
    return out

def cut(s, places): # break before each index
    p = [0] + sorted(set(x for x in places if 0 < x < len(s))) + [len(s)]
    return [t for t in (s[a:b].strip() for a, b in zip(p, p[1:])) if t]

def sentences(s):
    f = flat(s)
    ends = [m.end() for m in re.finditer(r'[।?](?:\*\*)? ', s) if f[m.start()] or s[m.start() + 1:m.start() + 3] == '**']
    out = []
    for t in cut(s, ends):
        # plain sentences stay together, a sentence with a calculation gets its own line
        if out and not MATH.search(t) and not MATH.search(out[-1]) and not ENUM.match(t): out[-1] += ' ' + t
        else: out.append(t)
    return out

def parts(s): # (क) ... (ख) ...
    f = flat(s)
    # flat() marks the bracket itself as inside, so look at the character before it
    return cut(s, [m.start() for m in ENUM.finditer(s) if m.start() > 1 and f[m.start() - 1] and s[m.start() - 2] in '।,;:*?)'])

def clauses(s): # "A = 1, B = 2"
    f, at = flat(s), []
    for m in re.finditer(r'[,;] ', s):
        if not f[m.start()] or not MATH.search(s[:m.start()]): continue
        rest = s[m.end():]
        g = flat(rest); eq = next((i for i, c in enumerate(rest) if c in '=≈≤≥∝' and g[i]), None)
        if eq is None:
            b = re.match(r'\*\*[^*]*[=≈≤≥∝][^*]*\*\*', rest)
            if b: at.append(m.end())
            continue
        stop = next((i for i, c in enumerate(rest) if c in ',;' and g[i]), len(rest))
        if eq < stop: at.append(m.end())
    return cut(s, at)

def chain(s): # "V = IR = 2 x 3 = 6"
    f = flat(s); eq = [i for i, c in enumerate(s) if c in '=≈' and f[i] and (i == 0 or s[i - 1] == ' ') and s[i + 1:i + 2] == ' ']
    return cut(s, [b for a, b in zip(eq, eq[1:]) if not HI.search(re.sub(r'\([^)]*\)|गुना', '', s[a:b]))])

def steps(s):
    return [d for p in parts(s) for a in sentences(p) for b in clauses(a) for d in chain(b)]

def convert(text):
    out, code, solving, key, example = [], False, False, False, False
    for line in text.split('\n'):
        if line.startswith('```'): code = not code; solving = False; out.append(line); continue
        if code or line.startswith(('# ', '## ', '> ', '@ ')) or (line.startswith('Q ') and ' | ' in line): out.append(line); solving = solving and code; continue
        if line.startswith('#'):
            key = bool(re.search(r'(उत्तर|उत्तर कुंजी|हल|अंक योजना)(\s*\(.*\))?$', line)) and not re.search(r'प्रश्न', line)
            solving = example = False; out.append(line); continue
        m = re.search(LABEL, line)
        if m:
            q, a = line[:m.start()].strip(), line[m.end():].strip()
            if q: out.append(q)
            if a.startswith('**'): a = a[2:].strip()          # **हल:** text
            else: a = '**' + a                                # **हल: 5 V** text
            out.append(m[0] + '**'); out += steps(a); solving = True; continue
        if not line.strip(): out.append(line); continue
        bullet = re.match(r'[-*] ', line)
        if bullet:
            # chapter 1 writes the working of an example as bullets
            if example or solving: out += steps(line[2:])
            else: out.append(line)
            continue
        opener = re.match(r'\*\*(प्रश्न|उदाहरण|सूत्र|परिभाषा|[0-9]+\.)', line)
        if key and re.match(r'\(\d+\) ', line): # answer key: "(1) ... (2) ..."
            n, at = int(line[1:line.index(')')]), []
            for x in re.finditer(r' \((\d+)\) ', line):
                if int(x[1]) == n + 1: at.append(x.start() + 1); n += 1
            for t in cut(line, at): out += steps(t)
            continue
        if (key and not re.match(r'\*\*(प्रश्न|उदाहरण)', line)) or (solving and not opener):
            n = re.match(r'(\*\*[^*]+\*\*) (?=.)', line)
            r = steps(line[n.end():]) if n else steps(line)
            if n and r: r[0] = n[1] + ' ' + r[0]
            out += r; continue
        solving = False; example = bool(re.match(r'\*\*(उदाहरण|प्रश्न|सोच|Example|Question|[0-9]+\.)', line)); out.append(line)
    return '\n'.join(out)

if __name__ == '__main__':
    for f in sys.argv[1:]:
        s = open(f, encoding='utf-8').read(); t = convert(s)
        squash = lambda x: re.sub(r'(?m)^- |\s+|\*\*', '', x)
        if squash(s) != squash(t): sys.exit(f + ': text would change, not written')
        if convert(t) != t: print(f, 'note: second run still changes something')
        open(f, 'w', encoding='utf-8').write(t); print(f"{f}: {s.count(chr(10))} -> {t.count(chr(10))} lines")
