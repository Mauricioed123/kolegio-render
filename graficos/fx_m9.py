def drip(t0, g=.05):
    x = tt(.15); add(fx, t0, np.sin(2 * np.pi * (1300 - 3500 * x) * x) * np.exp(-x * 30), g)
def hum(t0, d, f=55, g=.03):
    x = tt(d); y = np.sin(2 * np.pi * f * x) * (.6 + .4 * np.sin(2 * np.pi * .3 * x)); add(fx, t0, y * np.minimum(1, x / 1) * np.clip((d - x) / 1, 0, 1), g)
def beep(t0, f=1200, g=.04):
    x = tt(.12); add(fx, t0, np.sin(2 * np.pi * f * x) * np.clip((.12 - x) / .02, 0, 1) * np.minimum(1, x / .01), g)
def tick(t0, g=.02): popfx(t0, 2400, g)
import numpy as _np
s = sc[0]['t0']; hum(s, 20, 50, .03)
for k in range(14): drip(s + 1 + k * 1.37 + (k % 3) * .2, .03)
chime(s + .7, 72, .06); chime(s + 13.8, 67, .07)
for t0 in (16.4, 17.3, 18.4): beep(s + t0 + .4, 400, .04)
s = sc[1]['t0']
for k in range(10): beep(s + 3.0 + k * .7, 900 + (k % 3) * 200, .02)
chime(s + 8.9, 64, .08)
s = sc[2]['t0']; chime(s + .2, 79, .07); chime(s + 6.2, 72, .07)
for k in range(25): popfx(s + 8.9 + k * .07, 1400, .012)
s = sc[3]['t0']; chime(s + .2, 76, .1)
s = sc[4]['t0']
for k in range(14): beep(s + .4 + k * .58, 700, .015)
chime(s + 5.7, 84, .09); chime(s + 11.3, 79, .07)
s = sc[5]['t0']; hum(s, 24, 65, .025); chime(s + 9.0, 88, .08); chime(s + 11.7, 84, .08)
for t0 in (15.1, 17.4, 19.6): beep(s + t0, 1000, .03)
s = sc[6]['t0']
for k in range(40): tick(s + 7.9 + k * .12, .015)
chime(s + 11.7, 72, .08)
s = sc[7]['t0']; chime(s + 1.8, 84, .09); chime(s + 2.1, 88, .08)
for k in range(30): popfx(s + 7.1 + k * .04, 3000 + (k % 2) * 400, .006)
chime(s + 13.6, 79, .08)
s = sc[8]['t0']; chime(s + .2, 72, .1)
for k in range(8): beep(s + 13.0 + k * .25, 1800, .03)
chime(s + 15.0, 84, .08)
s = sc[9]['t0']; chime(s + 1.7, 79, .12)
s = sc[10]['t0']; hum(s, 8, 50, .025)
