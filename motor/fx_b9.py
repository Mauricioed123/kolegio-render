def chalk(t0, d=.8, g=.05):
    x = tt(d); n = rng.standard_normal(len(x)); n = n - onepole(n, .3); env = (np.sin(2 * np.pi * 7 * x) > -.2) * np.minimum(1, x / .05) * np.clip((d - x) / .1, 0, 1); add(fx, t0, n * env, g)
def tick(t0, n, g=.03):
    for k in range(n): popfx(t0 + k * .5, 1800, g)
def murmur(t0, d, g=.05):
    x = tt(d); n = onepole(rng.standard_normal(len(x)), .12) * 3 * (.7 + .3 * np.sin(2 * np.pi * 1.3 * x)); add(fx, t0, n * np.minimum(1, x / .5) * np.clip((d - x) / .5, 0, 1), g)
def knock(t0, g=.12):
    x = tt(.15); add(fx, t0, np.sin(2 * np.pi * 180 * x) * np.exp(-x * 30), g)
s = sc[0]['t0']; murmur(s, 6.3, .06); knock(s + 6.3, .16); knock(s + 6.5, .12); chalk(s + 8.8, 1.2, .05); chalk(s + 12.1, 1.6, .05)
s = sc[1]['t0']; tick(s, 18, .03)
for k in range(10): chalk(s + .5 + k * .8, .4, .025)
s = sc[2]['t0']; knock(s + 6.4, .12); chalk(s + 7.5, .8, .06); chime(s + 12.1, 79, .1); chime(s + 12.7, 84, .1)
s = sc[3]['t0']; chime(s + 2.0, 76, .08); chalk(s + 4.7, 1.0, .05); popfx(s + 7.1, 600, .08); chime(s + 9.6, 84, .1)
s = sc[4]['t0']
for k in range(10): popfx(s + .3 + k * .1, 300 + k * 40, .06)
for t0 in (1.5, 6.5, 11.9): chime(s + t0 + .8, 79, .08)
s = sc[5]['t0']; chalk(s + .3, .8, .05)
for k in range(50): popfx(s + 2.2 + k * .07, 700 + (k % 10) * 40, .02)
chalk(s + 11.9, 1.2, .06); chime(s + 14.4, 84, .1); chime(s + 16.8, 88, .1); chalk(s + 17.5, .8, .05)
s = sc[6]['t0']; chime(s + .3, 79, .1); chalk(s + 5.4, .6, .05); chalk(s + 6.6, .9, .05); chalk(s + 9.5, .6, .05); chalk(s + 10.5, 1.1, .05)
s = sc[7]['t0']; chime(s + 4.7, 84, .1); popfx(s + 7.8, 500, .08); popfx(s + 11.3, 600, .08); chime(s + 12.9, 79, .1)
s = sc[8]['t0']; chime(s + 1.6, 79, .12); chime(s + 1.75, 84, .1)
s = sc[9]['t0']; chalk(s + .4, 1.5, .04)
