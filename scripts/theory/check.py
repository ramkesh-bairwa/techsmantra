"""Checks the mathematics of a chapter source (needs sympy): python check.py <source.txt>
  % a ; b              a equals b (numbers, expressions, matrices, lists), tried at random values of the letters
  % I f ; F            dF/dx = f          % D f,a,b ; v    integral of f from a to b is v (numeric)
  % ... @ 2,3          take the letters between 2 and 3 (default 0.15 to 0.85)
Also every '$' line of matrices: the two sides of each '=' must agree when all entries are numbers or letters."""
from sympy import *
import re, sys, random
import mpmath
N_ = dict(zip('⁰¹²³⁴⁵⁶⁷⁸⁹', '0123456789'))
sy = symbols('x y z a b c d p q r s t u v w k m n l h theta alpha beta phi lam', real=True)
ns = {}; exec('from sympy import *', ns); ns.update({str(i): i for i in sy}); ns['M'] = Matrix; ns['X'] = symbols('x', real=True)
ns['choose'] = binomial
def val(e, env):
    if isinstance(e, (list, tuple)): return [val(i, env) for i in e]
    if isinstance(e, bool) or e in (S.true, S.false): return [1 if e else 0]
    e = e.doit() if hasattr(e, 'doit') else sympify(e)
    if isinstance(e, MatrixBase): return [complex(N(i.subs(env))) for i in e] + [e.shape[0]]
    if isinstance(e, (FiniteSet, set)): return sorted([complex(N(i)) for i in e], key=lambda z: z.real)
    return [complex(N(sympify(e).subs(env)))]
def flat(l): return [j for i in l for j in (flat(i) if isinstance(i, list) else [i])]
def same(a, b, lo=.15, hi=.85):
    for _ in range(4):
        env = {i: random.uniform(lo, hi) for i in sy}
        A, B = flat(val(a, env)), flat(val(b, env))
        if len(A) != len(B) or any(not abs(i - j) < 1e-6 * (1 + abs(i)) for i, j in zip(A, B)): return False
    return True
def check(l):
    dom = (.15, .85)
    if ' @ ' in l: l, d = l.rsplit(' @ ', 1); dom = tuple(float(i) for i in d.split(','))
    kind = l[:2] if l[:2] in ('I ', 'D ') else ''
    a, b = (l[len(kind):]).split(' ; ')
    if kind == 'D ':
        f, lo, hi = eval('(' + a + ')', ns); F = lambdify(ns['x'], f, 'mpmath')
        br = [lo] + [j for j in sorted(set(x0 for x0 in [floor(lo) + i for i in range(0, int(hi - lo) + 2)] if lo < x0 < hi))] + [hi]
        return abs(mpmath.quad(F, [mpmath.mpf(N(i, 20)) for i in br]) - N(eval(b, ns))) < 1e-6
    a, b = eval(a, ns), eval(b, ns)
    if kind == 'I ': a, b = diff(b, ns['x']), a
    return same(a, b, *dom)
def cell(c):
    c = c.replace('~', '').replace('−', '-').replace('×', '*').replace('·', '*').replace('½', '(1/2)').replace('¼', '(1/4)').replace('θ', 'theta').replace('α', 'alpha').replace('β', 'beta').replace('λ', 'lam')
    c = re.sub('[⁰¹²³⁴⁵⁶⁷⁸⁹]+', lambda m: '**' + ''.join(N_[i] for i in m[0]), c); c = re.sub(r'(sin|cos|tan)(\*\*\d)?(theta|alpha|x)', r'\1(\3)\2', c)
    c = re.sub(r'(\d)([a-z(])', r'\1*\2', c); c = re.sub(r'\b([abcxyzpqk])([abcxyzpqk])\b', r'\1*\2', c); c = re.sub(r'([a-z)])\(', lambda m: m[0] if m[1] == 'n' or m[1] == 's' else m[1] + '*(', c); c = re.sub(r'√(\d+)', r'sqrt(\1)', c)
    c = re.sub(r'(?<![\w.])(\d+)/(\d+)', r'Rational(\1,\2)', c)
    return eval(c, ns)
def side(t):
    t = t.strip(); v = []; pos = 0
    for m in re.finditer(r"([DF]?)\[([^\[\]]*)\](′)?", t):
        op = t[pos:m.start()].strip(); pos = m.end()
        A = Matrix([[cell(c) for c in r.split()] for r in m[2].split(';')])
        if m[1] == 'D': A = A.det()
        if m[1] == 'F': A = A[0] / A[1]
        if m[3]: A = A.T
        k = re.fullmatch(r'([+−-]?)\s*([\d½¼]*(?:/\d+)?|[kabcx])\s*', op)
        if not k: raise ValueError(op)
        v.append((k[1].replace('−', '-'), cell(k[2]) if k[2] else 1, A))
    if t[pos:].strip() or not v: raise ValueError('tail')
    tot = None; cur = None
    for s, k, A in v:
        if s and cur is not None: tot = cur if tot is None else tot + cur; cur = None
        A = k * A if s != '-' else -k * A
        cur = A if cur is None else cur * A
    return cur if tot is None else tot + cur
if __name__ == '__main__':
    good = bad = rows = skipped = 0; last = ''
    for n, l in enumerate(open(sys.argv[1], encoding='utf-8'), 1):
        l = l.strip()
        if l.startswith('? '): last = l[:70]
        if l.startswith('% '):
            try: r = check(l[2:])
            except Exception as e: r = repr(e)[:150]
            if r is True or r == True: good += 1
            else: bad += 1; print(f'{n}: {"FALSE" if r == False else r}: {l}\n      {last}')
        if l.startswith('$ '):
            prev = None
            for part in re.split(r' = | , ', l[2:]):
                try: v = side(part)
                except Exception: prev = None; skipped += 1; continue
                if prev is not None and ' , ' not in l:
                    rows += 1
                    try: ok = same(prev, v)
                    except Exception as e: ok = False
                    if not ok: bad += 1; print(f'{n}: matrix line wrong: {l}\n      {last}')
                prev = v
    print(f'{sys.argv[1]}: {good} checks and {rows} matrix equalities right, {bad} wrong')
