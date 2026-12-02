def hum(t0, d, g=.06, f=100):
    x = tt(d); add(fx, t0, (np.sin(2 * np.pi * f * x) + .5 * np.sin(2 * np.pi * 2 * f * x) + .2 * onepole(rng.standard_normal(len(x)), .05) * 4) * np.minimum(1, x / .3) * np.clip((d - x) / .3, 0, 1), g)
def powerdown(t0, g=.18):
    x = tt(1.6); f = 220 * np.exp(-x * 1.6) + 30; add(fx, t0, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x * 1.4), g)
def zap(t0, g=.12):
    x = tt(.2); add(fx, t0, onepole(rng.standard_normal(len(x)), .5) * np.exp(-x * 20) * 3, g)
def clunk(t0, g=.15):
    x = tt(.3); add(fx, t0, (np.sin(2 * np.pi * 80 * x) + onepole(rng.standard_normal(len(x)), .3)) * np.exp(-x * 25), g)
def ping(t0, g=.08, m=91):
    x = tt(1.2); add(fx, t0, np.sin(2 * np.pi * hz(m) * x) * np.exp(-x * 4), g)
s = sc[0]['t0']; hum(s, 9.6, .07); chime(s + 4.2, 76, .06); powerdown(s + 9.6, .2); clunk(s + 9.6, .12); popfx(s + 12.0, 400, .1); ping(s + 15.8, .08, 84); ping(s + 19.5, .06, 72)
s = sc[1]['t0']; hum(s, 11.0, .06, 60); clunk(s + 11.0, .18); zap(s + 11.0, .14); powerdown(s + 11.1, .12)
for k in range(6): popfx(s + 11.2 + k * .5, 1200, .04)
popfx(s + 17.4, 400, .12)
s = sc[2]['t0']; whoosh(s + 1.0, 4.5, .05); popfx(s + 8.2, 220, .12); hum(s + 9.6, 4, .06, 120); ping(s + 9.7, .1, 88)
s = sc[3]['t0']; whoosh(s + 1.8, 2.0, .06); hum(s + 9.2, 10, .05, 100); zap(s + 13.9, .08); popfx(s + 16.7, 500, .08); ping(s + 18.3, .08, 86)
s = sc[4]['t0']; popfx(s + 2.6, 500, .08); popfx(s + 3.4, 560, .08)
for k in range(6): popfx(s + 9.6 + k * .2, 700 + k * 40, .06)
clunk(s + 10.2, .1); ping(s + 12.9, .1, 84)
s = sc[5]['t0']; hum(s, 7.7, .05); zap(s + 7.7, .14); clunk(s + 7.7, .14); powerdown(s + 10.5, .14)
for k in range(12): clunk(s + 14.2 + k * .28, .08)
s = sc[6]['t0']; popfx(s + 6.5, 500, .1); clunk(s + 7.0, .1); hum(s + 9.4, 3, .05, 80)
for k in range(6): ping(s + 12.3 + k, .06, 79 + k * 2)
s = sc[7]['t0']; ping(s + 2.3, .08, 84); whoosh(s + 4.8, 1.4, .08); ping(s + 5.6, .08, 79)
s = sc[8]['t0']; ping(s + 4.6, .12, 79); ping(s + 4.75, .1, 84)
s = sc[9]['t0']; clunk(s + .6, .1); hum(s + .6, 8, .05, 100)
