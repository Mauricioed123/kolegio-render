def blub(t0, g=.06):
    x = tt(.18); f = 300 + 900 * x / .18; add(fx, t0, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x * 18), g)
def swish(t0, d=1.2, g=.06):
    x = tt(d); n = onepole(rng.standard_normal(len(x)), .08) * 4; add(fx, t0, n * np.sin(np.pi * x / d), g)
def ping(t0, g=.08, m=91):
    x = tt(1.4); add(fx, t0, np.sin(2 * np.pi * hz(m) * x) * np.exp(-x * 3), g)
def squirt(t0, d=.8, g=.08):
    x = tt(d); add(fx, t0, onepole(rng.standard_normal(len(x)), .4) * 2 * np.exp(-x * 2), g)
s0 = sc[0]['t0']; end = sc[-1]['t1'] if 't1' in sc[-1] else s0 + 150
for k in range(60): blub(s0 + k * 2.6 + rng.random(), .025)
s = sc[0]['t0']; ping(s + .7, .05, 76); popfx(s + 4.7, 160, .14); popfx(s + 6.2, 200, .12); ping(s + 10.4, .1, 79); ping(s + 10.55, .08, 86)
s = sc[1]['t0']; ping(s + 2.6, .06, 84); popfx(s + 5.0, 300, .1)
for k in range(10): popfx(s + 10.5 + k * .3, 260, .04)
swish(s + 13.5, 2.5, .08); squirt(s + 16.0, 1.4, .06)
s = sc[2]['t0']; popfx(s + 2.2, 500, .08); ping(s + 8.4, .1, 84)
s = sc[3]['t0']; ping(s + 2.1, .06, 91); swish(s + 4.3, 3.5, .05)
for k in range(5): popfx(s + 8.9 + k * .9, 90, .1)
ping(s + 10.6, .06, 79); swish(s + 13.0, .8, .06); ping(s + 13.2, .08, 88)
s = sc[4]['t0']
for k in range(12): ping(s + 2.5 + k * .15, .02, 84 + (k % 5) * 2)
for k in range(12): ping(s + 7.4 + k * .12, .02, 86 + (k % 4) * 3)
popfx(s + 12.6, 600, .08); ping(s + 21.2, .1, 79); ping(s + 21.35, .08, 84)
s = sc[5]['t0']
for k in range(10): popfx(s + 3.3 + k * .33, 1400, .03)
popfx(s + 7.0, 700, .12); squirt(s + 13.6, 2.6, .08); squirt(s + 18.6, 1.2, .08); popfx(s + 19.6, 2000, .12); popfx(s + 19.65, 150, .12)
s = sc[6]['t0']; ping(s + .3, .1, 79); swish(s + 7.2, 3.6, .04)
for k in range(4): popfx(s + 10.2 + k * .2, 600 + k * 80, .08)
ping(s + 16.8, .1, 84); ping(s + 19.4, .1, 88)
s = sc[7]['t0']; swish(s + 1.5, 2.5, .06); ping(s + 4.7, .08, 91)
s = sc[8]['t0']; ping(s + 5.0, .12, 79); ping(s + 5.15, .1, 84)
s = sc[9]['t0']; swish(s + .2, 6, .06)
