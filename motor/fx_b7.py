def boing(t0, g=.08, f0=300):
    x = tt(.4); f = f0 + 200 * np.sin(2 * np.pi * 6 * x) * np.exp(-x * 5); add(fx, t0, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x * 6), g)
def rumble(t0, d, g=.12):
    x = tt(d); add(fx, t0, onepole(rng.standard_normal(len(x)), .04) * 6 * np.minimum(1, x / .4) * np.clip((d - x) / .8, 0, 1), g)
def drip(t0, g=.12):
    x = tt(.3); f = 900 * np.exp(-x * 9) + 500; add(fx, t0, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x * 14), g)
def steps(t0, d, g=.03):
    for k in range(int(d * 6)): popfx(t0 + k / 6, 900 + (k % 2) * 200, g)
s = sc[0]['t0']; chime(s + .4, 76, .06); rumble(s + 1.6, 4.4, .16); whoosh(s + 5.4, 1.0, .1); popfx(s + 9.4, 700, .1); popfx(s + 13.2, 300, .12)
for k, t0 in enumerate((16.2, 16.9, 17.7)): popfx(s + t0, 500 + k * 80, .1)
s = sc[1]['t0']; whoosh(s, 2.0, .08); drip(s + 3.4, .14); boing(s + 4.4, .08, 260); steps(s + 5.6, 2, .02)
for k in range(3): boing(s + 7.8 + k * .2, .06, 420 + k * 60)
s = sc[2]['t0']; steps(s + .5, 8, .02); chime(s + 2.6, 79, .1); chime(s + 4.5, 84, .1); popfx(s + 6.2, 500, .1)
s = sc[3]['t0']; popfx(s + 1.8, 600, .08); popfx(s + 3.3, 650, .08)
for k in range(4): popfx(s + 9.6 + k * .55, 500 + k * 70, .09)
s = sc[4]['t0']; whoosh(s + 1.5, 3.0, .05); boing(s + 5.0, .08, 200); popfx(s + 10.2, 300, .08)
for k in range(8): popfx(s + 12.6 + k * .3, 1400, .03)
drip(s + 15.3, .14); boing(s + 15.8, .1, 320)
s = sc[5]['t0']; popfx(s + 2.3, 900, .1); popfx(s + 4.7, 300, .1); popfx(s + 7.5, 500, .1)
s = sc[6]['t0']; chime(s + .3, 79, .1); popfx(s + 3.6, 400, .08); boing(s + 6.4, .08, 180); popfx(s + 11.2, 600, .1); popfx(s + 17.8, 700, .1); popfx(s + 19.9, 760, .1)
s = sc[7]['t0']; popfx(s + 3.2, 600, .1); steps(s + 3.8, 3, .02)
s = sc[8]['t0']; chime(s + 1.5, 79, .12); chime(s + 1.65, 84, .1)
s = sc[9]['t0']; steps(s, 5, .02)
