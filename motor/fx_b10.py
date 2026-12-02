def windfx(t0, d, g=.06):
    x = tt(d); n = onepole(rng.standard_normal(len(x)), .05) * 4 * (.6 + .4 * np.sin(2 * np.pi * .4 * x)); add(fx, t0, n * np.minimum(1, x / 1) * np.clip((d - x) / 1, 0, 1), g)
def splash(t0, g=.05):
    x = tt(.4); n = rng.standard_normal(len(x)); n = n - onepole(n, .2); add(fx, t0, n * np.exp(-x * 12), g)
def honk(t0, f=420, g=.04):
    x = tt(.25); y = np.sign(np.sin(2 * np.pi * f * x * (1 - .2 * x))) * np.exp(-x * 9); add(fx, t0, onepole(y, .2), g)
s = sc[0]['t0']; windfx(s + 8.2, 6.5, .07); chime(s + 4.2, 76, .06)
for k in range(5): honk(s + 19.6 + k * .4, 380 + k * 30, .025)
whoosh(s + 19.4, .05) if False else None
s = sc[1]['t0']
for k in range(3): popfx(s + 1.5 + k * .4, 600 + k * 100, .06); honk(s + 2.2 + k * .4, 400 + k * 40, .03)
s = sc[2]['t0']
for k in range(6): popfx(s + 1.2 + k * .17, 1400, .025)
popfx(s + 2.4, 500, .1); chime(s + 2.7, 84, .08); chime(s + 8.5, 79, .1)
s = sc[3]['t0']; splash(s + 2.6, .07); chime(s + 5.6, 81, .09)
for k in range(8): popfx(s + 8.3 + k * .5, 1600 + (k % 3) * 200, .015)
for k in range(8): popfx(s + 12.1 + k * .4, 1200 + (k % 3) * 200, .015)
s = sc[4]['t0']; chime(s + .3, 79, .1); popfx(s + 4.4, 700, .08); popfx(s + 5.0, 650, .08); chime(s + 8.1, 76, .07); chime(s + 15.0, 84, .1); chime(s + 15.3, 88, .08)
s = sc[5]['t0']; chime(s + .3, 72, .1); chime(s + 2.0, 67, .06); popfx(s + 6.4, 500, .08); splash(s + 7.3, .05); chime(s + 11.8, 76, .08)
s = sc[6]['t0']; chime(s + 3.2, 84, .08)
for k in range(6): honk(s + 7.5 + k * .35, 420 + (k % 2) * 60, .03)
chime(s + 8.5, 88, .1)
s = sc[7]['t0']; chime(s + 3.5, 79, .08); chime(s + 8.0, 72, .06)
s = sc[8]['t0']
for k in range(4): popfx(s + .4 + k * .2, 700 + k * 80, .06)
chime(s + 1.6, 79, .12)
s = sc[9]['t0']; windfx(s, 5.5, .03)
