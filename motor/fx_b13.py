def rumble(t0, d, g=.1):
    x = tt(d); n = onepole(rng.standard_normal(len(x)), .015) * 9 * (.7 + .3 * np.sin(2 * np.pi * 3 * x)); add(fx, t0, n * np.minimum(1, x / 1.5) * np.clip((d - x) / 1, 0, 1), g)
def rattle(t0, d, g=.04):
    x = tt(d); n = rng.standard_normal(len(x)) * (np.sin(2 * np.pi * 11 * x) > .6); add(fx, t0, onepole(n, .3) * np.minimum(1, x / 1) * np.clip((d - x) / .8, 0, 1), g)
def paper(t0, g=.05):
    x = tt(.25); n = rng.standard_normal(len(x)); n = n - onepole(n, .25); add(fx, t0, n * np.exp(-x * 14), g)
def snap(t0, g=.2):
    x = tt(1.0); y = onepole(rng.standard_normal(len(x)), .08) * 4 * np.exp(-x * 4) + np.sin(2 * np.pi * (60 - 30 * x) * x) * np.exp(-x * 3); add(fx, t0, y, g)
s = sc[0]['t0']; chime(s + .6, 76, .06); rumble(s + 9.2, 10.5, .12); rattle(s + 9.6, 10, .035); chime(s + 13.7, 79, .06); chime(s + 15.2, 81, .06); chime(s + 16.2, 84, .07)
s = sc[1]['t0']; rumble(s, 6, .05); chime(s + 2.3, 84, .1); paper(s + 6.8, .06); popfx(s + 7.4, 600, .07)
s = sc[2]['t0']; paper(s + .3, .07); chime(s + .5, 79, .1)
s = sc[3]['t0']
for k in range(4): paper(s + 4.8 + k * .3, .04)
popfx(s + 7.0, 500, .07); chime(s + 9.8, 84, .1)
s = sc[4]['t0']; paper(s + .3, .05); chime(s + 3.4, 76, .07); popfx(s + 6.2, 400, .07); chime(s + 7.7, 79, .07); popfx(s + 12.5, 700, .06)
s = sc[5]['t0']; paper(s + .3, .05); paper(s + 2.8, .06); popfx(s + 6.9, 500, .06); rumble(s + 7, 5.2, .03); snap(s + 12.3, .24); rumble(s + 12.4, 2.8, .1)
s = sc[6]['t0']; paper(s + .4, .06); chime(s + 1.4, 79, .08); popfx(s + 4.6, 700, .06); popfx(s + 4.9, 800, .06)
s = sc[7]['t0']; chime(s + .2, 72, .1); rumble(s + 4.8, 6, .04); chime(s + 8.8, 84, .1); paper(s + 11, .05)
s = sc[8]['t0']; popfx(s + 3.1, 600, .06); popfx(s + 6.8, 700, .07)
for k in range(10): popfx(s + 7.3 + k * .25, 300 + (k % 2) * 40, .02)
s = sc[9]['t0']; chime(s + 1.7, 79, .12)
s = sc[10]['t0']; chime(s + .3, 72, .06)
