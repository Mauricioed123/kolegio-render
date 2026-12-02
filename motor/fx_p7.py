def pour(t0, d=1.6, g=.04):
    x = tt(d); n = rng.standard_normal(len(x)); n = n - onepole(n, .5); add(fx, t0, n * (.6 + .4 * np.sin(2 * np.pi * 9 * x)) * np.minimum(1, x / .2) * np.clip((d - x) / .3, 0, 1), g)
def birds(t0, g=.02):
    for k in range(3):
        x = tt(.12); add(fx, t0 + k * .15, np.sin(2 * np.pi * (3200 + 1500 * x * 8) * x) * np.exp(-x * 30), g)
def flip(t0, g=.04):
    x = tt(.15); n = rng.standard_normal(len(x)); add(fx, t0, (n - onepole(n, .3)) * np.exp(-x * 25), g)
s = sc[0]['t0']; birds(s + 1, .015); chime(s + .4, 76, .06)
for k in range(9): flip(s + 10 + k * .35, .03)
chime(s + 17.4, 84, .08)
s = sc[1]['t0']
for t0 in (.2, 3.8, 4.6, 5.6): popfx(s + t0, 900, .05)
chime(s + 6.3, 79, .07)
s = sc[2]['t0']; chime(s + .4, 72, .09)
s = sc[3]['t0']; birds(s + 2, .012); chime(s + 10.2, 84, .09)
s = sc[4]['t0']; pour(s + 2.6, 2.0, .04); pour(s + 7.1, 1.5, .04); chime(s + 2.7, 79, .07); chime(s + 10.5, 84, .08)
s = sc[5]['t0']; chime(s + .2, 79, .08)
for k in range(5): pour(s + 10.4 + k * .9, .5, .03); popfx(s + 10.2 + k * .5, 600 + k * 80, .04)
s = sc[6]['t0']; flip(s + .2, .05); popfx(s + 4.9, 300, .06); popfx(s + 6.8, 700, .06)
for k in range(3): flip(s + 10.1 + k * .3, .05)
chime(s + 12.6, 84, .08)
s = sc[7]['t0']; chime(s + .2, 72, .1); pour(s + 4.9, 1.9, .04); chime(s + 11.2, 84, .09)
s = sc[8]['t0']
for k in range(16): popfx(s + 2.9 + k * .32, 1100 + (k % 4) * 100, .02)
s = sc[9]['t0']; chime(s + 1.9, 79, .12)
s = sc[10]['t0']; birds(s + .5, .015); birds(s + 3, .012)
