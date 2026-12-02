def steps(t0, n, dt=.45, g=.03):
    for k in range(n): popfx(t0 + k * dt, 300 + (k % 2) * 60, g)
def rip(t0, g=.05):
    x = tt(.35); n = rng.standard_normal(len(x)); n = n - onepole(n, .1); add(fx, t0, n * (np.sin(2 * np.pi * 60 * x) > 0) * np.exp(-x * 6), g)
def rumble(t0, d, g=.08):
    x = tt(d); n = onepole(rng.standard_normal(len(x)), .02) * 6; add(fx, t0, n * np.minimum(1, x / .8) * np.clip((d - x) / .5, 0, 1), g)
def boom(t0, g=.25):
    x = tt(1.2); y = np.sin(2 * np.pi * (55 - 25 * x) * x) * np.exp(-x * 3.5) + onepole(rng.standard_normal(len(x)), .05) * 3 * np.exp(-x * 5); add(fx, t0, y, g)
def splash(t0, g=.06):
    x = tt(.4); n = rng.standard_normal(len(x)); n = n - onepole(n, .2); add(fx, t0, n * np.exp(-x * 10), g)
s = sc[0]['t0']; chime(s + .4, 76, .08); steps(s + 3.2, 17, .45, .025)
for k in range(9): popfx(s + 5 + k * .5, 900 + k * 40, .03)
s = sc[1]['t0']
for k in range(4): rip(s + .5 + k * .35, .04)
chime(s + 3.0, 79, .1)
s = sc[2]['t0']; popfx(s + .3, 500, .08); chime(s + 2.6, 84, .08); chime(s + 4.9, 88, .08); rip(s + 9.2, .06)
s = sc[3]['t0']; popfx(s + 3.8, 600, .07); popfx(s + 5.1, 650, .07); rip(s + 7.4, .09); chime(s + 8.3, 84, .12); chime(s + 8.5, 88, .1)
for t0 in (10.0, 11.8, 13.0): popfx(s + t0, 700, .07)
s = sc[4]['t0']; chime(s + 1.0, 79, .1); whoosh(s + 1.5, .05) if 'whoosh' in dir() else None; popfx(s + 2.5, 700, .07)
s = sc[5]['t0']; rumble(s + 1.5, 6.0, .07); boom(s + 7.2, .28); chime(s + 11.1, 76, .06)
for k in range(6): popfx(s + 16.2 + k * .08, 1500, .02)
splash(s + 17.4, .08); chime(s + 19.5, 84, .08); chime(s + 21.8, 79, .1); rumble(s + 24.7, 4.5, .03); chime(s + 25, 88, .1)
s = sc[6]['t0']
for k in range(12): popfx(s + .6 + k * .15, 600 + k * 30, .03)
for k in range(12): popfx(s + 5.4 + k * .12, 1100 if k % 3 == 0 else 350, .04)
chime(s + 9.6, 79, .08); chime(s + 12.9, 84, .08); chime(s + 13.4, 88, .08)
s = sc[7]['t0']; chime(s + 1.0, 79, .12)
s = sc[8]['t0']; chime(s + .5, 84, .08)
