"""Insert extra theory into a content file.
usage: python3 scripts/theory/insert.py <content.txt> <theory.txt>
Theory file: '@@<chapter key>:<topic>' lines followed by '### heading' blocks.
With ' top' after the topic number the blocks go to the start of the topic, not before its examples.
Blocks whose first heading is already in the topic are skipped, so it is safe to run again."""
import sys,re
f,tf=sys.argv[1:3]; s=open(f).read(); adds={}
for b in re.split(r'(?m)^@@',open(tf).read())[1:]:
    h,t=b.split('\n',1); adds[h.strip()]=adds.get(h.strip(),'')+t.strip('\n')+'\n'
top={k[:-4] for k in adds if k.endswith(' top')}; adds={k.removesuffix(' top'):v for k,v in adds.items()}
key=None; done=skip=0; out=[]
for p in re.split(r'(?m)^(?=#{1,2} )',s):
    m=re.match(r'# (\S+) \|',p)
    if m: key=m[1]
    m=re.match(r'## विषय (\d+):',p); k=m and f'{key}:{m[1]}'
    if k in adds:
        t=adds.pop(k); first=re.search(r'(?m)^### (.*)$',t)[1]
        if re.search(r'(?m)^### (\d+\. )?'+re.escape(first)+'$',p): skip+=1
        else:
            a=re.search(r'(?m)^### (\d+\. )?(.*(हल सहित|उदाहरण|प्रश्न|अभ्यास|कीजिए|गलतियाँ|पुनरावृत्ति).*)$',p)
            i=a.start() if a else len(p.split('\nQ ')[0])+1
            if k in top: i=p.index('\n')+1
            p=p[:i]+re.sub(r'(?m)^### ','### 0. ',t)+p[i:]
            c=0
            def num(_):
                global c
                c+=1; return f'### {c}. '
            p=re.sub(r'(?m)^### \d+\. ',num,p); done+=1
    out.append(p)
if adds: sys.exit('no such topic: '+', '.join(adds))
open(f,'w').write(''.join(out)); print(f'{f}: {done} topics extended, {skip} already there')
