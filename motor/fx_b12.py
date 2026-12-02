def windfx(t0, d, g=.05):
    x = tt(d); n = onepole(rng.standard_normal(len(x)), .04) * 4 * (.6 + .4 * np.sin(2 * np.pi * .3 * x)); add(fx, t0, n * np.minimum(1, x / 1) * np.clip((d - x) / 1, 0, 1), g)
def motor(t0, d, g=.03):
    x = tt(d); y = np.sin(2 * np.pi * 90 * x + 3 * np.sin(2 * np.pi * 7 * x)) * .5 + onepole(rng.standard_normal(len(x)), .1); add(fx, t0, y * np.minimum(1, x / .5) * np.clip((d - x) / .5, 0, 1), g)
def rainfx(t0, d, g=.05):
    x = tt(d); n = rng.standard_normal(len(x)); n = n - onepole(n, .3); add(fx, t0, n * np.minimum(1, x / 1) * np.clip((d - x) / 1, 0, 1), g)
def drip(t0, g=.04):
    x = tt(.12); add(fx, t0, np.sin(2 * np.pi * (1400 - 4000 * x) * x) * np.exp(-x * 40), g)
s = sc[0]['t0']; windfx(s, 10, .04); motor(s, 10, .02); chime(s + 8.2, 76, .09)
s = sc[1]['t0']; windfx(s, 14, .035); chime(s + 3.3, 72, .08); chime(s + 8.0, 76, .06); popfx(s + 11.3, 600, .07); chime(s + 12.4, 67, .08)
s = sc[2]['t0']; chime(s + .8, 79, .1); chime(s + 4.2, 84, .08)
s = sc[3]['t0']; windfx(s + 1, 8, .04); rainfx(s + 3.4, 7, .04); chime(s + 8.5, 79, .09)
s = sc[4]['t0']; chime(s + 2.5, 76, .08); windfx(s + 13.6, 5, .03); chime(s + 15.4, 84, .1)
s = sc[5]['t0']
for k in range(18): drip(s + 4.8 + k * .38, .03)
chime(s + 9.5, 84, .1)
s = sc[6]['t0']; rainfx(s + 1.4, 7.2, .06)
for k in range(5): popfx(s + 5.8 + k * .2, 900 + k * 100, .04)
for k in range(14): popfx(s + 9.3 + k * .15, 1200 + (k % 4) * 150, .03)
chime(s + 12.4, 84, .12); chime(s + 12.6, 88, .1); chime(s + 12.9, 91, .08)
s = sc[7]['t0']
for k in range(8): chime(s + .5 + k * .5, 91 + (k % 3) * 2, .025)
for k in range(3): popfx(s + 7.0 + k * .3, 500, .06)
s = sc[8]['t0']; chime(s + 1.6, 79, .12)
s = sc[9]['t0']; windfx(s, 5.5, .03)
