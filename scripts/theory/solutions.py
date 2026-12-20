"""Replace short solutions of worked examples with full ones.
usage: python3 scripts/theory/solutions.py <content.txt> <solutions.txt>
Solutions file: '@@<chapter key>:<topic>' lines, then blocks separated by a blank line:
first line '= <example number>', every further line is one step. Safe to run again."""
import re,sys
f,sf=sys.argv[1:3]; s=open(f).read(); new={}
for b in re.split(r'(?m)^@@',open(sf).read())[1:]:
    h,t=b.split('\n',1)
    for x in re.split(r'\n\s*\n',t.strip()):
        l=x.strip().split('\n'); assert l[0].startswith('= '),x
        k=(h.strip(),l[0][2:].strip()); assert k not in new,k
        new[k]='\n\n'.join(l[1:])
key=None; out=[]; n=len(new)
for p in re.split(r'(?m)^(?=#{1,2} )',s):
    m=re.match(r'# (\S+) \|',p)
    if m: key=m[1]
    m=re.match(r'## विषय (\d+):',p)
    if m:
        for (h,e) in [k for k in new if k[0]==f'{key}:{m[1]}']:
            t=new.pop((h,e))
            p,c=re.subn(r'(\*\*उदाहरण '+e+r':\*\*.*?\n\n\*\*हल:\*\*).*?(?=\n\n\*\*उदाहरण|\n+### |\n+## |\n+Q |\s*\Z)',lambda m:m[1]+'\n\n'+t,p,count=1,flags=re.S)
            assert c==1,(h,e)
    out.append(p)
assert not new,new.keys()
open(f,'w').write(''.join(out)); print(f'{f}: {n} solutions written in full')
