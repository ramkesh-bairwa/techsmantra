# Writes the solved practice set ("हल सहित अभ्यास माला") of Class 12 Maths chapters 4-13 into scripts/theory/maths-NN.txt,
# as the topic before the last one. The numbers are drawn at random (fixed seed) and every answer is computed here.
#   python scripts/theory/practice.py 04 05 ...      (needs sympy; running it again replaces the old set)
import random, re, sys
from fractions import Fraction as F
from math import gcd, isqrt, comb
R = random.Random(12); ri = R.randint
def nz(a, b): return R.choice([i for i in range(a, b + 1) if i])
SUP = str.maketrans('0123456789-', '⁰¹²³⁴⁵⁶⁷⁸⁹⁻')
sup = lambda n: '' if n == 1 else str(n).translate(SUP)
def n(v):
    v = F(v); s = str(abs(v.numerator)) + ('' if v.denominator == 1 else f'/{v.denominator}')
    return ('−' if v < 0 else '') + s
def p(v): return f'({n(v)})' if F(v) < 0 or F(v).denominator > 1 else n(v)      # inside a product
def terms(L):  # [(coefficient, 'x²'), ...] -> 3x² − 2x + 5
    s = ''
    for c, t in L:
        c = F(c)
        if not c: continue
        a = abs(c); k = '' if a == 1 and t else n(a) if a.denominator == 1 or not t else f'({n(a)})'
        s += (('−' if c < 0 else '') if not s else (' − ' if c < 0 else ' + ')) + k + t
    return s or '0'
def xp(k, v='x'): return '' if k == 0 else v + sup(k)
def poly(c, v='x'): d = len(c) - 1; return terms([(a, xp(d - i, v)) for i, a in enumerate(c)])
def ev(c, x): r = F(0); [r := r * x + a for a in c]; return r
def der(c): d = len(c) - 1; return [a * (d - i) for i, a in enumerate(c[:-1])]
def integ(c): d = len(c); return [F(a, d - i) if not isinstance(a, F) else a / (d - i) for i, a in enumerate(c)] + [F(0)]
def root(m):  # √m simplified: (outside, inside)
    o = 1; i = 2
    while i * i <= m:
        while m % (i * i) == 0: m //= i * i; o *= i
        i += 1
    return o, m
def rt(m): o, i = root(m); return n(o) if i == 1 else ('' if o == 1 else n(o)) + f'√{i}'
def over(a, m):  # a/√m
    o, i = root(m)
    return n(F(a, o)) if i == 1 else (f'{n(F(a, o))}' if F(a, o).denominator == 1 else f'{n(F(a,o).numerator)}') + f'/{"" if F(a, o).denominator == 1 else F(a, o).denominator}√{i}' if F(a, o).denominator == 1 else f'{n(F(a,o).numerator)}/({F(a,o).denominator}√{i})'
def lin(a, b, v='x'): return poly([a, b], v)
def fac(r, v='x'): return v if r == 0 else f'({v} {"−" if r > 0 else "+"} {n(abs(F(r)))})'
def frac(v): return n(v) if F(v).denominator == 1 else f'({n(v)})'
def vec(v): return terms([(c, u) for c, u in zip(v, ('î', 'ĵ', 'k̂'))]) if any(v) else '0⃗'
def dot(a, b): return sum(x * y for x, y in zip(a, b))
def cross(a, b): return [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]]
def tri(v): return '(' + ', '.join(n(x) for x in v) + ')'
def mat(A, w='['): return ('D[' if w == 'D' else '[') + '; '.join(' '.join(n(x) for x in r) for r in A) + ']'
def prod(L): return ' + '.join(f'{p(a)}×{p(b)}' if F(a) >= 0 else f'({n(a)})×{p(b)}' for a, b in L)
def ask(q, *L): return [f'? {q}', *[l for l in L if l]]
def uniq(f, k=6):
    out, seen = [], set()
    while len(out) < k:
        a = f()
        if a and a[0] not in seen: seen.add(a[0]); out.append(a)
    return [l for a in out for l in a]
CH = {}
def kind(ch, title, how, k=6):
    def w(f): CH.setdefault(ch, []).append((title, how, f, k)); return f
    return w
det2 = lambda a, b, c, d: a * d - b * c
def det3(M): return dot(M[0], cross(M[1], M[2]))
def cof(M): return [cross(M[1], M[2]), cross(M[2], M[0]), cross(M[0], M[1])]

# ---------- 4 सारणिक
@kind('04', 'x निकालिए', 'दोनों ओर का सारणिक खोलिए, फिर साधारण समीकरण हल कीजिए।')
def _():
    r = ri(2, 7); a, c, d = ri(1, 4), ri(1, 5), ri(1, 5); k = r * r * a - c * d
    return ask(f'{terms([(a,"x²")])} − {c*d} = {n(k)} वाला समीकरण |{terms([(a,"x")])} {c}; {d} x| = {n(k)} से बनाइए और x निकालिए।'.split(' वाला')[0] and f'यदि नीचे का सारणिक {n(k)} हो, तो x निकालिए।',
      f'$? D[{terms([(a,"x")])} {c}; {d} x] = {n(k)}', f'{terms([(a,"x")])} × x − {c} × {d} = {n(k)}', f'{terms([(a,"x²")])} = {n(k + c*d)}', f'x² = {r*r}', f'**x = ±{r}**')
@kind('04', '3 × 3 सारणिक का प्रसरण', 'पहली पंक्ति से खोलिए, चिह्न + − +।')
def _():
    M = [[nz(-4, 5) for _ in range(3)] for _ in range(3)]; C = cross(M[1], M[2]); m2 = -C[1]; a, b, c = M[0]; D = det3(M)
    return ask('सारणिक का मान निकालिए।', f'$? Δ = {mat(M,"D")}', f'a₁₁ का उपसारणिक = {p(M[1][1])}×{p(M[2][2])} − {p(M[1][2])}×{p(M[2][1])} = {n(C[0])}', f'a₁₂ का उपसारणिक = {p(M[1][0])}×{p(M[2][2])} − {p(M[1][2])}×{p(M[2][0])} = {n(m2)}', f'a₁₃ का उपसारणिक = {p(M[1][0])}×{p(M[2][1])} − {p(M[1][1])}×{p(M[2][0])} = {n(C[2])}', f'Δ = {p(a)}×{p(C[0])} − {p(b)}×{p(m2)} + {p(c)}×{p(C[2])}', f'= {terms([(a*C[0],""),(-b*m2,""),(c*C[2],"")])}', f'= **{n(D)}**')
@kind('04', 'त्रिभुज का क्षेत्रफल', 'Δ = ½|सारणिक|। 0 आए, तो बिंदु संरेख हैं।')
def _():
    P = [(ri(-5, 6), ri(-5, 6)) for _ in range(3)]; (a, b), (c, d), (e, f) = P; D = a * (d - f) - b * (c - e) + (c * f - d * e)
    if len(set(P)) < 3: return
    return ask(f'{tri(P[0])}, {tri(P[1])}, {tri(P[2])} शीर्षों वाले त्रिभुज का क्षेत्रफल निकालिए।', f'$? Δ = F[1; 2] {mat([[a,b,1],[c,d,1],[e,f,1]],"D")}', f'सारणिक = {p(a)}({n(d)} − {p(f)}) − {p(b)}({n(c)} − {p(e)}) + 1({n(c*f)} − {p(d*e)})', f'= {terms([(a*(d-f),""),(-b*(c-e),""),(c*f-d*e,"")])}', f'= {n(D)}', f'क्षेत्रफल = **{n(F(abs(D),2))} वर्ग इकाई**' if D else 'क्षेत्रफल 0 है, इसलिए **तीनों बिंदु संरेख हैं**')
@kind('04', '2 × 2 आव्यूह का व्युत्क्रम', 'मुख्य विकर्ण की अदला-बदली, दूसरे विकर्ण के चिह्न बदलिए, |A| से भाग।', 8)
def _():
    a, b, c, d = [nz(-5, 7) for _ in range(4)]; D = det2(a, b, c, d)
    if not D: return ask('व्युत्क्रम निकालिए, यदि हो।', f'$ A = {mat([[a,b],[c,d]])}', f'|A| = {p(a)}×{p(d)} − {p(b)}×{p(c)} = 0', '**A अव्युत्क्रमणीय है, व्युत्क्रम नहीं है**')
    return ask('व्युत्क्रम निकालिए, यदि हो।', f'$ A = {mat([[a,b],[c,d]])}', f'|A| = {p(a)}×{p(d)} − {p(b)}×{p(c)}', f'= {n(D)}, शून्य नहीं', f'$? adj A = {mat([[d,-b],[-c,a]])}', f'$? A⁻¹ = F[1; {n(D)}] {mat([[d,-b],[-c,a]])}', f'जाँच: पहली पंक्ति × पहला स्तंभ = ({p(a)}×{p(d)} + {p(b)}×{p(-c)})/{p(D)} = 1 ✓')
