def waves(t0, d, g=.04):
    x = tt(d); n = onepole(rng.standard_normal(len(x)), .03) * 5 * (.5 + .5 * np.sin(2 * np.pi * .15 * x) ** 2); add(fx, t0, n * np.minimum(1, x / 1) * np.clip((d - x) / 1, 0, 1), g)
def rain(t0, d, g=.04):
    x = tt(d); n = rng.standard_normal(len(x)); n = n - onepole(n, .3); add(fx, t0, n * np.minimum(1, x / .8) * np.clip((d - x) / .8, 0, 1), g)
def plip(t0, g=.04):
    x = tt(.12); add(fx, t0, np.sin(2 * np.pi * (900 + 2500 * x) * x) * np.exp(-x * 35), g)
def squish(t0, g=.06):
    x = tt(.25); add(fx, t0, np.sin(2 * np.pi * (220 - 300 * x) * x) * np.exp(-x * 14) + onepole(rng.standard_normal(len(x)), .2) * .3 * np.exp(-x * 20), g)
s = sc[0]['t0']; chime(s + .6, 76, .06)
for k in range(6): chime(s + 3.8 + k * .3, 88 + (k % 3) * 2, .025)
squish(s + 12.1, .07); squish(s + 12.5, .06)
s = sc[1]['t0']; waves(s, 9, .03); squish(s + .4, .07); chime(s + 2.9, 79, .08)
s = sc[2]['t0']; rain(s + .3, 12.8, .035); chime(s + 2.7, 76, .06); squish(s + 6.6, .06); chime(s + 8.8, 81, .07)
s = sc[3]['t0']; waves(s, 14, .02)
for k in range(10): plip(s + .5 + k * .9, .025)
chime(s + 5.0, 84, .08); squish(s + 10.6, .06)
s = sc[4]['t0']; chime(s + 2.4, 79, .06); chime(s + 5.8, 84, .09)
for k in range(12): popfx(s + 6 + k * .6, 1500 + (k % 3) * 200, .02)
s = sc[5]['t0']
for k in range(6): plip(s + 2.9 + k * .25, .05)
squish(s + 6.9, .06); chime(s + 11.4, 84, .09)
s = sc[6]['t0']; waves(s, 10, .025); chime(s + 2.2, 79, .07)
for k in range(8): popfx(s + 7 + k * .4, 800, .02)
s = sc[7]['t0']; chime(s + .2, 72, .1); squish(s + 2.2, .07); popfx(s + 6.9, 500, .07); popfx(s + 10.2, 400, .08); chime(s + 13.8, 67, .06)
for k in range(10): popfx(s + 15 + k * .5, 1300, .02)
chime(s + 20.4, 84, .08); chime(s + 20.7, 88, .08)
s = sc[8]['t0']; chime(s + 1.8, 79, .12)
s = sc[9]['t0']; waves(s, 8, .04)
