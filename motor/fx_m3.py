def ding(t0, g=.1, m=88):
    x = tt(1.0); add(fx, t0, (np.sin(2 * np.pi * hz(m) * x) + .5 * np.sin(2 * np.pi * hz(m + 12) * x)) * np.exp(-x * 5), g)
def buzzer(t0, g=.12):
    x = tt(.5); add(fx, t0, np.sign(np.sin(2 * np.pi * 110 * x)) * (np.sign(np.sin(2 * np.pi * 7 * x)) * .3 + .7) * np.clip((.5 - x) / .05, 0, 1), g)
def drum(t0, d=1.5, g=.06):
    for k in range(int(d * 14)): popfx(t0 + k / 14, 150 + rng.random() * 40, g * (.5 + k / (d * 14)))
def fanfare(t0, g=.08):
    for k, m in enumerate((72, 76, 79, 84)): ding(t0 + k * .12, g, m)
def bleat(t0, g=.08):
    x = tt(.6); f = 520 + 60 * np.sin(2 * np.pi * 9 * x); add(fx, t0, np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * (.6 + .4 * np.sin(2 * np.pi * 9 * x)) * np.exp(-x * 3) * .6, g)
def crowd(t0, d, g=.06):
    x = tt(d); n = onepole(rng.standard_normal(len(x)), .15) * 3; add(fx, t0, n * np.minimum(1, x / .4) * np.clip((d - x) / .6, 0, 1), g)
s = sc[0]['t0']; chime(s + .4, 76, .06)
for k in range(40): popfx(s + 6.5 + k * .18, 900 + (k % 5) * 60, .03)
whoosh(s + 14.0, .8, .12); bleat(s + 15.4, .12)
s = sc[1]['t0']; fanfare(s + 2.5, .06); popfx(s + 7.4, 560, .1); whoosh(s + 9.9, 1.4, .14)
s = sc[2]['t0']; crowd(s, 2.5, .05); drum(s + 1.8, 1.6, .05); fanfare(s + 3.6, .06); bleat(s + 5.4, .06); popfx(s + 7.0, 700, .12); drum(s + 10.4, 1.6, .05); whoosh(s + 12.0, 1.0, .1); bleat(s + 13.6, .1); ding(s + 15.4, .08, 84); ding(s + 16.6, .08, 88)
s = sc[3]['t0']; popfx(s + .8, 500, .1); popfx(s + 1.2, 500, .1)
for k in range(12): popfx(s + 4.5 + k * .2, 900, .03)
whoosh(s + 7.2, .8, .1); ding(s + 9.5, .1, 79); ding(s + 9.7, .1, 86); popfx(s + 12.5, 400, .12)
s = sc[4]['t0']
for k in range(3): ding(s + 1.2 + k * .25, .07, 79 + k * 2)
whoosh(s + 4.1, .8, .08); drum(s + 7.7, 1.4, .05); whoosh(s + 9.2, 1.0, .1); bleat(s + 10.0, .08); whoosh(s + 16.2, 1.6, .12); ding(s + 18.6, .12, 84)
s = sc[5]['t0']; popfx(s + 1.6, 520, .1); ding(s + 2.8, .08, 84)
for k in range(98): popfx(s + 4.5 + k * .035, 1300 + (k % 4) * 100, .018)
fanfare(s + 8.4, .07); drum(s + 10.0, 2.4, .05)
s = sc[6]['t0']; fanfare(s + .2, .08); popfx(s + 4.2, 300, .08)
for k in range(30): popfx(s + 9.8 + k * .11, 1800, .02)
crowd(s + 13.4, 5, .06)
s = sc[7]['t0']; popfx(s + 1.8, 500, .1); ding(s + 5.6, .1, 91); fanfare(s + 10.0, .06); whoosh(s + 12.9, .8, .08)
s = sc[8]['t0']; whoosh(s + 1.3, 3.9, .08); ding(s + 5.5, .08, 84)
s = sc[9]['t0']; ding(s + 1.9, .12, 79); ding(s + 2.05, .1, 84)
s = sc[10]['t0']; drum(s, .5, .06); fanfare(s + .5, .1); crowd(s + .6, 6, .08)