@kind('04', 'तीन समीकरण, आव्यूह विधि', 'AX = B लिखिए, सहखंडों से adj A, फिर X = (1/|A|)(adj A)B।', 8)
def _():
    A = [[nz(-2, 3) for _ in range(3)] for _ in range(3)]; X = [nz(-3, 4) for _ in range(3)]; D = det3(A)
    if not D or abs(D) > 30: return
    B = [dot(r, X) for r in A]; C = cof(A); J = [list(r) for r in zip(*C)]; Y = [dot(r, B) for r in J]
    return ask('; '.join(terms(list(zip(r, 'xyz'))) + f' = {n(b)}' for r, b in zip(A, B)) + ' हल कीजिए।', f'$ A = {mat(A)}', f'$ B = {mat([[b] for b in B])}', f'|A| = {p(A[0][0])}×{p(C[0][0])} + {p(A[0][1])}×{p(C[0][1])} + {p(A[0][2])}×{p(C[0][2])} (पहली पंक्ति × उसके सहखंड)', f'= {n(D)}, शून्य नहीं, इसलिए अद्वितीय हल है।', f'पहली पंक्ति के सहखंड: {", ".join(map(n,C[0]))}', f'दूसरी पंक्ति के सहखंड: {", ".join(map(n,C[1]))}', f'तीसरी पंक्ति के सहखंड: {", ".join(map(n,C[2]))}', 'सहखंड पंक्तियों को स्तंभ बनाने पर adj A मिलता है।', f'$? adj A = {mat(J)}', f'$? X = F[1; {n(D)}] {mat(J)} {mat([[b] for b in B])}', f'$? X = F[1; {n(D)}] {mat([[y] for y in Y])}', f'**x = {n(X[0])}, y = {n(X[1])}, z = {n(X[2])}**', f'जाँच पहले समीकरण में: {prod(zip(A[0],X))} = {n(B[0])} ✓')
# ---------- 5 सांतत्य तथा अवकलनीयता
@kind('05', 'सांतत्य से k', 'LHL = RHL = f(a) रखिए।')
def _():
    c = ri(1, 4); a, b, e = nz(-5, 6), ri(1, 3), nz(-6, 6); R_ = b * c * c + e; k = F(R_ - a, c)
    return ask(f'f(x) = kx {"+" if a>0 else "−"} {abs(a)} (x ≤ {c}), {poly([b,0,e])} (x > {c}) हो, तो x = {c} पर सतत होने के लिए k निकालिए।', f'LHL = f({c}) = {terms([(c,"k"),(a,"")])}', f'RHL = {b}×{c*c} + {p(e)} = {n(R_)}', f'{terms([(c,"k"),(a,"")])} = {n(R_)}', f'{terms([(c,"k")])} = {n(R_-a)}', f'**k = {n(k)}**')
@kind('05', 'दो अज्ञात a और b', 'दोनों जोड़ों पर अलग-अलग समीकरण बनाइए।')
def _():
    s, t = ri(1, 3), ri(4, 7); a, b = nz(-3, 5), nz(-6, 6); u, v = a*s+b, a*t+b
    return ask(f'f(x) = {n(u)} (x ≤ {s}), ax + b ({s} < x < {t}), {n(v)} (x ≥ {t}) हर जगह सतत है। a और b निकालिए।', f'x = {s} पर: {terms([(s,"a"),(1,"b")])} = {n(u)} ... (1)', f'x = {t} पर: {terms([(t,"a"),(1,"b")])} = {n(v)} ... (2)', f'(2) − (1): {terms([(t-s,"a")])} = {n(v-u)}', f'a = {n(a)}', f'(1) से b = {n(u)} − {p(s*a)} = {n(b)}', f'**a = {n(a)}, b = {n(b)}**')
@kind('05', 'श्रृंखला नियम', 'बाहर का अवकलज × अंदर का अवकलज।', 8)
def _():
    k = ri(0, 3); a, b, c = ri(1, 4), nz(-5, 6), nz(-5, 7); u = poly([a, b, c]); d = poly([2*a, b])
    if k == 0: m = ri(3, 8); return ask(f'y = ({u}){sup(m)} का अवकलज निकालिए।', f'बाहर ( ){sup(m)}, अंदर u = {u}', f'du/dx = {d}', f'dy/dx = {m}u{sup(m-1)} × du/dx', f'= **{m}({d})({u}){sup(m-1)}**')
    f, g = [('sin', 'cos({})'), ('cos', '−sin({})'), ('log', '1/({})')][k-1]
    return ask(f'y = {f}({u}) का अवकलज निकालिए' + (', जहाँ फलन परिभाषित है।' if k == 3 else '।'), f'बाहर {f}, अंदर u = {u}', f'du/dx = {d}', f'dy/dx = {g.format(u)} × ({d})', f'= **' + (f'({d})/({u})' if k == 3 else f'{"−" if k==2 else ""}({d}) {"sin" if k==2 else "cos"}({u})') + '**')
@kind('05', 'गुणनफल और भागफल नियम', '(uv)′ = u′v + uv′ और (u/v)′ = (u′v − uv′)/v²।', 8)
def _():
    if ri(0, 1):
        m, a = ri(2, 5), nz(-4, 5); e = f'e^({terms([(a,"x")])})' if a != 1 else 'e^x'
        return ask(f'y = x{sup(m)} {e} का अवकलज निकालिए।', f'u = x{sup(m)}, u′ = {terms([(m,xp(m-1))])}', f'v = {e}, v′ = {terms([(a,e)])}', f'dy/dx = {terms([(m,xp(m-1))])} {e} {"+" if a>0 else "−"} {terms([(abs(a),xp(m))])} {e}', f'= **x{sup(m-1)} {e} ({terms([(m,""),(a,"x")])})**')
    a, b, c, d = ri(1, 5), nz(-5, 6), ri(1, 4), nz(-5, 6); D = a*d - b*c
    if not D: return
    return ask(f'y = ({lin(a,b)})/({lin(c,d)}) का अवकलज निकालिए।', f'u = {lin(a,b)}, u′ = {a}', f'v = {lin(c,d)}, v′ = {c}', f'dy/dx = [{a}({lin(c,d)}) − {c}({lin(a,b)})]/({lin(c,d)})²', f'अंश = {terms([(a*c,"x"),(a*d,""),(-a*c,"x"),(-b*c,"")])}', f'= {n(D)}', f'**dy/dx = {n(D)}/({lin(c,d)})²**')
@kind('05', 'अस्पष्ट अवकलन', 'y को x का फलन मानिए, xy पर गुणनफल नियम।')
def _():
    a, b, c, k = ri(1, 4), nz(-4, 5), ri(1, 4), ri(3, 20)
    return ask(f'{terms([(a,"x²"),(b,"xy"),(c,"y²")])} = {k} से dy/dx निकालिए।', f'{terms([(2*a,"x")])} {"+" if b>0 else "−"} {"" if abs(b)==1 else abs(b)}(y + x dy/dx) + {2*c}y dy/dx = 0', f'({terms([(b,"x"),(2*c,"y")])}) dy/dx = −({terms([(2*a,"x"),(b,"y")])})', f'**dy/dx = −({terms([(2*a,"x"),(b,"y")])})/({terms([(b,"x"),(2*c,"y")])})**')
@kind('05', 'प्राचलिक रूप और दूसरा अवकलज', 'd²y/dx² = d/dt(dy/dx) ÷ dx/dt।')
def _():
    m, k = ri(2, 3), ri(4, 6); a, b = ri(1, 4), ri(1, 5); f = F(b*k, a*m); e = k - m; g = f * e / (a * m); h = e - 1 - (m - 1)
    t2 = n(g) if h == 0 else (terms([(g, xp(h, 't'))]) if h > 0 else f'{n(g)} × 1/{xp(-h,"t")}')
    return ask(f'x = {terms([(a,xp(m,"t"))])}, y = {terms([(b,xp(k,"t"))])} से dy/dx और d²y/dx² निकालिए (t > 0)।', f'dx/dt = {terms([(a*m,xp(m-1,"t"))])}', f'dy/dt = {terms([(b*k,xp(k-1,"t"))])}', f'**dy/dx = {terms([(f,xp(e,"t"))])}**', f'd/dt(dy/dx) = {terms([(f*e,xp(e-1,"t"))])}', f'd²y/dx² = [{terms([(f*e,xp(e-1,"t"))])}]/({terms([(a*m,xp(m-1,"t"))])})', f'= **{t2}**')
@kind('05', 'द्वितीय कोटि का संबंध सिद्ध कीजिए', 'y₁, y₂ निकालिए और बायाँ पक्ष जोड़िए।')
def _():
    r, s = sorted(R.sample([-4, -3, -2, -1, 1, 2, 3, 4, 5], 2)); A, B = ri(2, 5), ri(2, 5); e = lambda k: 'e^x' if k == 1 else f'e^({terms([(k,"x")])})'
    f = terms([(1, 'y₂'), (-(r+s), 'y₁'), (r*s, 'y')]); L = lambda k: terms([(k*k, ''), (-(r+s)*k, ''), (r*s, '')])
    return ask(f'y = {A}{e(r)} + {B}{e(s)} हो, तो सिद्ध कीजिए कि {f} = 0।', f'y₁ = {terms([(A*r,e(r)),(B*s,e(s))])}', f'y₂ = {terms([(A*r*r,e(r)),(B*s*s,e(s))])}', f'{e(r)} वाले पद: {A}({L(r)}) = 0', f'{e(s)} वाले पद: {B}({L(s)}) = 0', f'इसलिए **{f} = 0**। इति सिद्धम्।')
