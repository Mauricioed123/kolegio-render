def clack(t0, g=.06, f=900):
    x = tt(.12); add(fx, t0, (np.sin(2 * np.pi * f * x) + onepole(rng.standard_normal(len(x)), .4)) * np.exp(-x * 45), g)
def dice(t0, g=.05):
    for k in range(5): clack(t0 + k * .07 + rng.random() * .03, g * (1 - k * .15), 700 + k * 120)
def creak(t0, g=.03):
    x = tt(.6); add(fx, t0, np.sin(2 * np.pi * (180 + 60 * np.sin(2 * np.pi * 7 * x)) * x) * np.sin(np.pi * x / .6), g)
s = sc[0]['t0']
for k in range(16): clack(s + .2 + k * .05, .025, 600 + k * 30)
dice(s + 2.5, .05); chime(s + 2.6, 79, .07)
for k in range(4): creak(s + 11.2 + k * .15, .02)
for k in range(3): clack(s + 12.6 + k * .2, .05)
s = sc[1]['t0']; chime(s + .2, 76, .09); clack(s + .5, .04)
s = sc[2]['t0']; chime(s + .2, 72, .06)
for t0 in (4.6, 8.7, 12.8, 14.4): clack(s + t0, .07, 500); chime(s + t0 + .1, 79, .04)
chime(s + 17.3, 84, .08)
s = sc[3]['t0']; chime(s + 3.1, 79, .08)
for t0 in (6.1, 8.7, 9.9, 10.9): clack(s + t0, .06, 650)
for k in range(4): popfx(s + 12.7 + k * .8, 900 + k * 100, .04)
chime(s + 16.6, 84, .1); chime(s + 16.9, 88, .09)
s = sc[4]['t0']; clack(s + .3, .05); clack(s + .7, .05); chime(s + 6.2, 84, .08)
s = sc[5]['t0']
for k in range(20): clack(s + 2.0 + k * .08, .02, 1000)
clack(s + 6.0, .06); clack(s + 7.0, .06); popfx(s + 6.6, 300, .06); chime(s + 8.0, 88, .09)
s = sc[6]['t0']; chime(s + .2, 72, .1); popfx(s + 5.2, 300, .06); creak(s + 7.1, .04); chime(s + 7.6, 84, .08); popfx(s + 13.8, 280, .06)
s = sc[7]['t0']
for t0 in (1.3, 3.8, 5.8, 9.0): popfx(s + t0, 1000, .05); chime(s + t0 + .05, 84, .035)
s = sc[8]['t0']; chime(s + 1.6, 79, .12); clack(s + 5.2, .05); clack(s + 7.5, .05)
s = sc[9]['t0']
for k in range(5): creak(s + .4 + k * .3, .025)
