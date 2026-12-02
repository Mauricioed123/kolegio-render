"""Build the timeline for a PAES video from the speech segments and the script.
seg_text: list of (segment_index_start, text) — consecutive segments share a paragraph when listed together.
"""
import json, re, sys, subprocess
sys.path.insert(0, '/home/claude/u6')

def speech_segments(f):
    d = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout)
    out = subprocess.run(['ffmpeg', '-i', f, '-af', 'silencedetect=noise=-40dB:d=0.22', '-f', 'null', '-'], capture_output=True, text=True).stderr
    st = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', out)]; en = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', out)]
    segs = []; t = 0.0
    for a, b in zip(st, en + [d]):
        if a - t > 0.25: segs.append([t, a])
        t = b
    if d - t > 0.25: segs.append([t, d])
    return segs, d

def chunks(p, mx=60):
    sent = [x for x in re.split(r'(?<=[.?!:;])\s+', p.strip()) if x]
    out = []
    def split(c):
        if len(c) <= mx: return [c]
        mid = len(c) // 2
        commas = [m.end() for m in re.finditer(r',\s', c)]
        cut = min(commas, key=lambda x: abs(x - mid)) if commas else None
        if cut is None or abs(cut - mid) > len(c) * .3:
            cj = [m.start() + 1 for m in re.finditer(r' (?=(y|o|e|en|que|pero|sino|como|para|porque|mientras|cuando|donde) )', c)]
            cj = [x for x in cj if abs(x - mid) <= len(c) * .3]
            if cj: cut = min(cj, key=lambda x: abs(x - mid))
            else:
                sp = [m.start() for m in re.finditer(' ', c)]; cut = min(sp, key=lambda x: abs(x - mid)) + 1
        return split(c[:cut].strip()) + split(c[cut:].strip())
    for x in sent: out += split(x)
    res = []
    for c in out:
        if res and (len(c) < 14 or len(res[-1]) < 14) and len(res[-1]) + len(c) < mx + 10: res[-1] += ' ' + c
        else: res.append(c)
    return res

def build(code, audio, paras, OFF=2.4, HOLD=2.2, OUTRO=5.0):
    """paras: list of lists; each paragraph is a list of (segment_text) matching consecutive speech segments in order."""
    segs, dur = speech_segments(audio)
    flat = [t for p in paras for t in p]
    assert len(flat) == len(segs), f'{len(flat)} texts vs {len(segs)} segments: ' + str([[round(a, 2), round(b, 2)] for a, b in segs])
    subs = []; para_times = []; k = 0
    for pi, p in enumerate(paras):
        p0 = segs[k][0]
        for txt in p:
            a, b = segs[k]; ch = chunks(txt); tot = sum(len(c) + 3 for c in ch); t = a
            for c in ch:
                d = (len(c) + 3) / tot * (b - a); subs.append({'p': pi, 's': round(t + OFF, 3), 'e': round(t + d + OFF, 3), 'text': c}); t += d
            k += 1
        para_times.append([round(p0 + OFF, 3), round(segs[k - 1][1] + OFF, 3)])
    scenes = []
    for i, (a, b) in enumerate(para_times):
        t0 = 2.0 if i == 0 else round(a - 0.25, 3)
        scenes.append({'i': i, 't0': t0})
    for i in range(len(scenes) - 1): scenes[i]['t1'] = scenes[i + 1]['t0']
    outro = round(para_times[-1][1] + HOLD, 3); scenes[-1]['t1'] = outro
    tl = {'code': code, 'scenes': scenes, 'subs': subs, 'para': para_times, 'outro': outro, 'total': round(outro + OUTRO, 3), 'voiceOffset': OFF, 'audio': audio}
    json.dump(tl, open(f'tl_{code}.json', 'w'), ensure_ascii=False, indent=1)
    return tl
