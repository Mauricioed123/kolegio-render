for i in (2, 3, 4): chime(sc[i]['t0'] + .25, [72, 74, 76][i - 2], .1)
s=sc[0]['t0']
for i in range(4): popfx(s + .6 + i * .45, 520 + i * 60, .12)
popfx(s + 4.1, 700, .12); popfx(s + 5.35, 420, .14); popfx(s + 8.3, 260, .2); chime(s + 11.25, 84, .16); chime(s + 11.4, 88, .12); chime(s + 11.55, 91, .1)
s=sc[1]['t0']; popfx(s + .4, 520, .12); whoosh(s + 5.0, .6, .1); whoosh(s + 8.4, .8, .12); popfx(s + 9.4, 700, .12); popfx(s + 11.4, 260, .18)
s=sc[2]['t0']
for i in range(6): popfx(s + .4 + i * .12, 600, .06)
for i in range(4): popfx(s + 3.1 + i * .3, 520 + i * 40, .08)
for i in range(3): popfx(s + 6.0 + i * .8, 480 + i * 120, .14)
chime(s + 9.1, 84, .12)
s=sc[3]['t0']
for i in range(6): popfx(s + 10.4 + i * .18, 500, .1)
whoosh(s + 12.4, .5, .12)
for n in range(12): popfx(s + 14.6 + n * .2, 600 + n * 40, .08)
chime(s + 17.6, 84, .14); chime(s + 17.75, 88, .1)
s=sc[4]['t0']; popfx(s + 2.4, 520, .12)
for i in range(12): popfx(s + 5.2 + i * .12, 900, .04)
popfx(s + 8.6, 700, .14); popfx(s + 10.2, 520, .12)
for i in range(3): popfx(s + 13.3 + i * .25, 400, .12)
popfx(s + 14.4, 300, .14)
s=sc[5]['t0']
for i in range(5): popfx(s + 2.6 + i * .5, 560 + i * 50, .1)
for i in range(5): popfx(s + 7.2 + i * .45, 560 + i * 50, .1)
whoosh(s + 12.6, 1.2, .12); popfx(s + 14.5, 700, .14)
s=sc[6]['t0']
for i in range(12): popfx(s + 4.6 + i * .22, 700 + i * 30, .06)
chime(s + 6.5, 84, .14)
s=sc[7]['t0']
for i in range(5): popfx(s + 2.4 + i * .25, 520 + i * 60, .12)
chime(sc[8]['t0'] + .55, 79, .14); chime(sc[8]['t0'] + .7, 84, .12)
