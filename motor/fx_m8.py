def crowd(t0, d, g=.03):
    x = tt(d); n = onepole(rng.standard_normal(len(x)), .08) * 3 * (.7 + .3 * np.sin(2 * np.pi * .5 * x)); add(fx, t0, n * np.minimum(1, x / 1) * np.clip((d - x) / 1, 0, 1), g)
def whistle(t0, g=.04):
    x = tt(.5); add(fx, t0, np.sin(2 * np.pi * (2800 + 120 * np.sin(2 * np.pi * 30 * x)) * x) * np.minimum(1, x / .02) * np.clip((.5 - x) / .1, 0, 1), g)
def tick(t0, f=1400, g=.025): popfx(t0, f, g)
s = sc[0]['t0']; crowd(s + 2, 8, .03); whistle(s + 2.6, .035)
for k in range(32): tick(s + 5.4 + k * .04, 900 + k * 10, .012)
for k in range(23): tick(s + 7.9 + k * .05, 600 + k * 15, .015)
for k in range(11): tick(s + 16.2 + k * .33, 1800, .015)
s = sc[1]['t0']
for k in range(16): tick(s + 2.7 + k * .12, 700 + k * 30, .03)
chime(s + 6.5, 84, .09); chime(s + 6.8, 88, .08)
s = sc[2]['t0']
for k in range(23): tick(s + 4.3 + k * .08, 1000, .015)
chime(s + 11.0, 79, .1)
s = sc[3]['t0']
for k in range(11): tick(s + .6 + k * .08, 1200, .015)
for k in range(30): tick(s + 5.6 + k * .055, 1500, .01)
s = sc[4]['t0']
for k in range(60): tick(s + 3.6 + k * .117, 1100 + (k % 7) * 60, .012)
chime(s + 11.2, 84, .1)
s = sc[5]['t0']
for t0 in (7.9, 10.6, 14.8): tick(s + t0, 800, .05)
for k in range(20): tick(s + 18.5 + k * .24, 600 + k * 25, .025)
chime(s + 24.0, 72, .1)
s = sc[6]['t0']; chime(s + .3, 79, .07); chime(s + 8.1, 84, .07); chime(s + 14.0, 91, .09)
s = sc[7]['t0']; chime(s + .2, 72, .1)
for k in range(40): tick(s + 6.9 + k * .12, 900 + (k % 5) * 80, .01)
chime(s + 12.4, 84, .08); chime(s + 14.6, 88, .08)
s = sc[8]['t0']
for k in range(6): tick(s + 2.9 + k * .15, 700, .03)
chime(s + 9.9, 67, .09); chime(s + 14.9, 79, .07); chime(s + 18.4, 84, .1)
s = sc[9]['t0']; chime(s + 1.5, 79, .12)
s = sc[10]['t0']; crowd(s, 7, .025)
