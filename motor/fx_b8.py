def waves(t0, d, g=.05):
    x = tt(d); n = onepole(rng.standard_normal(len(x)), .03) * 5 * (.6 + .4 * np.sin(2 * np.pi * x / 4)); add(fx, t0, n * np.minimum(1, x / 1) * np.clip((d - x) / 1, 0, 1), g)
def thud(t0, g=.18):
    x = tt(.4); add(fx, t0, (np.sin(2 * np.pi * 60 * x) + onepole(rng.standard_normal(len(x)), .2)) * np.exp(-x * 12), g)
def crackle(t0, d, g=.04):
    for k in range(int(d * 10)): popfx(t0 + k / 10 + rng.random() * .07, 1800 + rng.random() * 900, g * (.5 + rng.random()))
def creak(t0, g=.06):
    x = tt(.5); f = 140 + 40 * np.sin(2 * np.pi * 3 * x); add(fx, t0, np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * np.exp(-x * 4) * .5, g)
s = sc[0]['t0']; waves(s, sc[1]['t0'] - s, .06); chime(s + 9.1, 76, .08)
for k in range(10): popfx(s + 12.6 + k * .08, 300 + k * 30, .05)
s = sc[1]['t0']; waves(s, 15, .04); popfx(s + 5.6, 500, .08); popfx(s + 7.0, 220, .12); popfx(s + 7.4, 220, .12)
for k in range(26): popfx(s + 10.8 + k * .06, 1200, .02)
s = sc[2]['t0']; crackle(s, 8, .04); chime(s + 6.1, 72, .1); chime(s + 6.3, 79, .08)
s = sc[3]['t0']
for k in range(12): creak(s + 4.2 + k * .35, .05)
popfx(s + 8.5, 200, .14)
s = sc[4]['t0']; thud(s + 4.6, .16); thud(s + 7.0, .1); popfx(s + 10.6, 700, .06); popfx(s + 11.1, 700, .06); popfx(s + 11.6, 700, .06)
s = sc[5]['t0']
for k in range(int(12 * 1.6)): thud(s + 5.0 + k / 1.6, .1)
chime(s + 14.9, 79, .1)
s = sc[6]['t0']; chime(s + .3, 79, .1); popfx(s + 6.6, 500, .08); popfx(s + 8.5, 560, .08)
for k in range(14): popfx(s + 15.7 + k * .16, 2200, .04)
s = sc[7]['t0']; waves(s, 10, .05); chime(s + .3, 79, .1); chime(s + .45, 84, .08)
s = sc[8]['t0']; chime(s + 1.7, 79, .12); chime(s + 1.85, 84, .1)
s = sc[9]['t0']; waves(s, 7, .05)
