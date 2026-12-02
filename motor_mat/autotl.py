"""Automatic timeline: align the approved script to the audio's speech segments (via ASR text) and group by scene.
usage from a tl_<code>.py:  from autotl import auto; auto('b7', 'b7.wav', script_text, scene_starts, min_seg=.3)
scene_starts: list of short phrases (exact script words) where each scene begins (the first scene starts at word 0)."""
import re, difflib, unicodedata, tl_build

def norm(w):
    w = unicodedata.normalize('NFD', w.lower()); w = ''.join(c for c in w if unicodedata.category(c) != 'Mn')
    return re.sub(r'[^a-z0-9ñ]', '', w)

def auto(code, audio, script, scene_starts, min_seg=.3, asr_file=None):
    _ss = tl_build.speech_segments
    def filt(f):
        s, d = _ss(f); return [x for x in s if x[1] - x[0] >= min_seg], d
    tl_build.speech_segments = filt
    segs, dur = filt(audio)
    asr = open(asr_file or f'asr_{code}.txt', encoding='utf-8').read().splitlines()
    rows = []
    for ln in asr:
        m = re.match(r'\s*([\d.]+)-\s*([\d.]+)\s?(.*)', ln)
        if m: rows.append((float(m.group(1)), float(m.group(2)), m.group(3)))
    # keep asr rows matching kept segments
    rows = [r for r in rows if any(abs(r[0] - a) < .05 for a, b in segs)]
    assert len(rows) == len(segs), (len(rows), len(segs))
    sw = script.split(); sn = [norm(w) for w in sw]
    aw, owner = [], []
    for k, r in enumerate(rows):
        for w in r[2].split():
            n = norm(w)
            if n: aw.append(n); owner.append(k)
    sm = difflib.SequenceMatcher(None, sn, aw, autojunk=False)
    # map each script word to an asr word index (interpolate gaps)
    s2a = [None] * len(sn)
    for a, b, size in sm.get_matching_blocks():
        for i in range(size): s2a[a + i] = b + i
    # segment start in script = first script word whose mapped asr word belongs to segment k
    starts = [0] * len(rows)
    last = 0
    for k in range(1, len(rows)):
        cand = [i for i, j in enumerate(s2a) if j is not None and owner[j] >= k]
        st = cand[0] if cand else last + 1
        # move back over unmatched words that precede (they belong to this segment if previous segment ended earlier)
        st = max(st, last + 1)
        j = st
        while j - 1 > last and s2a[j - 1] is None: j -= 1
        if j < st:
            for jj in range(j, st + 1):
                if jj == st or re.search(r'[.,;:?!…]$', sw[jj - 1]): st = jj; break
        starts[k] = st; last = st
    starts.append(len(sw))
    texts = [' '.join(sw[starts[k]:starts[k + 1]]) for k in range(len(rows))]
    # scene of each segment
    scn_idx = [0]
    for ph in scene_starts:
        pw = [norm(w) for w in ph.split()]
        for i in range(len(sn) - len(pw) + 1):
            if sn[i:i + len(pw)] == pw and i > scn_idx[-1]: scn_idx.append(i); break
        else: raise ValueError('scene start not found: ' + ph)
    P = [[] for _ in scn_idx]
    for k in range(len(rows)):
        s = max(j for j, b in enumerate(scn_idx) if starts[k] >= b)
        P[s].append(texts[k])
    for i, p in enumerate(P):
        assert p, f'scene {i} empty'
    tl = tl_build.build(code, audio, P)
    print(tl['total'], [round(s['t1'] - s['t0'], 1) for s in tl['scenes']])
    for i, s in enumerate(tl['scenes']):
        print(i, ' | '.join(f"{x['s']-s['t0']:.1f} {x['text'][:18]}" for x in tl['subs'] if x['p'] == i))
    return tl

def script_of(fname, code_label):
    s = open(fname, encoding='utf-8').read()
    parts = re.split(r'-{20,}\n(\w\d\d) · .*\nArchivo: .*\n-{20,}\n', s)
    for i in range(1, len(parts), 2):
        if parts[i] == code_label: return re.split(r'\n={10,}', parts[i + 1])[0].strip()