# ---------- 6 अवकलज के अनुप्रयोग
def cubic():
    r = ri(-4, 3); s = r + 2 * ri(1, 3) ; a = ri(1, 2); c = ri(-9, 12)   # f' = 6a(x−r)(x−s) over 1
    return r, s, [2*a, -3*a*(r+s), 6*a*r*s, c], 6*a
@kind('06', 'वर्धमान और ह्रासमान अंतराल', 'f′ के गुणनखंड, मूल संख्या रेखा पर, चिह्न देखिए।', 7)
def _():
    r, s, f, k = cubic()
    return ask(f'f(x) = {poly(f)} के वर्धमान और ह्रासमान अंतराल निकालिए।', f'f′(x) = {poly(der(f))}', f'= {k}({poly([1,-(r+s),r*s])})', f'= {k}{fac(r)}{fac(s)}', f'मूल: x = {n(r)} और x = {n(s)}', f'x < {n(r)}: दोनों गुणनखंड ऋणात्मक, f′ > 0', f'{n(r)} < x < {n(s)}: एक धनात्मक, एक ऋणात्मक, f′ < 0', f'x > {n(s)}: दोनों धनात्मक, f′ > 0', f'वर्धमान: **(−∞, {n(r)}) और ({n(s)}, ∞)**', f'ह्रासमान: **({n(r)}, {n(s)})**')
@kind('06', 'स्थानीय उच्चतम और निम्नतम', 'f′ = 0, फिर f″ का चिह्न।', 7)
def _():
    r, s, f, k = cubic(); d2 = der(der(f))
    return ask(f'f(x) = {poly(f)} के स्थानीय उच्चतम और निम्नतम मान निकालिए।', f'f′(x) = {k}{fac(r)}{fac(s)}', f'क्रांतिक बिंदु: x = {n(r)}, x = {n(s)}', f'f″(x) = {poly(d2)}', f'f″({n(r)}) = {n(ev(d2,r))} < 0, उच्चतम', f'उच्चतम मान f({n(r)}) = **{n(ev(f,r))}**', f'f″({n(s)}) = {n(ev(d2,s))} > 0, निम्नतम', f'निम्नतम मान f({n(s)}) = **{n(ev(f,s))}**')
@kind('06', 'बंद अंतराल में निरपेक्ष मान', 'क्रांतिक बिंदु और दोनों सिरों पर मान निकालकर तुलना।', 7)
def _():
    r, s, f, k = cubic(); a, b = r - ri(-1, 2), s + ri(-1, 2)
    if a >= b: return
    P = sorted({a, b} | {t for t in (r, s) if a < t < b}); V = {t: ev(f, t) for t in P}; M, m = max(V.values()), min(V.values())
    return ask(f'f(x) = {poly(f)}, [{n(a)}, {n(b)}] पर निरपेक्ष उच्चतम और निम्नतम निकालिए।', f'f′(x) = {k}{fac(r)}{fac(s)}', f'f′(x) = 0 से x = {n(r)}, {n(s)}', 'अंतराल के अंदर: ' + (', '.join(n(t) for t in (r, s) if a < t < b) or 'कोई नहीं'), *[f'f({n(t)}) = {n(V[t])}' for t in P], 'उच्चतम **' + n(M) + '** (x = ' + ', '.join(n(t) for t in P if V[t] == M) + ')', 'निम्नतम **' + n(m) + '** (x = ' + ', '.join(n(t) for t in P if V[t] == m) + ')')
@kind('06', 'स्पर्श रेखा और अभिलंब', 'ढाल m = f′(x₁), अभिलंब की ढाल −1/m।')
def _():
    a, b, c, x = nz(-2, 3), nz(-5, 5), ri(-6, 6), nz(-2, 3); y = a*x*x+b*x+c; m = 2*a*x+b
    if not m: return
    return ask(f'y = {poly([a,b,c])} पर x = {n(x)} वाले बिंदु पर स्पर्श रेखा और अभिलंब निकालिए।', f'y₁ = {n(y)}, बिंदु ({n(x)}, {n(y)})', f'dy/dx = {poly([2*a,b])}', f'm = {n(m)}', f'स्पर्श रेखा: y − {p(y)} = {n(m)}(x − {p(x)})', f'**y = {lin(m,y-m*x)}**', f'अभिलंब: y − {p(y)} = {n(F(-1,m)) if m not in (1,-1) else n(-m)}(x − {p(x)})', f'**{terms([(1,"x"),(m,"y")])} = {n(x+m*y)}**')
@kind('06', 'डिब्बा बनाना', 'V को कटी भुजा x में लिखिए, V′ = 0, फालतू मूल छोड़िए।')
def _():
    a = 6 * ri(1, 10)
    return ask(f'{a} cm भुजा की वर्गाकार चादर के कोनों से बराबर वर्ग काटकर सबसे बड़े आयतन का खुला डिब्बा बनाइए।', f'कटी भुजा x, आधार {a} − 2x, ऊँचाई x', f'V = x({a} − 2x)²', f'V′ = ({a} − 2x)² − 4x({a} − 2x)', f'= ({a} − 2x)({a} − 6x)', f'x = {a//2} पर आधार 0 हो जाता है, इसलिए x = {a//6}', f'V″ = 24x − {8*a} = {n(4*a-8*a)} < 0, उच्चतम', f'काटी जाने वाली भुजा **{a//6} cm**', f'आयतन = {a//6} × {2*a//3}² = **{a//6*(2*a//3)**2} cm³**')
@kind('06', 'परिवर्तन की दर: गोला', 'V = (4/3)πr³ को t के सापेक्ष अवकलित कीजिए।')
def _():
    r = ri(2, 15); k = ri(1, 12); q = 4*r*r; v = k * 4 * R.choice([1, 5, 10, 25])
    return ask(f'गोल गुब्बारे में हवा {v} cm³/s से भर रही है। त्रिज्या {r} cm होने पर त्रिज्या और पृष्ठ क्षेत्रफल किस दर से बढ़ रहे हैं?', 'dV/dt = 4πr² dr/dt', f'{v} = 4π × {r*r} × dr/dt', f'dr/dt = {v}/({q}π)', f'= **{n(F(v,q))} × 1/π cm/s**', 'S = 4πr², dS/dt = 8πr dr/dt', f'= 8π × {r} × {n(F(v,q))} × 1/π', f'= **{n(F(v,q)*8*r)} cm²/s**')
# ---------- 7 समाकलन
@kind('07', 'बहुपद और घात', 'हर पद अलग: घात में 1 जोड़िए, नई घात से भाग।')
def _():
    c = [nz(-9, 9) for _ in range(4)]; I_ = integ(c)
    return ask(f'∫({poly(c)}) dx निकालिए।', 'I = ' + terms([(a, f'({xp(4-i)}/{4-i})' if i < 3 else 'x') for i, a in enumerate(c)]) + ' + C', f'= **{poly(I_)} + C**')
@kind('07', 'प्रतिस्थापन', 'अंदर वाले को t मानिए, उसका अवकलज बाहर बैठा है।', 8)
def _():
    k = ri(0, 2); m, a, q = ri(2, 4), nz(-7, 9), ri(2, 6); u = terms([(1, xp(m)), (a, '')]); x = xp(m-1)
    h = f't = {u}, dt = {terms([(m,x)])} dx'
    if k == 0: return ask(f'∫{x}({u}){sup(q)} dx निकालिए।', h, f'I = (1/{m})∫t{sup(q)} dt', f'= (1/{m}) × t{sup(q+1)}/{q+1} + C', f'= **({u}){sup(q+1)}/{m*(q+1)} + C**')
    if k == 1: return ask(f'∫{x}/({u}) dx निकालिए।', h, f'I = (1/{m})∫dt/t', f'= **(1/{m}) log|{u}| + C**')
    f, g = R.choice([('cos', 'sin'), ('sin', '−cos')]); return ask(f'∫{x} {f}({u}) dx निकालिए।', h, f'I = (1/{m})∫{f} t dt', f'= {g[0] if g[0]=="−" else ""}(1/{m}) {g.strip("−")} t + C', f'= **{g[0] if g[0]=="−" else ""}(1/{m}) {g.strip("−")}({u}) + C**')
@kind('07', 'आंशिक भिन्न', 'हर के एक गुणनखंड को ढककर उसका मूल बाकी में रखिए।', 8)
def _():
    r, s = R.sample([i for i in range(-5, 6) if i], 2); a, b = ri(1, 5), nz(-7, 9); A = F(a*r+b, r-s); B = F(a*s+b, s-r)
    if not A or not B: return
    L = lambda c, t: f'{"" if c==1 else frac(c)+" "}log|{fac(t)[1:-1]}|'
    ans = ('−' if A < 0 else '') + L(abs(A), r) + (' − ' if B < 0 else ' + ') + L(abs(B), s)
    return ask(f'∫({lin(a,b)})/[{fac(r)}{fac(s)}] dx निकालिए।', f'({lin(a,b)})/[{fac(r)}{fac(s)}] = A/{fac(r)} + B/{fac(s)}', f'x = {n(r)}: A = ({n(a*r+b)})/({n(r)} − {p(s)}) = {n(A)}', f'x = {n(s)}: B = ({n(a*s+b)})/({n(s)} − {p(r)}) = {n(B)}', f'जाँच: A + B = {n(A+B)}, जो x का गुणांक है ✓', f'I = **{ans} + C**')
