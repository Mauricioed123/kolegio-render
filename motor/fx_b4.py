import numpy as np
for i in (2, 3, 4): chime(sc[i]['t0'] + .25, [72, 74, 76][i - 2], .1)
def growl(t0, d=1.6, g=.5, f0=70):
    x = tt(d); f = f0 + 25 * np.sin(2 * np.pi * 3 * x) + 15 * np.sin(2 * np.pi * 7.3 * x); s = np.sin(2 * np.pi * np.cumsum(f) / SR); s = np.tanh(s * 2.5) * (.6 + .4 * np.sin(2 * np.pi * 11 * x))
    env = np.minimum(1, x / .15) * np.clip((d - x) / .4, 0, 1); add(fx, t0, onepole(s, .2) * env, g)
def glug(t0, g=.25):
    for k in range(3): x = tt(.12); f = 300 + 500 * x / .12 + rng.random() * 100; add(fx, t0 + k * .11, np.sin(2 * np.pi * np.cumsum(np.full(len(x), f)) / SR) * np.sin(np.pi * x / .12), g)
s=sc[0]['t0']; growl(s + 3.0, 2.2, .55); growl(s + 6.0, 1.4, .35, 90)
s=sc[1]['t0']; growl(s + .5, 1.4, .35); growl(s + 4.1, 1.4, .35, 85); whoosh(s + 7.6, 1.4, .16)
s=sc[2]['t0']
for k in range(5): glug(s + 6.5 + k * 1.6, .1)
chime(s + 13.5, 84, .12)
s=sc[3]['t0']
for k in range(8): glug(s + 2.4 + k * .7, .14)
growl(s + 6.2, 1.8, .45, 75); chime(s + 10.5, 84, .12)
s=sc[4]['t0']
for k in range(10): popfx(s + 3.0 + k * .4, 1500, .03)
growl(s + 13.8, 3.6, .6, 65)
s=sc[5]['t0']; growl(s + 3.0, 1.2, .25, 95); popfx(s + 5.8, 500, .14)
for k in range(5): growl(s + 7.6 + k * 1.0, .5, .12, 110)
chime(s + 10.2, 84, .12); chime(s + 10.35, 88, .1)
s=sc[6]['t0']; popfx(s + 2.4, 600, .14); popfx(s + 3.8, 680, .14); popfx(s + 5.6, 760, .14)
s=sc[7]['t0']
x = tt(4); fz = rng.standard_normal(len(x)); fz = (fz - onepole(fz, .5)) * (rng.random(len(x)) > .97) * 2; add(fx, s + 2.3, fz * np.clip((4 - x) / 1, 0, 1), .08)
popfx(s + 5.6, 520, .16)
s=sc[8]['t0']; chime(s + .55, 79, .14); chime(s + .7, 84, .12)
