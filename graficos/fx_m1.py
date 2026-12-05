import json as _j, os
_W = _j.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'warp_m1.json'), encoding='utf-8'))
def Wp(i, t):
    P = _W[i]['pts']
    if t <= P[0][0]: return P[0][1] + t - P[0][0]
    for k in range(1, len(P)):
        if t <= P[k][0]:
            f = (t - P[k-1][0]) / (P[k][0] - P[k-1][0]); return P[k-1][1] + f * (P[k][1] - P[k-1][1])
    return P[-1][1] + t - P[-1][0]
def sizzle(t0, d=2.0, g=.12):
    x = tt(d); n = rng.standard_normal(len(x)); n = n - onepole(n, .5); env = np.minimum(1, x / .6) * np.clip((d - x) / .6, 0, 1) * (.7 + .3 * np.sin(2 * np.pi * 7 * x))
    add(fx, t0, n * env, g)
def zap(t0, g=.12):
    x = tt(.16); f = 2400 * np.exp(-x * 18) + 300; s = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * (rng.random(len(x)) * .6 + .4)
    add(fx, t0, onepole(s, .35) * np.exp(-x * 22), g)
def crackle(t0, d, g=.06):
    for k in range(int(d * 14)):
        x = tt(.02); add(fx, t0 + k / 14 + rng.random() * .05, rng.standard_normal(len(x)) * np.exp(-x * 200), g * (.5 + rng.random()))
def ping(t0, g=.08, m=91):
    x = tt(1.2); add(fx, t0, np.sin(2 * np.pi * hz(m) * x) * np.exp(-x * 4) * (1 + .3 * np.sin(2 * np.pi * 6 * x)), g)
def hum(t0, d, g=.06, f=110):
    x = tt(d); n = onepole(rng.standard_normal(len(x)), .02) * 5 + .25 * np.sin(2 * np.pi * f * x)
    add(fx, t0, n * np.minimum(1, x / .8) * np.clip((d - x) / .8, 0, 1), g)
def alarm(t0, n=4, g=.08):
    for k in range(n):
        x = tt(.35); add(fx, t0 + k * .5, np.sign(np.sin(2 * np.pi * (880 if k % 2 else 660) * x)) * np.minimum(1, x / .01) * np.clip((.35 - x) / .05, 0, 1), g)
def boom(t0, g=.3):
    x = tt(1.2); n = onepole(rng.standard_normal(len(x)), .05) * 6; add(fx, t0, (n + np.sin(2 * np.pi * 50 * x)) * np.exp(-x * 3.5), g)
s = sc[0]['t0']; hum(s, sc[1]['t0'] - s, .1, 95); chime(s + Wp(0, 3.3), 76, .06)
crackle(s + Wp(0, 8.5), 9, .05); sizzle(s + Wp(0, 8.6), 8, .06); popfx(s + Wp(0, 13.9), 160, .2); sizzle(s + Wp(0, 14.5), 2.5, .08); alarm(s + Wp(0, 17.4), 4, .06)
s = sc[1]['t0']; popfx(s + Wp(1, 1.6), 300, .12); popfx(s + Wp(1, 3.9), 600, .12)
s = sc[2]['t0']; chime(s + Wp(2, .3), 79, .1)
for k in range(10): crackle(s + Wp(2, 3 + k * .4), .3, .04)
popfx(s + Wp(2, 5.6), 260, .16); whoosh(s + Wp(2, 8.4), 1.2, .14); popfx(s + Wp(2, 11.5), 640, .14); sizzle(s + Wp(2, 16.3), 4, .06)
s = sc[3]['t0']; chime(s + Wp(3, 3.2), 79, .1)
for k in range(10): popfx(s + Wp(3, 5.2 + k * .2), 700 + k * 40, .04)
zap(s + Wp(3, 8.4), .1); chime(s + Wp(3, 10.8), 84, .1); ping(s + Wp(3, 13.0), .07); zap(s + Wp(3, 14.9), .08); sizzle(s + Wp(3, 19.6), 5.0, .1); chime(s + Wp(3, 21.4), 76, .12); sizzle(s + Wp(3, 24.9), 3.0, .08); popfx(s + Wp(3, 26.8), 620, .12)
s = sc[4]['t0']; popfx(s + Wp(4, 3.1), 500, .1); whoosh(s + Wp(4, 6.0), .8, .12)
for k, tt0 in enumerate((9.9, 11.2, 13.2)): popfx(s + Wp(4, tt0), 520 + k * 80, .1)
popfx(s + Wp(4, 16.8), 220, .12)
for k in range(6): zap(s + Wp(4, 18.1 + k * .25), .12)
boom(s + Wp(4, 18.1), .25); sizzle(s + Wp(4, 18.3), 4, .08); chime(s + Wp(4, 22.4), 72, .1)
s = sc[5]['t0']; crackle(s + Wp(5, 2.0), 12, .05); sizzle(s + Wp(5, 4.0), 9, .07)
for k in range(10): popfx(s + Wp(5, 8.4 + k * .35), 400 + k * 60, .05)
boom(s + Wp(5, 12.2), .18)
s = sc[6]['t0']; chime(s + Wp(6, .3), 79, .1); popfx(s + Wp(6, 4.5), 200, .14); popfx(s + Wp(6, 9.0), 900, .08); zap(s + Wp(6, 11.2), .08); popfx(s + Wp(6, 13.6), 620, .12)
s = sc[7]['t0']; chime(s + Wp(7, .3), 84, .1); popfx(s + Wp(7, 4.1), 300, .12); popfx(s + Wp(7, 6.3), 560, .12); popfx(s + Wp(7, 7.4), 640, .12); popfx(s + Wp(7, 9.6), 720, .12)
for m in (79, 84, 88): chime(s + Wp(7, 14.5) + (m - 79) * .015, m, .1)
s = sc[8]['t0']; popfx(s + Wp(8, 2.5), 560, .12); popfx(s + Wp(8, 3.6), 180, .16); popfx(s + Wp(8, 4.7), 620, .12); popfx(s + Wp(8, 5.8), 180, .16); popfx(s + Wp(8, 7.2), 680, .12); sizzle(s + Wp(8, 8), 2, .05); chime(s + Wp(8, 11.0), 84, .12)
s = sc[9]['t0']; whoosh(s + Wp(9, 1.9), .6, .1); whoosh(s + Wp(9, 3.1), .6, .1); chime(s + Wp(9, 7.9), 79, .14); chime(s + Wp(9, 8.05), 84, .12)