@kind('07', 'अंश रैखिक, हर द्विघात', 'अंश = A × (हर का अवकलज) + B, फिर log और tan⁻¹।', 8)
def _():
    h, k = nz(-4, 4), ri(1, 5); p_, q = 2 * ri(1, 4), nz(-7, 9); b, c = 2*h, h*h+k*k; A = p_//2; B = q - A*b; den = poly([1, b, c])
    if not B: return
    u = lin(1, h); at = f'tan⁻¹({u})' if k == 1 else f'tan⁻¹[({u})/{k}]'; co = F(B, k)
    return ask(f'∫({lin(p_,q)})/({den}) dx निकालिए।', f'हर का अवकलज = {lin(2,b)}', f'{lin(p_,q)} = {A}({lin(2,b)}) {"+" if B>0 else "−"} {abs(B)}', f'पहला भाग = {"" if A==1 else A} log({den})', f'{den} = ({u})² + {k*k}', f'दूसरा भाग = {n(B)}∫dx/[({u})² + {k*k}]', f'= {"" if co==1 else "−" if co==-1 else frac(co)+" "}{at}', f'I = **{"" if A==1 else str(A)+" "}log({den}) {"+" if co>0 else "−"} {"" if abs(co)==1 else frac(abs(co))+" "}{at} + C**')
@kind('07', 'खंडशः समाकलन', 'ILATE से पहला फलन चुनिए।', 8)
def _():
    k = ri(0, 2); a = ri(2, 7)
    if k == 0: return ask(f'∫x e^({a}x) dx निकालिए।', f'u = x, v = e^({a}x)', f'I = x e^({a}x)/{a} − (1/{a})∫e^({a}x) dx', f'= x e^({a}x)/{a} − e^({a}x)/{a*a} + C', f'= **e^({a}x)({a}x − 1)/{a*a} + C**')
    if k == 1: return ask(f'∫x sin {a}x dx निकालिए।', f'u = x, v = sin {a}x', f'I = −(x cos {a}x)/{a} + (1/{a})∫cos {a}x dx', f'= **−(x cos {a}x)/{a} + (sin {a}x)/{a*a} + C**')
    return ask(f'∫x{sup(a)} log x dx निकालिए।', f'u = log x, v = x{sup(a)}', f'I = (x{sup(a+1)}/{a+1}) log x − ∫(1/x)(x{sup(a+1)}/{a+1}) dx', f'= (x{sup(a+1)}/{a+1}) log x − (1/{a+1})∫x{sup(a)} dx', f'= **(x{sup(a+1)}/{a+1}) log x − x{sup(a+1)}/{(a+1)**2} + C**')
@kind('07', 'निश्चित समाकल', 'F(b) − F(a)।')
def _():
    c = [nz(-4, 6), nz(-6, 6), nz(-6, 7)]; a = ri(-2, 1); b = a + ri(1, 3); G = integ(c); sb = lambda v: str(v).translate(str.maketrans('0123456789-', '₀₁₂₃₄₅₆₇₈₉₋'))
    return ask(f'∫{sb(a)}{str(b).translate(SUP)} ({poly(c)}) dx का मान निकालिए।', f'F(x) = {poly(G)}', f'F({n(b)}) = {n(ev(G,b))}', f'F({n(a)}) = {n(ev(G,a))}', f'I = {n(ev(G,b))} − {p(ev(G,a))}', f'= **{n(ev(G,b)-ev(G,a))}**')
@kind('07', 'मापांक वाला निश्चित समाकल', 'जहाँ अंदर वाला 0 हो, वहाँ अंतराल तोड़िए।')
def _():
    m = ri(-3, 4); a, b = m - ri(1, 5), m + ri(1, 5); u = lin(1, -m)
    return ask(f'{n(a)} से {n(b)} तक |{u}| का समाकल निकालिए।', f'{u} = 0 से x = {n(m)}', f'{n(a)} से {n(m)} तक |{u}| = {lin(-1,m)}', f'पहला भाग = {m-a}²/2 = {n(F((m-a)**2,2))}', f'{n(m)} से {n(b)} तक |{u}| = {u}', f'दूसरा भाग = {b-m}²/2 = {n(F((b-m)**2,2))}', f'I = **{n(F((m-a)**2+(b-m)**2,2))}**')
# ---------- 8 समाकलनों के अनुप्रयोग
@kind('08', 'परवलय और रेखा के बीच', 'साथ हल करके सीमाएँ, फिर ∫(ऊपर − नीचे) dx।', 8)
def _():
    r = ri(-3, 1); s = r + ri(1, 4); m, c = r + s, -r*s; k = ri(-2, 4); g = [F(-1), F(m), F(c)]; G = integ(g); A = ev(G, s) - ev(G, r); ln = lin(m, c + k) if m else n(c + k); pb = poly([1, 0, k])
    return ask(f'y = {pb} और y = {ln} से घिरा क्षेत्रफल निकालिए।', f'{pb} = {ln}', f'{poly([1,-m,-c])} = 0', f'{fac(r)}{fac(s)} = 0, x = {n(r)}, {n(s)}', 'इनके बीच रेखा ऊपर है।', f'A = ∫({n(r)} से {n(s)}) ({poly(g)}) dx', f'समाकल G(x) = {poly(G)}', f'G({n(s)}) = {n(ev(G,s))}, G({n(r)}) = {n(ev(G,r))}', f'A = **{n(A)} वर्ग इकाई**', f'जाँच: (अंतर)³/6 = {s-r}³/6 = {n(A)} ✓')
@kind('08', 'रेखा के नीचे का क्षेत्रफल', 'रेखा बीच में अक्ष काटे, तो टुकड़े कीजिए।', 6)
def _():
    m, z = ri(1, 4), ri(0, 4); a, b = z - ri(1, 3), z + ri(1, 5); L = F(m*(z-a)**2, 2); U = F(m*(b-z)**2, 2); f = lin(m, -m*z)
    return ask(f'y = {f}, x-अक्ष, x = {n(a)} और x = {n(b)} से घिरा क्षेत्रफल निकालिए।', f'y = 0 से x = {n(z)}, जो {n(a)} और {n(b)} के बीच है।', f'{n(a)} से {n(z)}: रेखा अक्ष के नीचे, समाकल = {n(-L)}, क्षेत्रफल {n(L)}', f'{n(z)} से {n(b)}: ऊपर, क्षेत्रफल {n(U)}', f'कुल = **{n(L+U)} वर्ग इकाई**', f'केवल सीधा समाकल लेते, तो {n(U-L)} आता, जो गलत है।')
@kind('08', 'दीर्घवृत्त', 'चार बराबर भाग: 4 × पहला चतुर्थांश।', 5)
def _():
    a, b = R.sample(range(2, 10), 2)
    return ask(f'x²/{a*a} + y²/{b*b} = 1 का क्षेत्रफल समाकलन से निकालिए।', f'a = {a}, b = {b}', f'पहले चतुर्थांश में y = {frac(F(b,a))}√({a*a} − x²)', f'A = 4 × {frac(F(b,a))} × ∫₀{str(a).translate(SUP)} √({a*a} − x²) dx', f'∫₀{str(a).translate(SUP)} √({a*a} − x²) dx = ({a*a}/2)(π/2) = {frac(F(a*a,4))}π', f'A = {frac(F(4*b,a))} × {frac(F(a*a,4))}π', f'= **{a*b}π वर्ग इकाई**')
@kind('08', 'परवलय और उसकी जीवा', 'x-अक्ष के दोनों ओर बराबर, इसलिए दुगुना।', 6)
def _():
    a, b = ri(1, 4), ri(1, 4); k = a * b * b  # y²=4ax, x=k·? choose x = a b²
    return ask(f'y² = {4*a}x और x = {k} से घिरा क्षेत्रफल निकालिए।', f'ऊपरी भाग y = √({4*a}x)', f'A = 2∫(0 से {k}) √({4*a}x) dx', f'= 2√{4*a} × (2/3) × {k}^(3/2)', f'√{4*a} × {k}^(3/2) = {k} × √({4*a} × {k}) = {k} × {2*a*b}', f'A = (4/3) × {k*2*a*b}', f'= **{n(F(4*k*2*a*b,3))} वर्ग इकाई**')
@kind('08', 'दो परवलय', 'y² = 4ax और x² = 4by, दोनों मूल बिंदु से जाते हैं।', 5)
def _():
    a = ri(1, 6); t = 4*a
    return ask(f'y² = {t}x और x² = {t}y के बीच का क्षेत्रफल निकालिए।', f'y = x²/{t} रखिए: x⁴/{t*t} = {t}x', f'x³ = {t}³, x = 0 या {t}', f'A = ∫(0 से {t}) [√({t}x) − x²/{t}] dx', f'पहला पद = √{t} × (2/3) × {t}^(3/2) = (2/3) × {t*t} = {n(F(2*t*t,3))}', f'दूसरा पद = {t}³/{3*t} = {n(F(t*t,3))}', f'A = **{n(F(t*t,3))} वर्ग इकाई**')
