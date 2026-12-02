for i in (2, 3, 4): chime(sc[i]['t0'] + .25, [72, 74, 76][i - 2], .1)
s=sc[0]['t0']
for k in range(6): tom_t = s + 1 + k * 1.3
whoosh(s + 8.2, 1.6, .2)
s=sc[1]['t0']; popfx(s + 7.9, 300, .22); popfx(s + 11.6, 300, .22)
s=sc[2]['t0']
for i in range(3): popfx(s + 2.2 + i * 1.6, 520 + i * 80, .12)
for d in (11.5, 13.6, 15.1): popfx(s + d, 420, .16)
s=sc[3]['t0']; whoosh(s + 6.0, 3.2, .2); whoosh(s + 8.6, .6, .3)
x = tt(2.5); boom = rng.standard_normal(len(x)); boom = onepole(boom, .03) * np.exp(-x * 2.2) * 6; add(fx, s + 9.0, boom, .9)
add(fx, s + 9.0, np.sin(2 * np.pi * np.cumsum(60 * np.exp(-x * 1.5) + 30) / SR) * np.exp(-x * 2), .6)
x = tt(6); cr = rng.standard_normal(len(x)); cr = (cr - onepole(cr, .3)) * (rng.random(len(x)) > .985) * 3; add(fx, s + 12.5, cr * np.exp(-x * .3), .12)
whoosh(s + 14.0, 2.0, .16)
s=sc[4]['t0']
for d in (4.6, 8.9): popfx(s + d, 520, .12)
for i in range(20): popfx(s + 12.0 + i * .03, 600 + i * 15, .03)
s=sc[5]['t0']; popfx(s + .4, 500, .12); popfx(s + 1.4, 640, .14)
s=sc[6]['t0']; popfx(s + 5.5, 600, .14); whoosh(s + 7.4, 1.4, .12); popfx(s + 7.6, 700, .1); popfx(s + 8.3, 760, .1); chime(s + 10.7, 84, .14); chime(s + 10.85, 88, .1)
s=sc[7]['t0']; popfx(s + 2.5, 520, .14); popfx(s + 5.2, 640, .12)
chime(sc[8]['t0'] + .55, 79, .14); chime(sc[8]['t0'] + .7, 84, .12)
