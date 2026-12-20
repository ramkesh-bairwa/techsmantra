"""Chapter 1 has no maths-01.txt: builds the extra topics (maths-01-more-*.txt) and puts them before 'प्रश्न बैंक'. Can be run again."""
import glob, re, subprocess, tempfile, os
d = 'scripts/theory/'; C = 'scripts/content/12-hindi-class12-maths-01.txt'
src = ''.join(open(f, encoding='utf-8').read().rstrip('\n') + '\n' for f in sorted(glob.glob(d + 'maths-01-more-*.txt')))
t = tempfile.mkdtemp(); open(t + '/s', 'w', encoding='utf-8').write(src)
subprocess.run(['node', d + 'build.mjs', t + '/s', t + '/o'], check=True)
new = open(t + '/o', encoding='utf-8').read(); new = new[new.index('## विषय'):].rstrip('\n') + '\n'
titles = set(re.findall(r'(?m)^## विषय \d+: (.*)$', new))
s = open(C, encoding='utf-8').read(); secs = re.split(r'(?m)^(?=## )', s)
secs = [x for x in secs if not (m := re.match(r'## विषय \d+: (.*)', x)) or m[1] not in titles]
i = next(i for i, x in enumerate(secs) if re.match(r'## विषय \d+: प्रश्न बैंक', x))
s = ''.join(secs[:i]) + new + ''.join(secs[i:]); n = iter(range(1, 99))
s = re.sub(r'(?m)^## विषय \d+:', lambda _: f'## विषय {next(n)}:', s)
open(C, 'w', encoding='utf-8').write(s); print(C, len(titles), 'topics put in')