@kind('08', 'समाकलन से त्रिभुज', 'तीन रेखाओं के नीचे के क्षेत्रफल जोड़िए-घटाइए, सारणिक से जाँचिए।', 6)
def _():
    x = sorted(R.sample(range(-3, 8), 3)); y = [ri(0, 7) for _ in x]; T = lambda i, j: F((y[i]+y[j])*(x[j]-x[i]), 2); A = T(0,1)+T(1,2)-T(0,2)
    if not A: return
    P = [f'({n(a)}, {n(b)})' for a, b in zip(x, y)]; E = lambda i, j: (lambda m: f'y = {lin(m, y[i]-m*x[i]) if m else n(y[i])}')(F(y[j]-y[i], x[j]-x[i]))
    return ask(f'समाकलन से {", ".join(P)} शीर्षों वाले त्रिभुज का क्षेत्रफल निकालिए।', f'पहली भुजा: {E(0,1)}', f'दूसरी भुजा: {E(1,2)}', f'तीसरी भुजा: {E(0,2)}', f'पहली के नीचे ({n(x[0])} से {n(x[1])}): {n(T(0,1))}', f'दूसरी के नीचे ({n(x[1])} से {n(x[2])}): {n(T(1,2))}', f'तीसरी के नीचे ({n(x[0])} से {n(x[2])}): {n(T(0,2))}', f'A = |{n(T(0,1))} + {n(T(1,2))} − {n(T(0,2))}|', f'= **{n(abs(A))} वर्ग इकाई**')
# ---------- 9 अवकल समीकरण
EX = lambda k: 'e^x' if k == 1 else f'e^({terms([(k,"x")])})'
@kind('09', 'हल की जाँच', 'y′ और y″ निकालकर बायाँ पक्ष 0 दिखाइए।', 5)
def _():
    r, s = R.sample([-4, -3, -2, -1, 1, 2, 3, 4], 2); f = terms([(1, 'y″'), (-(r+s), 'y′'), (r*s, 'y')])
    return ask(f'जाँचिए कि y = A{EX(r)} + B{EX(s)}, {f} = 0 का व्यापक हल है।', f'y′ = {terms([(r,"A"+EX(r)),(s,"B"+EX(s))])}', f'y″ = {terms([(r*r,"A"+EX(r)),(s*s,"B"+EX(s))])}', f'A{EX(r)} का गुणांक: {terms([(r*r,""),(-(r+s)*r,""),(r*s,"")])} = 0', f'B{EX(s)} का गुणांक: {terms([(s*s,""),(-(r+s)*s,""),(r*s,"")])} = 0', 'बायाँ पक्ष 0 है। दो स्वेच्छ अचर हैं और कोटि 2 है, इसलिए **व्यापक हल है**।')
@kind('09', 'चर पृथक्करण', 'y एक ओर, x दूसरी ओर।', 8)
def _():
    a, m, y0 = nz(-4, 5), ri(1, 4), ri(1, 5); k = F(a, m+1); x = terms([(a, xp(m))]); K = terms([(k, xp(m+1))])
    if ri(0, 1): return ask(f'dy/dx = {terms([(a,xp(m)+"y")])}, y(0) = {y0} हल कीजिए।', f'dy/y = {x} dx', f'log|y| = {K} + C₁', f'y = C e^({K})', f'x = 0, y = {y0}: C = {y0}', f'**y = {"" if y0==1 else y0}e^({K})**')
    return ask(f'dy/dx = {terms([(a,xp(m)+"y²")])}, y(0) = {y0} हल कीजिए।', f'dy/y² = {x} dx', f'−1/y = {K} + C', f'x = 0, y = {y0}: C = {n(F(-1,y0))}', f'1/y = {terms([(F(1,y0),""),(-k,xp(m+1))])}', f'**y = 1/({terms([(F(1,y0),""),(-k,xp(m+1))])})**')
@kind('09', 'समघातीय', 'y = vx रखिए।', 6)
def _():
    a, b = nz(-5, 6), nz(-3, 5)
    if b == 1: return ask(f'x dy/dx = {terms([(a,"x"),(1,"y")])}, x > 0 हल कीजिए।', f'dy/dx = {terms([(a,""),(1,"y/x")])}', f'v + x dv/dx = {terms([(a,""),(1,"v")])}', f'dv = {n(a)} dx/x', f'v = {terms([(a,"log x")])} + C', f'**y = {terms([(a,"x log x")])} + Cx**')
    c = F(a, 1-b); e = b - 1
    return ask(f'x dy/dx = {terms([(a,"x"),(b,"y")])}, x > 0 हल कीजिए।', f'dy/dx = {terms([(a,""),(b,"y/x")])}', f'y = vx: v + x dv/dx = {terms([(a,""),(b,"v")])}', f'x dv/dx = {terms([(a,""),(e,"v")])}', f'dv/({terms([(a,""),(e,"v")])}) = dx/x', f'{terms([(a,""),(e,"v")])} = C₁x{sup(e)}', f'v = {terms([(c,"")])} + Cx{sup(e)}', f'**y = {terms([(c,"x")])} + C{xp(b) if b else ""}**' if b > 0 else f'**y = {terms([(c,"x")])} + C/{xp(-b)}**')
@kind('09', 'रैखिक: dy/dx + Py = Q', 'IF = e^(∫P dx), फिर y × IF = ∫Q × IF dx + C।', 8)
def _():
    if ri(0, 1):
        a, b, c = nz(-4, 5), nz(-4, 5), ri(1, 6); k = F(c, a+b) if a + b else None
        if k is None: return ask(f'dy/dx {"+" if a>0 else "−"} {terms([(abs(a),"y")])} = {terms([(c,EX(b))])} हल कीजिए।', f'P = {n(a)}, IF = {EX(a)}', f'y {EX(a)} = ∫{c} dx', f'= {terms([(c,"x")])} + C', f'**y = ({terms([(c,"x")])} + C){EX(-a)}**')
        return ask(f'dy/dx {"+" if a>0 else "−"} {terms([(abs(a),"y")])} = {terms([(c,EX(b))])} हल कीजिए।', f'P = {n(a)}, IF = {EX(a)}', f'y {EX(a)} = ∫{terms([(c,EX(a+b))])} dx', f'= {terms([(k,EX(a+b))])} + C', f'**y = {terms([(k,EX(b))])} + C{EX(-a)}**')
    a, m = ri(1, 4), ri(1, 4); k = F(1, a+m); y1 = ri(1, 4); C = y1 - k
    return ask(f'x dy/dx + {terms([(a,"y")])} = x{sup(m)}, x > 0, y(1) = {y1} हल कीजिए।', f'x से भाग: dy/dx + ({a}/x)y = {xp(m-1) or 1}', f'IF = e^({terms([(a,"log x")])}) = x{sup(a)}', f'y x{sup(a)} = ∫x{sup(a+m-1)} dx', f'= x{sup(a+m)}/{a+m} + C', f'x = 1, y = {y1}: C = {y1} − 1/{a+m} = {n(C)}', f'**y = x{sup(m)}/{a+m} + {n(C)} × 1/x{sup(a)}**')
@kind('09', 'वृद्धि और क्षय', 'dy/dt = ky का हल y = y₀e^(kt) है; बराबर समय में बराबर गुणक।', 6)
def _():
    y0 = ri(1, 9) * 10000; g = R.choice([F(5,4), F(6,5), F(3,2), F(11,10), F(4,5), F(9,10), F(1,2)]); t = ri(2, 6); m = ri(2, 4); v = y0 * g**m
    if v.denominator != 1: return
    w = R.choice(['किसी कस्बे की आबादी', 'जीवाणुओं की संख्या', 'किसी जंगल में पक्षियों की संख्या'])
    return ask(f'{w} मौजूद संख्या के अनुपात में बदलती है। यह {y0} से {t} {"घंटे" if "जीवाणु" in w else "वर्ष"} में {n(y0*g)} हो गई। शुरू से {t*m} {"घंटे" if "जीवाणु" in w else "वर्ष"} बाद कितनी होगी?', 'dy/dt = ky, इसलिए y = y₀e^(kt)', f't = {t}: e^({t}k) = {n(y0*g)}/{y0} = {n(g)}', f't = {t*m}: y = {y0} × (e^({t}k)){sup(m)}', f'= {y0} × ({n(g)}){sup(m)}', f'= **{n(v)}**')
# ---------- 10 सदिश
tv = lambda lo=-4, hi=5: [nz(lo, hi) for _ in range(3)]
@kind('10', 'मापांक, मात्रक सदिश और दिक्-कोसाइन', 'घटकों के वर्गों के योग का मूल।')
def _():
    a = R.choice([[1,2,2],[2,3,6],[1,4,8],[2,6,9],[4,4,7],[6,6,7],[3,4,12],[2,5,14],[2,10,11],[1,1,1],[1,2,3]]); a = [x * R.choice([1, -1]) for x in R.sample(a, 3)]; m = dot(a, a); k = ri(2, 6)
    return ask(f'a⃗ = {vec(a)} का मात्रक सदिश, दिक्-कोसाइन और इसी दिशा में {k} मापांक वाला सदिश निकालिए।', f'|a⃗| = √({" + ".join(str(x*x) for x in a)})', f'= √{m}' + (f' = {isqrt(m)}' if isqrt(m)**2 == m else ''), f'â = **(1/{rt(m)})({vec(a)})**', f'दिक्-कोसाइन: **{", ".join(n(x)+"/"+rt(m) for x in a)}**', f'{k} मापांक वाला = **({k}/{rt(m)})({vec(a)})**')
