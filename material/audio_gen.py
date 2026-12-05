import json, sys, numpy as np, soundfile as sf
code = sys.argv[1]
SR = 48000
tl = json.load(open(f'tl_{code}.json', encoding='utf-8')); DUR = tl['total']; N = int(SR * DUR)
B = None
rng = np.random.default_rng(3)
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def onepole(x, a):
    y = np.empty_like(x); s = 0.0
    for i in range(len(x)): s += a * (x[i] - s); y[i] = s
    return y
def add(buf, t0, sig, g=1.0):
    i0 = int(t0 * SR)
    if i0 < 0: sig = sig[-i0:]; i0 = 0
    if i0 >= len(buf): return
    n = min(len(sig), len(buf) - i0); buf[i0:i0 + n] += sig[:n] * g
def tt(d): return np.arange(int(d * SR)) / SR

# ---------------- music (style per video) ----------------
STY = {
 'b1': dict(bpm=76, prog=[[48,52,55,59],[52,55,59,62],[53,57,60,64],[55,59,62,64]], pad=.03, bass=.12, kick=0, snare=0, hat=.02, arp='bell', arpg=.06, pat=[0,2,3,1,2,3,1,2]),
 'b2': dict(bpm=96, prog=[[50,53,57],[46,50,53],[53,57,60],[48,52,55]], pad=.018, bass=.24, kick=.0, tom=.32, snare=.0, hat=.03, arp='marimba', arpg=.09, pat=[0,1,2,1,0,2,1,2]),
 'b3': dict(bpm=112, prog=[[55,59,62],[50,54,57],[52,55,59],[48,52,55]], pad=.016, bass=.2, kick=.24, snare=.07, hat=.035, arp='pluck', arpg=.08, pat=[0,1,2,1,2,1,0,2]),
 'b4': dict(bpm=104, prog=[[51,55,58],[48,51,55],[56,60,63],[58,62,65]], pad=.014, bass=.26, bounce=True, kick=.24, snare=.06, hat=.03, arp='blip', arpg=.06, pat=[0,2,1,2,0,2,1,2]),
 'b5': dict(bpm=70, prog=[[57,60,64],[53,57,60],[48,52,55],[55,59,62]], pad=.034, bass=.1, kick=0, snare=0, hat=0, arp='celesta', arpg=.06, pat=[0,1,2,1,2,1,0,1]),
 'm1': dict(bpm=96, prog=[[57,60,64],[53,57,60],[48,52,55],[55,59,62]], pad=.02, bass=.22, bounce=True, kick=.22, snare=.06, hat=.035, arp='pluck', arpg=.07, pat=[0,2,1,2,0,1,2,1]),
 'm2': dict(bpm=92, prog=[[50,54,57],[47,50,54],[55,59,62],[52,57,61]], pad=.018, bass=.2, kick=.2, snare=.05, hat=.03, arp='marimba', arpg=.08, pat=[0,1,2,1,0,2,1,2]),
 'm3': dict(bpm=116, prog=[[60,64,67],[65,69,72],[67,71,74],[60,64,67]], pad=.014, bass=.24, bounce=True, kick=.26, snare=.08, hat=.04, arp='blip', arpg=.06, pat=[0,2,1,2,0,1,2,1]),
 'm4': dict(bpm=74, prog=[[53,57,60,64],[50,53,57,60],[46,50,53,57],[48,52,55,58]], pad=.03, bass=.1, kick=0, snare=0, hat=.015, arp='celesta', arpg=.06, pat=[0,1,2,3,2,1,0,1]),
 'm5': dict(bpm=100, prog=[[52,55,59],[48,52,55],[50,53,57],[47,50,54]], pad=.018, bass=.24, kick=.26, snare=.06, hat=.04, arp='sine', arpg=.06, pat=[0,2,1,2,0,2,1,0]),
 'm6': dict(bpm=68, prog=[[50,53,57,60],[46,50,53,57],[43,46,50,53],[45,49,52,55]], pad=.036, bass=.1, kick=0, snare=0, hat=0, arp='bell', arpg=.06, pat=[0,2,1,3,2,1,3,2]),
 'b7': dict(bpm=104, prog=[[55,59,62],[52,55,59],[48,52,55],[50,54,57]], pad=.016, bass=.22, bounce=True, kick=.22, snare=.06, hat=.03, arp='marimba', arpg=.08, pat=[0,2,1,2,0,1,2,1]),
 'b8': dict(bpm=84, prog=[[50,53,57],[48,52,55],[46,50,53],[45,49,52]], pad=.024, bass=.18, kick=0, tom=.3, snare=0, hat=.02, arp='marimba', arpg=.07, pat=[0,1,2,1,0,2,1,0]),
 'b9': dict(bpm=96, prog=[[60,64,67],[57,60,64],[62,65,69],[55,59,62]], pad=.014, bass=.18, kick=.18, snare=.05, hat=.03, arp='celesta', arpg=.06, pat=[0,1,2,1,2,1,0,1]),
 'b10': dict(bpm=78, prog=[[53,57,60,64],[50,53,57,60],[48,52,55,59],[46,50,53,57]], pad=.03, bass=.12, kick=0, snare=0, hat=.015, arp='bell', arpg=.06, pat=[0,2,1,3,2,1,3,2]),
 'b11': dict(bpm=110, prog=[[57,60,64],[53,57,60],[55,59,62],[52,55,59]], pad=.014, bass=.22, kick=.24, snare=.07, hat=.04, arp='pluck', arpg=.07, pat=[0,1,2,1,0,2,1,2]),
 'b12': dict(bpm=88, prog=[[52,55,59],[50,53,57],[48,52,55],[47,50,54]], pad=.026, bass=.16, kick=.16, snare=0, hat=.02, arp='sine', arpg=.06, pat=[0,2,1,2,0,2,1,0]),
 'b6': dict(bpm=100, prog=[[48,52,55],[55,59,62],[57,60,64],[53,57,60]], pad=.014, bass=.22, kick=.26, snare=.08, hat=.04, arp='square', arpg=.045, pat=[0,1,2,1,0,2,1,2]),
 'b13': dict(bpm=92, prog=[[45,48,52],[41,45,48],[43,47,50],[40,43,47]], pad=.02, bass=.24, kick=.0, tom=.34, snare=0, hat=.025, arp='pluck', arpg=.07, pat=[0,1,2,1,0,2,1,0]),
 'b14': dict(bpm=80, prog=[[50,53,57],[52,55,58],[50,53,57],[48,52,55]], pad=.028, bass=.14, kick=0, tom=.22, snare=0, hat=.018, arp='pluck', arpg=.07, pat=[0,2,1,2,0,1,2,1]),
 'b15': dict(bpm=86, prog=[[55,59,62,66],[52,55,59,62],[48,52,55,59],[50,54,57,60]], pad=.028, bass=.14, kick=.12, snare=0, hat=.02, arp='bell', arpg=.06, pat=[0,2,1,3,2,1,3,2]),
 'm7': dict(bpm=66, prog=[[45,48,52,55],[41,45,48,52],[43,46,50,53],[40,44,47,50]], pad=.036, bass=.1, kick=0, snare=0, hat=0, arp='celesta', arpg=.05, pat=[0,2,1,3,2,1,3,2]),
 'm8': dict(bpm=118, prog=[[60,64,67],[57,60,64],[62,65,69],[55,59,62]], pad=.012, bass=.24, bounce=True, kick=.26, snare=.08, hat=.045, arp='blip', arpg=.06, pat=[0,1,2,1,0,2,1,2]),
 'm9': dict(bpm=72, prog=[[50,53,57,60],[48,52,55,59],[46,50,53,57],[45,48,52,55]], pad=.032, bass=.12, kick=.1, snare=0, hat=.02, arp='sine', arpg=.06, pat=[0,2,1,3,2,1,3,2]),
 'p7': dict(bpm=90, prog=[[53,57,60],[50,53,57],[55,58,62],[48,52,55]], pad=.02, bass=.18, kick=.16, snare=.04, hat=.03, arp='marimba', arpg=.07, pat=[0,1,2,1,0,2,1,2]),
 'p8': dict(bpm=106, prog=[[55,59,62],[57,60,64],[53,57,60],[55,59,62]], pad=.014, bass=.22, bounce=True, kick=.24, snare=.07, hat=.04, arp='square', arpg=.045, pat=[0,2,1,2,0,1,2,1]),
 'm10': dict(bpm=76, prog=[[45,48,52,55],[41,45,48,52],[43,47,50,53],[40,43,47,50]], pad=.03, bass=.16, kick=0, tom=.30, snare=0, hat=.012, arp='pluck', arpg=.065, pat=[0,2,1,3,2,1,0,2]),
 'l01': dict(bpm=108, prog=[[60,64,67],[57,60,64],[62,65,69],[55,59,62,65]], pad=.012, bass=.22, bounce=True, kick=.14, snare=0, hat=.03, arp='pluck', arpg=.07, pat=[0,2,1,2,0,1,2,1]),
 'p9': dict(bpm=82, prog=[[50,54,57],[55,59,62],[52,55,59],[57,61,64]], pad=.024, bass=.14, kick=0, snare=0, hat=.015, arp='celesta', arpg=.06, pat=[0,1,2,1,2,1,0,1]),
}
st = STY.get(code, dict(bpm=88, prog=[[53,57,60,64],[45,48,52,55],[50,53,57,60],[46,50,53,57]], pad=.026, bass=.22, kick=.28, snare=.06, hat=.035, arp='sine', arpg=.06, pat=[0,2,1,3,2,1,3,2]))
BPM = st['bpm']; beat = 60 / BPM; bar = 4 * beat; prog = st['prog']
mus = np.zeros(N)
T0 = max(0.9, tl['scenes'][0]['t0']); TE = tl['outro']
def chord(t): return prog[int((t - T0) // (2 * bar)) % len(prog)]
t = T0 - 0.5
while t < TE:
    d = 2 * bar + 1.4; x = tt(d); env = np.minimum(1, x / 1.4) * np.clip((d - x) / 1.4, 0, 1)
    sig = sum(sum(np.sin(2 * np.pi * hz(m + 12) * (2 ** (dt / 12)) * h * x) / h ** 1.5 for h in (1, 2, 3)) for m in chord(max(t, T0)) for dt in (-.06, .06))
    add(mus, t, sig * env, st['pad']); t += 2 * bar
def kick(tb, g):
    kx = tt(.25); f = 110 * np.exp(-kx * 30) + 45; add(mus, tb, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-kx * 14), g)
def tom(tb, g, f0=90):
    kx = tt(.4); f = f0 * (1 + .6 * np.exp(-kx * 20)); add(mus, tb, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-kx * 7), g)
