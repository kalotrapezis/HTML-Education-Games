"""Βάζει τις προτάσεις θεωρίας (tools/book-theory-*.md) μέσα στο pliroforiki.html.
Κάθε «## <τάξη> · Κεφ. N · Μάθημα M: <τίτλος>» με ένα μπλοκ ```js:
  - αν το μπλοκ είναι ολόκληρη σελίδα { type: 'theory', … } και το μάθημα ΔΕΝ έχει θεωρία → μπαίνει μετά το «Διαβάζουμε μαζί»
  - αλλιώς οι ενότητες [ … ] μπαίνουν στο τέλος της (τελευταίας, όχι εξάσκησης) θεωρίας του μαθήματος
    python3 tools/book-add-theory.py tools/book-theory-AB.md [--dry]
"""
import re, sys
P = 'pliroforiki.html'
GRADE = {'Α΄': 'A', 'Β΄': 'B', 'Γ΄': 'C', 'Δ΄': 'D', 'Ε΄': 'E', 'ΣΤ΄': 'F'}

def match(s, i):
    """θέση του αντίστοιχου κλεισίματος για το [ ή { στη θέση i (προσέχει τα strings)"""
    st, q, k = [], None, i
    while k < len(s):
        ch = s[k]
        if q:
            if ch == '\\': k += 2; continue
            if ch == q: q = None
        elif ch in '\'"`': q = ch
        elif ch in '[{(': st.append(ch)
        elif ch in ']})':
            st.pop()
            if not st: return k
        k += 1
    raise ValueError('δεν κλείνει')

def items(s, a, b):
    """τα στοιχεία πρώτου επιπέδου ({…} ή […]) ανάμεσα στο a και στο b"""
    out, k = [], a
    while k < b:
        if s[k] in '{[':
            e = match(s, k); out.append((k, e)); k = e + 1
        elif s[k] in '\'"`':
            k = match_str(s, k) + 1
        else: k += 1
    return out

def match_str(s, i):
    q, k = s[i], i + 1
    while s[k] != q: k += 2 if s[k] == '\\' else 1
    return k

def lesson_acts(s, grade, chap, title):
    g0 = s.index(f'const BOOK_{GRADE[grade]} = [')
    g1 = match(s, s.index('[', g0))
    c0 = s.index(f"tab: 'Κεφ. {chap}'", g0, g1)
    nxt = s.find("tab: 'Κεφ.", c0 + 5, g1); c1 = nxt if nxt > 0 else g1
    t = [m.start() for m in re.finditer(r"title: (['\"])" + re.escape(title) + r"\1", s[c0:c1])]
    assert len(t) == 1, (grade, chap, title, len(t))
    a0 = s.index('acts: [', c0 + t[0]) + 6
    return a0, match(s, a0)

def apply(md, dry=False):
    s = open(P, encoding='utf-8').read()
    text = open(md, encoding='utf-8').read()
    done = []
    for m in re.finditer(r'^## (\S+) τάξη · Κεφ\. (\d+) · Μάθημα \d+: (.+?)\s*$(.*?)(?=^## |\Z)', text, re.M | re.S):
        grade, chap, title, body = m.group(1), m.group(2), m.group(3), m.group(4)
        for code in re.findall(r'```js\n(.*?)```', body, re.S):
            code = '\n'.join(l for l in code.split('\n') if not l.strip().startswith('//')).strip().rstrip(',')
            if not code: continue
            a0, a1 = lesson_acts(s, grade, chap, title)
            acts = [(x, y) for x, y in items(s, a0 + 1, a1) if s[x] == '{']
            types = [re.match(r"\{\s*type:\s*'(\w+)'", s[x:y]).group(1) for x, y in acts]
            theo = [i for i, t in enumerate(types) if t == 'theory' and 'practice' not in s[acts[i][0]:acts[i][0] + 80]]
            if not code.startswith('{') and not theo:  # μόνο ενότητες, αλλά το μάθημα δεν έχει θεωρία: νέα σελίδα με αυτές
                code = "{ type: 'theory', ref: 'επέκταση', text: 'Περισσότερα:', sections: [\n  " + code.replace('\n', '\n  ') + ",\n] }"
            if code.startswith('{') and not theo:
                at = acts[types.index('info')][1] + 1 if 'info' in types else a0 + 1
                if s[at] == ',': at += 1
                ins = '\n          ' + code.replace('\n', '\n          ') + ','
                s = s[:at] + ins + s[at:]
                done.append(f'νέα σελίδα θεωρίας: {grade} Κεφ.{chap} «{title}»')
            else:
                secs = code
                if code.startswith('{'):  # υπάρχει ήδη θεωρία: παίρνουμε μόνο τις ενότητες
                    i = code.index('sections:'); j = code.index('[', i); secs = code[j + 1:match(code, j)].strip().rstrip(',')
                x, y = acts[theo[-1]]
                k = s.index('sections:', x, y); k = s.index('[', k); e = match(s, k)
                before = s[:e].rstrip()
                sep = '' if before.endswith(',') else ','
                s = before + sep + '\n            ' + secs.replace('\n', '\n            ') + ',\n          ' + s[e:]
                done.append(f'ενότητες στη θεωρία: {grade} Κεφ.{chap} «{title}»')
    if not dry: open(P, 'w', encoding='utf-8').write(s)
    print('\n'.join(done)); print(len(done), 'προσθήκες')

if __name__ == '__main__':
    apply(sys.argv[1], '--dry' in sys.argv)