@kind('10', 'दो सदिशों के बीच का कोण', 'cos θ = a⃗ · b⃗/(|a⃗||b⃗|)।')
def _():
    a, b = tv(), tv(); d = dot(a, b); m = dot(a, a) * dot(b, b); o, i = root(m)
    if abs(d) == isqrt(m) and i == 1: return
    c = F(d, o); cs = n(c) if i == 1 else f'{n(c.numerator)}/{"(" if c.denominator>1 else ""}{"" if c.denominator==1 else c.denominator}√{i}{")" if c.denominator>1 else ""}'
    return ask(f'a⃗ = {vec(a)} और b⃗ = {vec(b)} के बीच का कोण निकालिए।', f'a⃗ · b⃗ = {prod(zip(a,b))}', f'= {n(d)}', f'|a⃗| = √{dot(a,a)}, |b⃗| = √{dot(b,b)}', '**θ = 90°**, सदिश लंब हैं।' if d == 0 else f'cos θ = {n(d)}/√{m}', '' if d == 0 else f'**θ = cos⁻¹({cs})**' + (', अधिक कोण' if d < 0 else ', न्यून कोण'))
@kind('10', 'सदिश गुणनफल, क्षेत्रफल और लंब मात्रक सदिश', 'सारणिक खोलिए, बीच के पद का ऋण याद रखिए।', 7)
def _():
    a, b = tv(), tv(); c = cross(a, b); m = dot(c, c)
    if not m: return
    return ask(f'a⃗ = {vec(a)} और b⃗ = {vec(b)} के लिए a⃗ × b⃗, समांतर चतुर्भुज का क्षेत्रफल और दोनों पर लंब मात्रक सदिश निकालिए।', f'$? a⃗~×~b⃗ = D[î ĵ k̂; {" ".join(map(n,a))}; {" ".join(map(n,b))}]', f'î: {p(a[1])}×{p(b[2])} − {p(a[2])}×{p(b[1])} = {n(c[0])}', f'ĵ: −[{p(a[0])}×{p(b[2])} − {p(a[2])}×{p(b[0])}] = {n(c[1])}', f'k̂: {p(a[0])}×{p(b[1])} − {p(a[1])}×{p(b[0])} = {n(c[2])}', f'a⃗ × b⃗ = **{vec(c)}**', f'क्षेत्रफल = √{m} = **{rt(m)} वर्ग इकाई**', f'लंब मात्रक सदिश = **±(1/{rt(m)})({vec(c)})**' if m > 1 else f'लंब मात्रक सदिश = **±({vec(c)})**', f'जाँच: a⃗ · (a⃗ × b⃗) = {prod(zip(a,c))} = 0 ✓')
@kind('10', 'प्रक्षेप और सदिश के दो भाग', 'समांतर भाग = [(a⃗ · b⃗)/|b⃗|²]b⃗, लंब भाग = a⃗ − समांतर भाग।')
def _():
    a, b = tv(), tv(-2, 2); d, m = dot(a, b), dot(b, b)
    if not d: return
    k = F(d, m); P = [k*x for x in b]; Q = [x-y for x, y in zip(a, P)]
    return ask(f'a⃗ = {vec(a)} का b⃗ = {vec(b)} पर प्रक्षेप निकालिए और a⃗ को b⃗ के समांतर तथा लंब भागों में तोड़िए।', f'a⃗ · b⃗ = {prod(zip(a,b))} = {n(d)}', f'|b⃗|² = {m}', f'प्रक्षेप = **{n(d)}/{rt(m)}**', f'समांतर भाग = {frac(k)}({vec(b)})', f'= **{vec(P)}**', f'लंब भाग = **{vec(Q)}**', f'जाँच: लंब भाग · b⃗ = {n(dot(Q,b))} ✓')
@kind('10', 'विभाजन सूत्र', 'अंतः (mb⃗ + na⃗)/(m + n), बाह्य (mb⃗ − na⃗)/(m − n)।')
def _():
    a, b = tv(-5, 6), tv(-5, 6); m, k = R.sample(range(1, 5), 2)
    return ask(f'A({vec(a)}) और B({vec(b)}) को मिलाने वाले रेखाखंड को {m} : {k} में अंतः और बाह्य बाँटने वाले बिंदु निकालिए।', f'अंतः = [{m}({vec(b)}) + {k}({vec(a)})]/{m+k}', f'= **{vec([F(m*y+k*x,m+k) for x,y in zip(a,b)])}**', f'बाह्य = [{m}({vec(b)}) − {k}({vec(a)})]/{p(m-k)}', f'= **{vec([F(m*y-k*x,m-k) for x,y in zip(a,b)])}**')
@kind('10', 'मापांक से मापांक', '|a⃗ ± b⃗|² खोलिए।')
def _():
    x, y = ri(2, 9), ri(2, 9); d = ri(-x*y+1, x*y-1); P, M = x*x+y*y+2*d, x*x+y*y-2*d; c = x*x*y*y-d*d
    return ask(f'|a⃗| = {x}, |b⃗| = {y}, a⃗ · b⃗ = {n(d)} हो, तो |a⃗ + b⃗|, |a⃗ − b⃗| और |a⃗ × b⃗| निकालिए।', f'|a⃗ + b⃗|² = {x*x} + {y*y} + 2×{p(d)} = {P}', f'|a⃗ + b⃗| = **{rt(P)}**', f'|a⃗ − b⃗|² = {x*x} + {y*y} − 2×{p(d)} = {M}', f'|a⃗ − b⃗| = **{rt(M)}**', f'|a⃗ × b⃗|² = {x*x} × {y*y} − {p(d)}² = {c}', f'|a⃗ × b⃗| = **{rt(c)}**')
@kind('10', 'समतलीयता और आयतन', 'त्रिक गुणनफल = 3 × 3 सारणिक।', 6)
def _():
    M = [tv(-3, 4) for _ in range(3)]; c = cross(M[1], M[2]); D = dot(M[0], c)
    if R.random() < .3: M[2] = [x - y for x, y in zip(M[0], M[1])]; c = cross(M[1], M[2]); D = 0
    if not all(any(r) for r in M): return
    return ask(f'a⃗ = {vec(M[0])}, b⃗ = {vec(M[1])}, c⃗ = {vec(M[2])} समतलीय हैं? नहीं हों, तो इनसे बने समांतर षट्फलक का आयतन निकालिए।', f'b⃗ × c⃗ = {vec(c)}', f'a⃗ · (b⃗ × c⃗) = {prod(zip(M[0],c))}', f'= {n(D)}', f'शून्य नहीं, इसलिए समतलीय नहीं। आयतन = **{abs(D)} घन इकाई**' if D else '0 है, इसलिए **समतलीय हैं**।')
