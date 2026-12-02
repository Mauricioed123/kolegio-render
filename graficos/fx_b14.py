def scratch(t0, d=.8, g=.04):
    x = tt(d); n = rng.standard_normal(len(x)); n = n - onepole(n, .4); env = (np.sin(2 * np.pi * 5 * x) > -.3) * np.minimum(1, x / .05) * np.clip((d - x) / .1, 0, 1); add(fx, t0, n * env, g)
def roll(t0, d=1.2, g=.05):
    x = tt(d); n = onepole(rng.standard_normal(len(x)), .1) * 3; add(fx, t0, n * np.minimum(1, x / .2) * np.clip((d - x) / .3, 0, 1), g)
def wind(t0, d, g=.03):
    x = tt(d); n = onepole(rng.standard_normal(len(x)), .03) * 5; add(fx, t0, n * np.minimum(1, x / 1) * np.clip((d - x) / 1, 0, 1), g)
s = sc[0]['t0']; wind(s, 11, .02); chime(s + .7, 74, .06); roll(s + 11.4, 1.6, .06); scratch(s + 13, 1.0, .03); chime(s + 18.6, 79, .07); chime(s + 21.4, 86, .08)
s = sc[1]['t0']; wind(s, 9, .025); chime(s + 2.5, 81, .07); chime(s + 5.7, 76, .07)
s = sc[2]['t0']; scratch(s + .3, 2.2, .04); scratch(s + 2.4, 1.6, .03); chime(s + 2.9, 84, .09); popfx(s + 7.1, 600, .05); popfx(s + 8.2, 650, .05); popfx(s + 9.4, 700, .05); chime(s + 11.4, 79, .1)
s = sc[3]['t0']; wind(s, 10, .02); popfx(s + 2.3, 300, .08); chime(s + 5.5, 81, .08); scratch(s + 5.6, .8, .04)
s = sc[4]['t0']; scratch(s + .2, 1.3, .04); chime(s + 3.3, 79, .08); scratch(s + 5.3, 1.3, .03); scratch(s + 10.4, 1.0, .04); chime(s + 10.0, 84, .07)
s = sc[5]['t0']; scratch(s + .3, 1.0, .04); chime(s + 2.4, 84, .09); scratch(s + 5.8, 1.8, .03)
for k in range(12): popfx(s + 9.8 + k * .21, 900 + k * 30, .025)
chime(s + 10.6, 88, .08); scratch(s + 13.8, 1.2, .04); chime(s + 14.4, 91, .08)
s = sc[6]['t0']
for k in range(15): popfx(s + .3 + k * .2, 260 + (k % 2) * 30, .025)
chime(s + 4.9, 84, .1); chime(s + 6.8, 88, .1)
s = sc[7]['t0']; chime(s + .2, 72, .1); chime(s + 5.2, 84, .09); popfx(s + 16.3, 400, .06); popfx(s + 17.3, 500, .06); chime(s + 19.3, 88, .08)
s = sc[8]['t0']; chime(s + 1.9, 79, .12)
s = sc[9]['t0']; wind(s, 5.5, .03)
