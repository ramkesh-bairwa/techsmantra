# adds raised letters (limits of an integral) and the vector arrow to the PDF fonts
from fontTools.ttLib import TTFont
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.recordingPen import DecomposingRecordingPen
UP={'ᵃ':'a','ᵇ':'b','ᶜ':'c','ᵈ':'d','ᵉ':'e','ᵏ':'k','ᵐ':'m','ᵖ':'p','ᵗ':'t','ᵘ':'u','ᵛ':'v','ˣ':'x','ʸ':'y','ʰ':'h','ʳ':'r','ᵀ':'T','ᶿ':'θ','⁄':None}
for w in ('Regular','Bold'):
    p=f'assets/fonts/Mukta-{w}.ttf'; f=TTFont(p); gs=f.getGlyphSet(); cm=f.getBestCmap(); order=f.getGlyphOrder(); u=f['head'].unitsPerEm
    0 and print(w,u,'xh',f['OS/2'].sxHeight,'cap',f['OS/2'].sCapHeight, 'sup n', f['hmtx'][cm[0x207f]], 'a', f['hmtx'][cm[97]])
    def add(ch,g,adv):
        if ord(ch) in cm: print('has',ch); return
        n='uni%04X'%ord(ch); order.append(n); f.setGlyphOrder(order); f['glyf'].glyphs[n]=g; g.recalcBounds(f['glyf']); f['hmtx'][n]=(adv,getattr(g,'xMin',0) or 0)
        for t in f['cmap'].tables:
            if t.isUnicode(): t.cmap[ord(ch)]=n
        if 'GDEF' in f and f['GDEF'].table.GlyphClassDef: f['GDEF'].table.GlyphClassDef.classDefs[n]=1
    k=.62; up=f['OS/2'].sCapHeight-f['OS/2'].sxHeight*k*1.02
    for ch,b in UP.items():
        if not b or ord(b) not in cm: continue
        r=DecomposingRecordingPen(gs); gs[cm[ord(b)]].draw(r); pen=TTGlyphPen(None); r.replay(TransformPen(pen,(k,0,0,k,0,up))); add(ch,pen.glyph(),round(f['hmtx'][cm[ord(b)]][0]*k)+8)
    for ch,b in {'ᵢ':'i','ⱼ':'j'}.items():
        r=DecomposingRecordingPen(gs); gs[cm[ord(b)]].draw(r); pen=TTGlyphPen(None); r.replay(TransformPen(pen,(k,0,0,k,0,-110))); add(ch,pen.glyph(),round(f['hmtx'][cm[ord(b)]][0]*k)+8)
    # arrow over the letter before it: no width of its own, drawn to the left of the pen
    h=.019*u if w=='Regular' else .027*u; y=.80*u; L,R=-.50*u,-.04*u; a=.10*u
    pen=TTGlyphPen(None); P=[(L,y-h),(R-a*.6,y-h),(R-a,y-a*.75),(R-a*.75,y-a*.95),(R,y),(R-a*.75,y+a*.95),(R-a,y+a*.75),(R-a*.6,y+h),(L,y+h)]
    pen.moveTo(P[0]); [pen.lineTo(q) for q in P[1:]]; pen.closePath(); add('\u20d7',pen.glyph(),0)
    # hat for a unit vector
    y=.76*u; c=-.27*u; b=.15*u; t=2.3*h
    pen=TTGlyphPen(None); P=[(c-b,y),(c,y+.13*u),(c+b,y),(c+b-t*.2,y-t*.6),(c,y+.13*u-t),(c-b+t*.2,y-t*.6)]
    pen.moveTo(P[0]); [pen.lineTo(q) for q in P[1:]]; pen.closePath(); add('\u0302',pen.glyph(),0)
    f.save(p)