# ---------- 11 त्रिविमीय ज्यामिति
def line(P, d): return ' = '.join((f'({lin(1,-a,v)})' if a else v) + f'/{p(b)}' for a, b, v in zip(P, d, 'xyz'))
def prim(v): g = gcd(gcd(v[0], v[1]), v[2]); return [x // g for x in v]
@kind('11', 'दो बिंदुओं से रेखा', 'दिशा = अंत − आरंभ।')
def _():
    A, d = tv(-5, 6), tv(-5, 6); B = [x+y for x, y in zip(A, d)]; m = dot(d, d)
    return ask(f'A{tri(A)} और B{tri(B)} से जाने वाली रेखा के दोनों रूप और दिक्-कोसाइन लिखिए।', f'AB⃗ = {vec(d)}', f'सदिश रूप: **r⃗ = {vec(A)} + λ({vec(d)})**', f'कार्तीय रूप: **{line(A,d)}**', f'|AB⃗| = √{m} = {rt(m)}', f'दिक्-कोसाइन: **{", ".join(n(x)+"/"+rt(m) for x in d)}**')
@kind('11', 'रेखाओं के बीच का कोण', 'दिशाओं का डॉट, मापांक के साथ।')
def _():
    a, b = tv(), tv(); P, Q = tv(), tv(); d = abs(dot(a, b)); m = dot(a, a)*dot(b, b)
    if d*d == m: return
    return ask(f'{line(P,a)} और {line(Q,b)} के बीच का कोण निकालिए।', f'दिशाएँ {tri(a)} और {tri(b)}', f'डॉट = {prod(zip(a,b))} = {n(dot(a,b))}', '**90°**, रेखाएँ लंब हैं।' if not d else f'cos θ = {d}/(√{dot(a,a)} × √{dot(b,b)})', '' if not d else f'**θ = cos⁻¹({d}/{rt(m)})**')
@kind('11', 'लंबपाद, दूरी और प्रतिबिंब', 'रेखा पर λ वाला बिंदु, डॉट = 0, फिर 2N − P।', 7)
def _():
    A, d = tv(-5, 5), prim(tv(-3, 3)); t = nz(-2, 3); N = [x+t*y for x, y in zip(A, d)]; u, v = tv(-3, 3), None; w = cross(d, u)
    if not any(w): return
    w = prim(w); P = [x+y for x, y in zip(N, w)]; m = dot(w, w); s = dot(d, d); k = dot(d, [x-y for x, y in zip(A, P)])
    return ask(f'P{tri(P)} से रेखा {line(A,d)} पर लंबपाद, लंब दूरी और P का प्रतिबिंब निकालिए।', 'रेखा पर बिंदु N(' + ', '.join(terms([(a,''),(b,'λ')]) if a else terms([(b,'λ')]) for a, b in zip(A, d)) + ')', 'PN⃗ के घटक: ' + ', '.join(terms([(a-c,''),(b,'λ')]) for a, b, c in zip(A, d, P)), f'PN⃗ · दिशा = 0: {terms([(s,"λ"),(k,"")])} = 0', f'λ = {n(t)}', f'लंबपाद **N{tri(N)}**', f'दूरी = √({" + ".join(str(x*x) for x in w)}) = **{rt(m)}**', f'प्रतिबिंब = 2N − P = **{tri([2*a-b for a,b in zip(N,P)])}**')
@kind('11', 'विषमतलीय रेखाओं के बीच न्यूनतम दूरी', '|(b⃗₁ × b⃗₂) · (a⃗₂ − a⃗₁)|/|b⃗₁ × b⃗₂|।', 7)
def _():
    A, B, a, b = tv(), tv(), tv(-3, 4), tv(-3, 4); c = cross(a, b); e = [y-x for x, y in zip(A, B)]; m = dot(c, c)
    if not m or not any(e): return
    d = abs(dot(c, e)); o, i = root(m); q = F(d, o); ans = n(q) if i == 1 else f'{q.numerator}/{"(" if q.denominator>1 else ""}{"" if q.denominator==1 else q.denominator}√{i}{")" if q.denominator>1 else ""}'
    return ask(f'r⃗ = {vec(A)} + λ({vec(a)}) और r⃗ = {vec(B)} + μ({vec(b)}) के बीच न्यूनतम दूरी निकालिए।', f'a⃗₂ − a⃗₁ = {vec(e)}', f'b⃗₁ × b⃗₂ = {vec(c)}', f'|b⃗₁ × b⃗₂| = √{m} = {rt(m)}', f'डॉट = {prod(zip(c,e))} = {n(dot(c,e))}', f'**d = {ans}**' if d else 'd = 0, **रेखाएँ काटती हैं**')
@kind('11', 'दो रेखाओं का प्रतिच्छेद बिंदु', 'दोनों पर सामान्य बिंदु लिखिए, दो घटक बराबर, तीसरे से जाँच।', 6)
def _():
    X, a, b = tv(-4, 5), tv(-3, 3), tv(-3, 3); l, m = nz(-2, 2), nz(-2, 2)
    if a[0]*b[1] == a[1]*b[0]: return
    A = [x-l*y for x, y in zip(X, a)]; B = [x-m*y for x, y in zip(X, b)]
    g = lambda P, d, s: '(' + ', '.join(terms([(u,''),(v,s)]) for u, v in zip(P, d)) + ')'
    return ask(f'सिद्ध कीजिए कि {line(A,a)} और {line(B,b)} काटती हैं, और बिंदु निकालिए।', f'पहली पर बिंदु {g(A,a,"λ")}', f'दूसरी पर बिंदु {g(B,b,"μ")}', f'x बराबर: {terms([(A[0],""),(a[0],"λ")])} = {terms([(B[0],""),(b[0],"μ")])}', f'y बराबर: {terms([(A[1],""),(a[1],"λ")])} = {terms([(B[1],""),(b[1],"μ")])}', f'हल करने पर λ = {n(l)}, μ = {n(m)}', f'z की जाँच: {n(A[2]+l*a[2])} = {n(B[2]+m*b[2])} ✓', f'प्रतिच्छेद बिंदु **{tri(X)}**')
@kind('11', 'तीन बिंदुओं से समतल (JEE)', 'अभिलंब = AB⃗ × AC⃗।', 5)
def _():
    A, B, C = tv(-4, 5), tv(-4, 5), tv(-4, 5); u, v = [[y-x for x, y in zip(A, Z)] for Z in (B, C)]; c = cross(u, v)
    if not any(c): return
    q = prim(c); q = q if next(x for x in q if x) > 0 else [-x for x in q]; D = dot(q, A); m = dot(q, q)
    return ask(f'A{tri(A)}, B{tri(B)}, C{tri(C)} से जाने वाला समतल और मूल बिंदु से उसकी दूरी निकालिए।', f'AB⃗ = {vec(u)}, AC⃗ = {vec(v)}', f'AB⃗ × AC⃗ = {vec(c)}', f'अभिलंब के अनुपात {tri(q)}', f'समतल: **{terms(list(zip(q,"xyz")))} = {n(D)}**', f'जाँच B से: {prod(zip(q,B))} = {n(D)} ✓', f'दूरी = **{abs(D)}/{rt(m)}**' if D else 'दूरी = **0**, समतल मूल बिंदु से जाता है')
# ---------- 12 रैखिक प्रोग्रामन
def lpp(kindmax):
    c, d = ri(1, 4), ri(1, 4); e, f = ri(1, 4), ri(1, 4); X, Y = ri(1, 7), ri(1, 7)
    if c*f - d*e == 0: return
    C, E = c*X+d*Y, e*X+f*Y; z = (ri(1, 9), ri(1, 9)); xs = (F(C, c), F(E, e)); ys = (F(C, d), F(E, f))
    if (xs[0]-xs[1])*(ys[0]-ys[1]) >= 0 or max(xs+ys) > 24: return
    pk = min if kindmax else max; x, y = pk(xs), pk(ys); V = ([(0, 0)] if kindmax else []) + [(x, F(0)), (F(X), F(Y)), (F(0), y)]
    Z = [z[0]*a+z[1]*b for a, b in V]; best = max(Z) if kindmax else min(Z); s = '≤' if kindmax else '≥'; W = [v for v, q in zip(V, Z) if q == best]
    top = lambda vs: int(max(vs)) + 3; tx, ty = top(xs), top(ys); fl = lambda v: f'{float(v):g}'; P = lambda v: f'({n(v[0])}, {n(v[1])})'
    poly_ = V if kindmax else [(x, 0), (X, Y), (0, y), (0, ty), (tx, ty), (tx, 0)]
    T = [(c, 'x'), (d, 'y')], [(e, 'x'), (f, 'y')]; o = terms(list(zip(z, 'xy')))
    out = ask(f'{"अधिकतम" if kindmax else "न्यूनतम"} Z = {o}, जब {terms(T[0])} {s} {C}, {terms(T[1])} {s} {E}, x ≥ 0, y ≥ 0।', f'पहली रेखा अक्षों पर: {P((xs[0],0))} और {P((0,ys[0]))}', f'दूसरी रेखा अक्षों पर: {P((xs[1],0))} और {P((0,ys[1]))}', f'(0, 0) रखने पर 0 {s} {C} ' + ('सही है, इसलिए मूल बिंदु वाली ओर।' if kindmax else 'गलत है, इसलिए मूल बिंदु से दूर वाली ओर।'),
      f'```graph {terms(T[0])} {s} {C} और {terms(T[1])} {s} {E}', 'size 300', f'x 0 {tx} {1 if tx < 14 else 2} x', f'y 0 {ty} {1 if ty < 9 else 2 if ty < 17 else 4} y', 'fill pale ' + ' '.join(f'{fl(a)},{fl(b)}' for a, b in poly_), f'path blue {fl(xs[0])},0 0,{fl(ys[0])}', f'path red {fl(xs[1])},0 0,{fl(ys[1])}', *[f'point ink {fl(a)} {fl(b)} {P((a,b))}' for a, b in V if (a, b) != (0, 0)], '```',
      f'दोनों रेखाओं को साथ हल करने पर प्रतिच्छेद {P((X,Y))}', *[f'{P(v)} पर Z = {n(q)}' for v, q in zip(V, Z)])
    if not kindmax: out.append(f'क्षेत्र अपरिबद्ध है। {o} < {n(best)} का सुसंगत क्षेत्र से कोई साझा बिंदु नहीं, इसलिए न्यूनतम पक्का है।')
    out.append(f'**{"अधिकतम" if kindmax else "न्यूनतम"} Z = {n(best)}, {P(W[0])} पर**' if len(W) == 1 else f'**Z = {n(best)}, {P(W[0])} और {P(W[1])} को मिलाने वाले रेखाखंड के हर बिंदु पर**'); return out
kind('12', 'अधिकतम Z, परिबद्ध क्षेत्र', 'रेखाएँ, क्षेत्र, कोने, Z की तुलना।', 10)(lambda: lpp(True))
kind('12', 'न्यूनतम Z, अपरिबद्ध क्षेत्र', 'कोनों के बाद अतिरिक्त जाँच भी लिखिए।', 8)(lambda: lpp(False))
# ---------- 13 प्रायिकता
@kind('13', 'P(A), P(B), P(A ∪ B) से सप्रतिबंध प्रायिकता', 'पहले P(A ∩ B) = P(A) + P(B) − P(A ∪ B)।')
def _():
    N = ri(10, 20); i = ri(1, 5); a, b = i+ri(1, 5), i+ri(1, 5); u = a+b-i
    if u > N: return
    return ask(f'P(A) = {a}/{N}, P(B) = {b}/{N}, P(A ∪ B) = {u}/{N} हो, तो P(A|B), P(B|A) और P(A′|B) निकालिए। क्या A और B स्वतंत्र हैं?', f'P(A ∩ B) = {a}/{N} + {b}/{N} − {u}/{N} = {i}/{N}', f'P(A|B) = ({i}/{N})/({b}/{N}) = **{n(F(i,b))}**', f'P(B|A) = ({i}/{N})/({a}/{N}) = **{n(F(i,a))}**', f'P(A′|B) = 1 − {n(F(i,b))} = **{n(1-F(i,b))}**', f'P(A)P(B) = {n(F(a*b,N*N))}, P(A ∩ B) = {n(F(i,N))}', '**स्वतंत्र हैं**' if a*b == i*N else '**स्वतंत्र नहीं हैं**')
@kind('13', 'बिना लौटाए गेंदें', 'हर बार कुल और उस रंग की गिनती एक घटती है।')
def _():
    r, b = ri(3, 9), ri(3, 9); t = r+b; q = t*(t-1)
    return ask(f'थैले में {r} लाल और {b} काली गेंदें हैं। बिना लौटाए दो निकालीं। (i) दोनों लाल (ii) दोनों काली (iii) अलग रंग (iv) दूसरी लाल होने की प्रायिकता निकालिए।', f'(i) ({r}/{t})({r-1}/{t-1}) = **{n(F(r*(r-1),q))}**', f'(ii) ({b}/{t})({b-1}/{t-1}) = **{n(F(b*(b-1),q))}**', f'(iii) ({r}/{t})({b}/{t-1}) + ({b}/{t})({r}/{t-1}) = **{n(F(2*r*b,q))}**', 'जाँच: तीनों का योग 1 ✓', f'(iv) लाल-लाल + काली-लाल = {n(F(r*(r-1),q))} + {n(F(r*b,q))} = **{n(F(r,t))}**')
@kind('13', 'स्वतंत्र रूप से हल करना', 'कम से कम एक = 1 − कोई नहीं।')
def _():
    P = [F(1, k) if R.random() < .6 else F(k-1, k) for k in [ri(2, 6) for _ in range(3)]]; q = [1-x for x in P]; z = q[0]*q[1]*q[2]; o = P[0]*q[1]*q[2]+q[0]*P[1]*q[2]+q[0]*q[1]*P[2]; a = P[0]*P[1]*P[2]
    return ask(f'A, B, C किसी प्रश्न को {n(P[0])}, {n(P[1])}, {n(P[2])} प्रायिकता से स्वतंत्र रूप से हल करते हैं। (i) प्रश्न हल होने (ii) ठीक एक के हल करने (iii) ठीक दो के हल करने की प्रायिकता निकालिए।', f'न कर पाने की: {", ".join(map(n,q))}', f'कोई नहीं: {" × ".join(map(n,q))} = {n(z)}', f'(i) 1 − {n(z)} = **{n(1-z)}**', f'(ii) {n(P[0])}×{n(q[1])}×{n(q[2])} + {n(q[0])}×{n(P[1])}×{n(q[2])} + {n(q[0])}×{n(q[1])}×{n(P[2])} = **{n(o)}**', f'तीनों: {n(a)}', f'(iii) 1 − {n(z)} − {n(o)} − {n(a)} = **{n(1-z-o-a)}**')
@kind('13', 'दो थैले: संपूर्ण प्रायिकता और बेज़', 'कुल = दोनों रास्तों का योग, बेज़ = मेरा रास्ता/योग।', 7)
def _():
    a, b, c, d = [ri(2, 8) for _ in range(4)]; x, y = F(a, 2*(a+b)), F(c, 2*(c+d)); t = x+y
    return ask(f'थैला I में {a} लाल, {b} काली और थैला II में {c} लाल, {d} काली गेंदें हैं। एक थैला चुनकर एक गेंद निकाली। (i) लाल होने की प्रायिकता (ii) लाल निकली, तो थैला I की होने की प्रायिकता निकालिए।', 'E₁, E₂: थैला I, II चुनना; A: गेंद लाल', f'P(E₁) = P(E₂) = ½, P(A|E₁) = {a}/{a+b}, P(A|E₂) = {c}/{c+d}', f'थैला I का रास्ता: ½ × {a}/{a+b} = {n(x)}', f'थैला II का रास्ता: ½ × {c}/{c+d} = {n(y)}', f'(i) P(A) = {n(x)} + {n(y)} = **{n(t)}**', f'(ii) P(E₁|A) = ({n(x)})/({n(t)}) = **{n(x/t)}**')
@kind('13', 'तीन मशीनें: बेज़ प्रमेय', 'हिस्सा × खराब का प्रतिशत, फिर अनुपात।', 7)
def _():
    s = R.choice([(50,30,20),(60,30,10),(40,35,25),(25,35,40),(45,30,25),(20,30,50)]); d = [ri(1, 6) for _ in s]; w = [x*y for x, y in zip(s, d)]; T = sum(w); j = ri(0, 2)
    return ask(f'मशीनें A, B, C कारखाने का {s[0]}%, {s[1]}%, {s[2]}% माल बनाती हैं और इनका {d[0]}%, {d[1]}%, {d[2]}% माल खराब होता है। एक वस्तु खराब निकली। उसके मशीन {"ABC"[j]} की होने की प्रायिकता निकालिए।', *[f'{m}: ({a}/100)({b}/100) = {c}/10000' for m, a, b, c in zip('ABC', s, d, w)], f'कुल खराब = {T}/10000', f'P({"ABC"[j]}|खराब) = {w[j]}/{T}', f'= **{n(F(w[j],T))}**' if F(w[j], T).numerator != w[j] else f'= **{w[j]}/{T}**')
@kind('13', 'प्रायिकता बंटन: k, माध्य और प्रसरण', '∑p = 1, μ = ∑xp, प्रसरण = ∑x²p − μ²।', 7)
def _():
    c = [ri(1, 5) for _ in range(ri(4, 5))]; T = sum(c); m = F(sum(i*a for i, a in enumerate(c)), T); s = F(sum(i*i*a for i, a in enumerate(c)), T)
    return ask('X का बंटन: ' + ', '.join(f'P({i}) = {terms([(a,"k")])}' for i, a in enumerate(c)) + '। k, P(X ≥ 2), माध्य और प्रसरण निकालिए।', f'योग = {T}k = 1, **k = 1/{T}**', f'P(X ≥ 2) = {sum(c[2:])}k = **{n(F(sum(c[2:]),T))}**', f'E(X) = ({" + ".join(f"{i}×{a}" for i, a in enumerate(c))})/{T} = **{n(m)}**', f'E(X²) = ({" + ".join(f"{i*i}×{a}" for i, a in enumerate(c))})/{T} = {n(s)}', f'प्रसरण = {n(s)} − ({n(m)})² = **{n(s-m*m)}**')
@kind('13', 'द्विपद बंटन (JEE)', 'P(X = r) = C(n, r) p^r q^(n−r)।', 6)
def _():
    N = ri(3, 6); q = R.choice([F(1,2), F(1,3), F(1,4), F(2,3), F(1,6)]); r = ri(1, N-1); B = lambda k: comb(N, k) * q**k * (1-q)**(N-k)
    return ask(f'{N} स्वतंत्र परीक्षणों में हर बार सफलता की प्रायिकता {n(q)} है। (i) ठीक {r} सफलताएँ (ii) कम से कम एक सफलता (iii) माध्य और प्रसरण निकालिए।', f'p = {n(q)}, q = {n(1-q)}, n = {N}', f'(i) C({N}, {r})({n(q)}){sup(r)}({n(1-q)}){sup(N-r)}', f'= {comb(N,r)} × {n(q**r)} × {n((1-q)**(N-r))}', f'= **{n(B(r))}**', f'(ii) 1 − ({n(1-q)}){sup(N)} = **{n(1-B(0))}**', f'(iii) माध्य np = **{n(N*q)}**, प्रसरण npq = **{n(N*q*(1-q))}**')

T = 'हल सहित अभ्यास माला'
for ch in sys.argv[1:]:
    f = f'scripts/theory/maths-{ch}.txt'; R.seed(int(ch)); s = open(f).read()
    s = re.sub(r'## विषय \d+: ' + T + r'\n.*?(?=^## )', '', s, flags=re.S | re.M)
    out = ['### इस माला का उपयोग', 'हर प्रकार में संख्याएँ बदलकर कई प्रश्न हैं। पहले दो हल देखिए, बाकी कॉपी में खुद कीजिए, फिर मिलाइए। हाथ तेज़ और गलती कम करने का यही सबसे पक्का तरीका है।']
    for t, how, g, k in CH[ch]: out += ['!! ' + t, '**चाल:** ' + how, *uniq(g, k)]
    i = s.rindex('\n## विषय ') + 1; num = int(re.match(r'## विषय (\d+)', s[i:])[1]); num = len(re.findall(r'^## विषय ', s[:i], re.M)) + 1
    last = re.sub(r'^## विषय \d+', f'## विषय {num+1}', s[i:])
    open(f, 'w').write(s[:i] + f'## विषय {num}: {T}\n' + '\n'.join(out) + '\n' + last); print(ch, sum(l.startswith('? ') for l in out), 'solved')
