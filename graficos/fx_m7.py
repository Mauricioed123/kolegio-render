def sea_(t0, d, g=.04):
    x = tt(d); n = onepole(rng.standard_normal(len(x)), .02) * 6 * (.6 + .4 * np.sin(2 * np.pi * .12 * x) ** 2); add(fx, t0, n * np.minimum(1, x / 1.5) * np.clip((d - x) / 1.5, 0, 1), g)
def horn(t0, d=1.6, g=.05):
    x = tt(d); y = (np.sin(2 * np.pi * 110 * x) + .5 * np.sin(2 * np.pi * 165 * x) + .3 * np.sin(2 * np.pi * 220 * x)) * np.minimum(1, x / .2) * np.clip((d - x) / .4, 0, 1); add(fx, t0, onepole(y, .3), g)
def clang(t0, g=.12, f=420):
    x = tt(1.2); y = sum(np.sin(2 * np.pi * f * m * x) * np.exp(-x * (3 + m * 2)) / m for m in (1, 2.76, 5.4)); add(fx, t0, y, g)
def crack_(t0, g=.18):
    x = tt(.4); n = rng.standard_normal(len(x)); n = n - onepole(n, .5); add(fx, t0, n * np.exp(-x * 18), g)
def whoosh_(t0, d=.9, g=.05):
    x = tt(d); n = onepole(rng.standard_normal(len(x)), .1) * 3 * np.sin(np.pi * x / d) ** 2; add(fx, t0, n, g)
s = sc[0]['t0']; sea_(s, 26, .05); horn(s + 5.6, 2.2, .05); chime(s + 14.4, 64, .08); crack_(s + 18.6, .08); sea_(s + 22, 4, .03)
s = sc[1]['t0']; clang(s + 5.4, .05, 900); crack_(s + 10.8, .06); chime(s + 10.8, 67, .07)
s = sc[2]['t0']
for k in range(14): popfx(s + .5 + k * 1, 300, .015)
chime(s + 2.8, 72, .07); popfx(s + 10.1, 600, .05)
s = sc[3]['t0']
for h in (7.0, 12.6, 17.6): whoosh_(h + s - 1.4, 1.4, .05)
clang(s + 7.0, .14, 380); clang(s + 12.6, .14, 380); crack_(s + 17.6, .24); clang(s + 17.6, .08, 520); chime(s + 10.1, 79, .06); chime(s + 17.8, 64, .07); crack_(s + 21.8, .07)
s = sc[4]['t0']; chime(s + 4.5, 76, .06); chime(s + 8.5, 67, .06); chime(s + 11.8, 64, .07); chime(s + 15.3, 72, .06); crack_(s + 23.1, .08); crack_(s + 24, .06)
s = sc[5]['t0']; chime(s + 3.1, 72, .06)
for k in range(4): clang(s + 7.7 + k * .25, .05, 1200 + k * 80)
sea_(s + 10.5, 3, .06)
s = sc[6]['t0']; chime(s + .4, 76, .07); chime(s + 3.0, 67, .07)
s = sc[7]['t0']; chime(s + .2, 64, .1); sea_(s, 11, .04); crack_(s + 6.4, .14); clang(s + 6.6, .06, 300); chime(s + 11.8, 72, .07)
for k in range(3): popfx(s + 19.9 + k * .5, 700 + k * 100, .06)
s = sc[8]['t0']; chime(s + 1.6, 72, .1)
s = sc[9]['t0']; sea_(s, 9, .05)