def snare(tb, g):
    sn = rng.standard_normal(int(.14 * SR)); sn = sn - onepole(sn, .15); add(mus, tb, sn * np.exp(-tt(.14) * 28), g)
def hat(tb, g):
    h = rng.standard_normal(int(.05 * SR)); h = h - onepole(h, .25); add(mus, tb, h * np.exp(-tt(.05) * 70), g)
t = T0 + bar
while t < TE - .5:
    r = chord(t)[0] - 12
    for k in range(4):
        tb = t + k * beat
        if tb >= TE: break
        x = tt(beat * 1.5)
        if st['bass']:
            if st.get('bounce'):
                for hh, mm in ((0, r), (.5, r + 12)): add(mus, tb + hh * beat, np.sin(2 * np.pi * hz(mm) * tt(beat * .5)) * np.exp(-tt(beat * .5) * 6) * np.minimum(1, tt(beat * .5) / .01), st['bass'])
            elif k in (0, 2): add(mus, tb, np.sin(2 * np.pi * hz(r) * x) * np.exp(-x * 3) * np.minimum(1, x / .01), st['bass'])
        if st.get('kick') and k % 2 == 0: kick(tb, st['kick'])
        if st.get('tom') and k in (0, 2): tom(tb, st['tom'], 80 if k == 0 else 100)
        if st.get('tom') and k == 3: tom(tb + beat / 2, st['tom'] * .6, 120)
        if st.get('snare') and k % 2 == 1: snare(tb, st['snare'])
        if st.get('hat'): hat(tb + beat / 2, st['hat'])
    t += bar
