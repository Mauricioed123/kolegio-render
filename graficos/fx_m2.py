def ping(t0, g=.08, m=91):
    x = tt(1.2); add(fx, t0, np.sin(2 * np.pi * hz(m) * x) * np.exp(-x * 4) * (1 + .3 * np.sin(2 * np.pi * 6 * x)), g)
def beep(t0, g=.05, f=980):
    x = tt(.12); add(fx, t0, np.sin(2 * np.pi * f * x) * np.minimum(1, x / .005) * np.clip((.12 - x) / .02, 0, 1), g)
def buzz(t0, g=.1):
    x = tt(.35); add(fx, t0, np.sign(np.sin(2 * np.pi * 140 * x)) * np.exp(-x * 6), g)
def drip(t0, g=.1):
    x = tt(.3); f = 900 * np.exp(-x * 9) + 500; add(fx, t0, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x * 14), g)
s = sc[0]['t0']
for k in range(10): beep(s + .5 + k * 2.0, .035)
chime(s + 2.8, 76, .06); popfx(s + 9.0, 620, .12); buzz(s + 11.0, .08); popfx(s + 12.0, 660, .12); buzz(s + 13.1, .08)
for k in range(24): popfx(s + 14.3 + k * .12, 700 + (k % 6) * 60, .035)
buzz(s + 18.5, .12)
s = sc[1]['t0']; whoosh(s + .2, 1.2, .12); popfx(s + 5.6, 300, .12)
for m in (72, 76, 79, 84): chime(s + 8.9 + (m - 72) * .02, m, .09)
s = sc[2]['t0']
for k in range(5): popfx(s + 4.1 + k * .9, 300 + k * 80, .1)
buzz(s + 10.6, .12); whoosh(s + 12.0, 1.4, .12)
for k in range(5): popfx(s + 14.6 + k * .15, 700 + k * 90, .07)
chime(s + 17.4, 79, .1); popfx(s + 20.2, 220, .1); chime(s + 21.6, 84, .12)
s = sc[3]['t0']
for k in range(12): popfx(s + 2.3 + k * .12, 500 + k * 40, .05)
whoosh(s + 9.0, .8, .1)
for r, t0 in enumerate((9.9, 11.8, 14.3)):
    for k in range(8): popfx(s + t0 + k * .06, 600 + r * 120 + k * 30, .04)
chime(s + 16.6, 79, .1); chime(s + 16.75, 84, .08)
s = sc[4]['t0']; whoosh(s + 2.6, 2.0, .08)
for k in range(8): popfx(s + 6.8 + k * .45, 1200, .05)
chime(s + 12.9, 74, .1)
s = sc[5]['t0']; drip(s + 2.1, .14); whoosh(s + 2.8, 1.5, .1); chime(s + 7.3, 84, .1); ping(s + 9.7, .08)
for k in range(9): popfx(s + 10.8 + k * .75, 500 + k * 70, .07)
chime(s + 18.2, 72, .1)
s = sc[6]['t0']; popfx(s + .2, 500, .1); popfx(s + 3.0, 560, .1); buzz(s + 3.6, .08); popfx(s + 5.0, 400, .12); whoosh(s + 7.8, .8, .1)
for k in range(10): popfx(s + 9.0 + k * .3, 900, .03)
s = sc[7]['t0']; popfx(s + 1.8, 600, .1); buzz(s + 2.6, .07); whoosh(s + 5.0, 3.0, .1); chime(s + 7.4, 79, .1)
s = sc[8]['t0']; chime(s + 3.5, 79, .14); chime(s + 3.65, 84, .12)
s = sc[9]['t0']; whoosh(s + .3, 1.6, .1)
