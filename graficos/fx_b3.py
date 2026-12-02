import numpy as np
for i in (2, 3, 4): chime(sc[i]['t0'] + .25, [72, 74, 76][i - 2], .1)
# soft bee buzz whenever a bee flies (low level)
x = tt(DUR); bz = np.sign(np.sin(2 * np.pi * 210 * x + 3 * np.sin(2 * np.pi * 6 * x))) * .5; bz = onepole(bz, .08)
env = np.zeros_like(x)
for i, (a, b) in enumerate([(0, 9.5), (5, 8.2), (1.5, 4.2), (1.8, 7.2), (0, 0), (0, 0), (1, 11), (0, 0), (0, 6.7), (0, 6.9)]):
    if b > a: s0 = sc[i]['t0']; env += np.clip((x - s0 - a) / .4, 0, 1) * np.clip((s0 + b - x) / .4, 0, 1)
add(fx, 0, bz * np.clip(env, 0, 1), .05)
s=sc[0]['t0']
for i in range(4): popfx(s + 6.0 + i * .2, 520 + i * 70, .12)
s=sc[1]['t0']; popfx(s + .7, 480, .14); whoosh(s + 4.8, 1.2, .12)
s=sc[2]['t0']; popfx(s + 4.8, 900, .12); chime(s + 6.8, 86, .08, .8)
for i in range(8): popfx(s + 9.9 + i * .18, 1000 + i * 40, .04)
s=sc[3]['t0']; popfx(s + 5.4, 700, .12); popfx(s + 7.4, 420, .16); chime(s + 10.0, 84, .12); chime(s + 10.15, 88, .1)
s=sc[4]['t0']
for d in (1.9, 5.3, 6.6, 7.7): popfx(s + d, 560, .14)
for i in range(4): popfx(s + 9.9 + i * .25, 600 + i * 60, .1)
for i in range(3): chime(s + 11.6 + i * .3, 84 + i * 2, .07, .8)
s=sc[5]['t0']; whoosh(s + 4.6, 2.5, .14)
s=sc[6]['t0']; whoosh(s + 6.8, 1.0, .1); popfx(s + 8.8, 640, .14)
s=sc[7]['t0']
x = tt(3); sp = rng.standard_normal(len(x)); sp = (sp - onepole(sp, .2)) * np.minimum(1, x / .3) * np.clip((3 - x) / .5, 0, 1); add(fx, s + 2.9, sp, .06)
s=sc[8]['t0']; popfx(s + 2.4, 520, .16)
chime(sc[9]['t0'] + .55, 79, .14); chime(sc[9]['t0'] + .7, 84, .12)