def voice(kind, f, d):
    x = tt(d)
    if kind == 'bell': return (np.sin(2*np.pi*f*x) + .5*np.sin(2*np.pi*f*2.76*x)*np.exp(-x*5)) * np.exp(-x*2.2)
    if kind == 'marimba': return (np.sin(2*np.pi*f*x) + .4*np.sin(2*np.pi*f*4*x)*np.exp(-x*20)) * np.exp(-x*7)
    if kind == 'pluck': tri = 2/np.pi*np.arcsin(np.sin(2*np.pi*f*x)); return tri * np.exp(-x*9)
    if kind == 'blip': ff = f * (1 + .5*np.exp(-x*30)); return np.sin(2*np.pi*np.cumsum(ff)/SR) * np.exp(-x*12)
    if kind == 'celesta': return (np.sin(2*np.pi*f*x) + .35*np.sin(2*np.pi*f*2*x) + .2*np.sin(2*np.pi*f*3.9*x)*np.exp(-x*6)) * np.exp(-x*2.8)
    if kind == 'square': sq = np.tanh(3*np.sin(2*np.pi*f*x)); return onepole(sq, .25) * np.exp(-x*10)
    return (np.sin(2*np.pi*f*x) + .3*np.sin(4*np.pi*f*x)*np.exp(-x*8)) * np.exp(-x*4)
