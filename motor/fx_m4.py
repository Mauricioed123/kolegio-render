def soft(t0, g=.08, m=84):
    x = tt(1.4); add(fx, t0, np.sin(2 * np.pi * hz(m) * x) * np.exp(-x * 3) * np.minimum(1, x / .02), g)
def heart(t0, n=4, g=.12):
    for k in range(n):
        for d in (0, .18):
            x = tt(.15); add(fx, t0 + k * .8 + d, np.sin(2 * np.pi * 55 * x) * np.exp(-x * 30), g)
def rattle(t0, d=.8, g=.05):
    for k in range(int(d * 20)): popfx(t0 + k / 20 + rng.random() * .03, 1500 + rng.random() * 800, g)
def wobble(t0, d=1.5, g=.06):
    x = tt(d); f = 300 + 80 * np.sin(2 * np.pi * 3 * x); add(fx, t0, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, x / .2) * np.clip((d - x) / .3, 0, 1), g)
s = sc[0]['t0']; soft(s + 2.0, .06, 76)
for k in range(36): popfx(s + 6.4 + (k // 12) * 2.2 + (k % 12) * .05, 600 + (k // 12) * 100, .03)
popfx(s + 12.9, 400, .12)
s = sc[1]['t0']
for k in range(3): popfx(s + .6 + k * .2, 500 + k * 80, .1)
popfx(s + 9.6, 600, .12); popfx(s + 13.8, 350, .12); rattle(s + 16.3, .5, .06); soft(s + 16.5, .1, 79); soft(s + 16.6, .08, 86)
s = sc[2]['t0']; rattle(s + 2.9, .6, .05); popfx(s + 4.4, 560, .1); popfx(s + 5.8, 620, .1); popfx(s + 8.1, 300, .1); whoosh(s + 12.0, .6, .08); wobble(s + 13.0, 2.5, .05); soft(s + 14.7, .1, 84)
s = sc[3]['t0']; soft(s + 1.5, .08, 79); soft(s + 4.6, .08, 86); popfx(s + 7.2, 500, .1); whoosh(s + 9.0, 1.4, .08); popfx(s + 10.4, 200, .14); heart(s + 11.0, 4, .1); soft(s + 15.6, .1, 84); soft(s + 15.75, .08, 88)
s = sc[4]['t0']
for t0 in (1.8, 2.2, 2.35, 5.0, 5.4, 8.8, 9.0): popfx(s + t0, 600, .09)
soft(s + 11.4, .08, 84); popfx(s + 13.6, 300, .1)
s = sc[5]['t0']; soft(s + .3, .1, 79); rattle(s + 1.4, 1.0, .05); popfx(s + 4.6, 520, .08); soft(s + 10.0, .08, 84); soft(s + 12.0, .1, 88)
s = sc[6]['t0']; wobble(s + .4, 2.0, .05); popfx(s + 3.7, 180, .14); popfx(s + 7.8, 500, .08); wobble(s + 9.4, 3.0, .06)
s = sc[7]['t0']
for k in range(4): popfx(s + 2.0 + k * .25, 700 + k * 60, .08)
for k in range(3): popfx(s + 7.2 + k * .3, 220, .1)
heart(s + 10.8, 5, .09); whoosh(s + 15.2, .6, .08); soft(s + 21.8, .1, 79)
s = sc[8]['t0']; soft(s + 1.6, .12, 79); popfx(s + 4.2, 500, .08); popfx(s + 6.6, 560, .08); popfx(s + 7.4, 620, .08)
s = sc[9]['t0']; soft(s + .4, .08, 84)