pat = st['pat']
t = T0 + 2 * bar; j = 0
while t < TE - 1:
    m = chord(t)[pat[j % 8] % len(chord(t))] + 24
    if j % 8 not in (3, 7) or st['arp'] in ('marimba', 'pluck', 'square'):
        v = voice(st['arp'], hz(m), 1.4); v = v * np.minimum(1, tt(1.4) / .004); add(mus, t, v, st['arpg'])
    t += beat / 2; j += 1
mus = onepole(mus, .45)
# intro and outro jingles (C major)
for base, t0, g in ((0.08, 0.08, .16), (TE + .1, TE + .1, .16)):
    for k, m in enumerate([72, 76, 79, 84]):
        x = tt(1.6); s = np.sin(2 * np.pi * hz(m) * x) + .35 * np.sin(4 * np.pi * hz(m) * x)
        add(mus, t0 + k * .11, s * np.exp(-x * 2.6), g)
x = tt(5.6); fin = sum(np.sin(2 * np.pi * hz(m) * x) for m in [48, 60, 64, 67, 72]) * np.minimum(1, x / .4) * np.exp(-x * .5)
add(mus, TE + .5, fin, 0.05)
fade = np.ones(N); i0 = int((T0 - .3) * SR); fade[:i0] = 0; fade[i0:int((T0 + .7) * SR)] = np.linspace(0, 1, int(SR * 1.0))
fade[:int(1.8 * SR)] = 1  # keep intro jingle
mus *= np.clip(fade, 0, 1)
tail = int((DUR - 1.0) * SR); mus[tail:] *= np.linspace(1, 0, N - tail)

# ---------------- sound effects ----------------
fx = np.zeros(N)
def whoosh(t0, d=.55, g=.35):
    x = tt(d); n = rng.standard_normal(len(x)); r = x / d
    y = np.empty_like(n); s = 0.0
    for i in range(len(n)): a = .02 + .25 * np.sin(np.pi * r[i]) ** 2; s += a * (n[i] - s); y[i] = s
    add(fx, t0 - d * .6, y * np.sin(np.pi * r) ** 2, g)
def popfx(t0, f=660, g=.35):
    x = tt(.18); fr = f * (1 + 1.2 * np.exp(-x * 40))
    add(fx, t0, np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-x * 26), g)
def chime(t0, m=84, g=.18, d=1.4):
    x = tt(d); add(fx, t0, (np.sin(2 * np.pi * hz(m) * x) + .4 * np.sin(2 * np.pi * hz(m) * 2.76 * x) * np.exp(-x * 6)) * np.exp(-x * 3), g)
whoosh(0.15, .5, .25)
sc = tl['scenes']
for s_ in sc[1:]: whoosh(s_['t0'], .6, .26)
whoosh(tl['outro'], .6, .28)
chime(2.3, 79, .12); popfx(2.3, 520, .14)
exec(open(f'fx_{code}.py', encoding='utf-8').read())
mix = lambda a: np.stack([a, a], 1)
sf.write(f'music_{code}.wav', (mix(mus) / np.max(np.abs(mus)) * .85).astype(np.float32), SR)
sf.write(f'sfx_{code}.wav', (mix(fx) / max(1e-9, np.max(np.abs(fx))) * .8).astype(np.float32), SR)

# ---------------- voice ----------------
v1, sr1 = sf.read(tl['audio'], always_2d=True)
vo = np.zeros((int(sr1 * DUR), v1.shape[1])); i0 = int(tl['voiceOffset'] * sr1); n = min(len(v1), len(vo) - i0); vo[i0:i0 + n] = v1[:n]
sf.write(f'voice_{code}.wav', vo.astype(np.float32), sr1)
print('ok', code, DUR)
