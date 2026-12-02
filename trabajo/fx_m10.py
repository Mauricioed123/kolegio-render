# M10 — sound design made only for this video (replaces the shared whoosh/pop/chime set)
fx[:] = 0
from scipy.signal import butter, sosfilt
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], 'bandpass', fs=SR, output='sos'), x)
def lp(x, f, o=2): return sosfilt(butter(o, f, 'lowpass', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'highpass', fs=SR, output='sos'), x)
def env(d, a=.01, r=.3): x = tt(d); return np.minimum(1, x / max(a, 1e-4)) * np.clip((d - x) / max(r, 1e-4), 0, 1)
def nz(d): return rng.standard_normal(int(d * SR))
# --- wooden clappers (hyoshigi) for scene changes: two hard hardwood hits with resonant body
def clapper(t0, g=.22, pitch=1.0):
    for k, dt in enumerate((0, .085)):
        x = tt(.25); f = (1650 + 250 * k) * pitch; body = np.sin(2 * np.pi * f * x) * np.exp(-x * 55) + .6 * np.sin(2 * np.pi * f * 1.52 * x) * np.exp(-x * 70) + .5 * np.sin(2 * np.pi * 420 * pitch * x) * np.exp(-x * 30)
        click = hp(nz(.01), 2500) * np.exp(-tt(.01) * 400); add(fx, t0 + dt, body * .7, g); add(fx, t0 + dt, click, g * .5)
# --- koto-like plucked string (Karplus-Strong) for labels and reveals
def koto(t0, m=69, g=.12, d=1.8):
    f = hz(m); N = int(SR / f); buf = rng.uniform(-1, 1, N); out = np.zeros(int(d * SR))
    for i in range(len(out)): out[i] = buf[i % N]; buf[i % N] = .996 * .5 * (buf[i % N] + buf[(i + 1) % N])
    add(fx, t0, out * env(d, .002, .4), g)
def koto_run(t0, ms, g=.1, dt=.09):
    for i, m in enumerate(ms): koto(t0 + i * dt, m, g)
# --- sea: layered surf (low rumble + hiss), shore wash, deep swell drone
def surfwash(t0, d=3.0, g=.1, bright=1.0):
    n = nz(d); lo = lp(n, 300); hi = bp(n, 1500 * bright, 6000 * bright); x = tt(d); e = np.sin(np.pi * x / d) ** 2
    add(fx, t0, (lo * 2.5 + hi * .8) * e, g)
def retreat(t0, d=3.0, g=.12):  # water sucked back: falling filtered noise + gravel trickle
    n = nz(d); x = tt(d); y = np.zeros_like(n); s = 0.0; a = .25 * np.exp(-x * 1.2) + .01
    for i in range(len(n)): s += a[i] * (n[i] - s); y[i] = s
    add(fx, t0, y * np.sin(np.pi * x / d) * 2, g)
    for k in range(40): add(fx, t0 + rng.uniform(.3, d), hp(nz(.02), 3000) * np.exp(-tt(.02) * 200), g * .25)
def swell_drone(t0, d, f=48, g=.05):
    x = tt(d); add(fx, t0, (np.sin(2 * np.pi * f * x) + .4 * np.sin(2 * np.pi * f * 1.5 * x)) * (.6 + .4 * np.sin(2 * np.pi * .12 * x)) * env(d, 1.5, 1.5), g)
def wave_crash(t0, g=.25):
    d = 2.6; n = nz(d); x = tt(d); boom = lp(n, 180) * np.exp(-x * 1.4) * 4; spray = bp(n, 800, 7000) * np.exp(-x * 2.2) * np.minimum(1, x / .05)
    add(fx, t0, (boom + spray) * env(d, .02, 1.0), g)
# --- earth: deep quake rumble with cracking rocks
def quake(t0, d, g=.2):
    n = nz(d); x = tt(d); r = lp(n, 70, 4) * 18 * (1 + .6 * np.sin(2 * np.pi * 3.3 * x)) * env(d, .4, d * .4); add(fx, t0, r, g)
    for k in range(int(d * 6)): tc = rng.uniform(0, d * .7); add(fx, t0 + tc, bp(nz(.06), 300, 2500) * np.exp(-tt(.06) * 60), g * .5)
def crack(t0, g=.3):
    d = .9; n = nz(d); x = tt(d); add(fx, t0, (bp(n, 200, 3000) * np.exp(-x * 9) * 1.5 + lp(n, 90, 3) * 12 * np.exp(-x * 3)), g)
# --- mechanical / objects
def clock_tick(t0, n=8, dt=.5, g=.05):
    for k in range(n): add(fx, t0 + k * dt, bp(nz(.03), 2500 + (k % 2) * 700, 6000) * np.exp(-tt(.03) * 150), g)
def bell_strike(t0, m=55, g=.12):  # temple-bell like, inharmonic, long
    d = 4.0; x = tt(d); f = hz(m); y = sum(a * np.sin(2 * np.pi * f * r * x) * np.exp(-x * dmp) for r, a, dmp in ((1, 1, .8), (2.0, .5, 1.2), (2.76, .35, 1.6), (5.4, .2, 3), (8.9, .1, 5))); add(fx, t0, y * np.minimum(1, x / .004), g)
def paper(t0, d=.6, g=.08):
    n = nz(d); add(fx, t0, bp(n, 2000, 9000) * (np.abs(lp(nz(d), 25)) * 8) * env(d, .03, .2), g)
def plop(t0, g=.12):
    x = tt(.25); f = 380 + 900 * np.exp(-x * 25); add(fx, t0, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x * 18), g)
def bubbles(t0, d=1.5, n=14, g=.05):
    for k in range(n): x = tt(.08); f0 = rng.uniform(500, 1400); add(fx, t0 + rng.uniform(0, d), np.sin(2 * np.pi * np.cumsum(f0 * (1 + 1.5 * x / .08)) / SR) * np.exp(-x * 40), g)
def slosh(t0, d=2.2, g=.12):
    n = nz(d); x = tt(d); m = (.5 + .5 * np.sin(2 * np.pi * 1.6 * x)) ** 2; add(fx, t0, bp(n, 300, 2500) * m * env(d, .2, .8) * 1.5, g)
def abacus(t0, n=12, dt=.25, g=.06):  # soroban bead clicks for counters
    for k in range(n): x = tt(.05); add(fx, t0 + k * dt + rng.uniform(-.02, .02), (np.sin(2 * np.pi * 2200 * x) + .5 * np.sin(2 * np.pi * 3400 * x)) * np.exp(-x * 120), g)
def jet(t0, d=2.6, g=.12):  # airliner pass with doppler-like sweep
    n = nz(d); x = tt(d); y = np.zeros_like(n); s = 0.0; a = .02 + .3 * np.sin(np.pi * x / d) ** 3
    for i in range(len(n)): s += a[i] * (n[i] - s); y[i] = s
    whine = np.sin(2 * np.pi * np.cumsum(lerp_arr(1900, 1300, x / d)) / SR) * .15; add(fx, t0, (y * 2 + whine) * np.sin(np.pi * x / d) ** 2, g)
def lerp_arr(a, b, k): return a + (b - a) * k
def siren(t0, d, g=.05):  # civil-defense wail: slow rise and fall, slightly detuned pair
    x = tt(d); f = 340 + 260 * np.clip(np.sin(np.pi * x / d * 1.0), 0, 1) ** .7; y = np.sin(2 * np.pi * np.cumsum(f) / SR) + .5 * np.sin(2 * np.pi * np.cumsum(f * 1.004) / SR); add(fx, t0, lp(y, 2500) * env(d, 1.0, 1.2), g)
def ship_horn(t0, d=1.8, g=.08):
    x = tt(d); y = sum(np.sin(2 * np.pi * f * x) / (k + 1) for k, f in enumerate((92, 184, 276, 368))); add(fx, t0, np.tanh(y * 1.5) * env(d, .15, .5), g)
def sonar(t0, g=.07):
    d = 1.6; x = tt(d); add(fx, t0, np.sin(2 * np.pi * 1180 * x) * np.exp(-x * 3.5) * np.minimum(1, x / .005), g); add(fx, t0 + .35, np.sin(2 * np.pi * 1180 * x) * np.exp(-x * 5) * .3, g)
def steps(t0, n, dt, g=.05, soft=False):
    for k in range(n): d = .06; y = (lp(nz(d), 900) * 3 if soft else bp(nz(d), 300, 2000)) * np.exp(-tt(d) * (60 if soft else 90)); add(fx, t0 + k * dt + rng.uniform(-.015, .015), y, g)
def gull(t0, g=.05):
    for k in range(3):
        x = tt(.32); f = 1500 + 700 * np.sin(np.pi * x / .32) - 500 * x; add(fx, t0 + k * .38, np.sin(2 * np.pi * np.cumsum(f) / SR) * (x / .32) ** .3 * np.clip((.32 - x) / .1, 0, 1) * (1 + .3 * np.sin(2 * np.pi * 40 * x)), g)
def foghorn(t0, d=2.4, g=.09):
    x = tt(d); y = np.sin(2 * np.pi * 110 * x) + .6 * np.sin(2 * np.pi * 165 * x) + .3 * np.sin(2 * np.pi * 220 * x); add(fx, t0, lp(np.tanh(y), 900) * env(d, .3, .9), g)
def rattle(t0, d, g=.06):  # houses/windows shaking
    for k in range(int(d * 18)): add(fx, t0 + rng.uniform(0, d), bp(nz(.025), 1200, 5000) * np.exp(-tt(.025) * 160), g)
def map_glide(t0, d=1.2, g=.06):  # camera glide over paper map: soft airy sweep with paper grain
    n = nz(d); x = tt(d); add(fx, t0, bp(n, 600, 3000) * np.sin(np.pi * x / d) ** 2, g); paper(t0 + d * .3, .4, g * .6)

# ---------- placement ----------
for i, s_ in enumerate(sc[1:], 1): clapper(s_['t0'] - .05, .16, [1, .9, 1.1, .95, 1.05][i % 5])
clapper(tl['outro'] - .05, .18)
s = sc[0]['t0']; koto_run(s + .3, [62, 65, 69, 72], .07, .12)
for k in range(5): surfwash(s + k * 2.7, 3.0, .05)
koto(s + 8.5, 57, .08)
retreat(s + 13.6, 3.2, .16); swell_drone(s + 16.5, 6.5, 44, .06); wave_crash(s + 19.4, .26); bell_strike(s + 19.8, 50, .08)
s = sc[1]['t0']; bell_strike(s + .15, 57, .1); surfwash(s, 3.5, .04)
s = sc[2]['t0']; paper(s + .3, .7, .08); clock_tick(s + 2.8, 6, .45, .05); bell_strike(s + 5.6, 52, .1); quake(s + 7.0, 6.3, .2); koto(s + 11.0, 52, .1)
s = sc[3]['t0']; quake(s, 3.0, .08); crack(s + 3.15, .32); swell_drone(s + 8.0, 9, 40, .06); bubbles(s + 13.9, 2.5, 18, .05)
s = sc[4]['t0']; plop(s + 3.3, .14); bubbles(s + 3.4, .8, 6, .04); slosh(s + 6.4, 3.4, .14); koto(s + 10.4, 64, .09)
s = sc[5]['t0']; map_glide(s + .1, 1.2, .06); retreat(s + 2.6, 2.4, .1); surfwash(s + 5.0, 2.0, .07); swell_drone(s + 6.6, 6.2, 52, .05); koto_run(s + 11.2, [57, 64, 69], .06, .1)
s = sc[6]['t0']; abacus(s + .2, 14, .25, .05); koto(s + 3.7, 69, .09); abacus(s + 5.8, 6, .18, .05); koto_run(s + 9.7, [64, 69, 76], .08, .09); jet(s + 12.2, 2.6, .14)
s = sc[7]['t0']; siren(s + .1, 7.5, .06)
for i in range(8): surfwash(s + 3.8 + i * .55, 1.4, .03 + (.05 if i == 2 else 0), 1.2)
koto(s + 9.4, 57, .08); swell_drone(s + 10.6, 4.5, 38, .07); wave_crash(s + 13.6, .3); rattle(s + 14.0, 1.6, .05)
s = sc[8]['t0']; ship_horn(s + .4, 1.8, .07); surfwash(s, 6.9, .03)
s = sc[9]['t0']; swell_drone(s, 18.6, 42, .05)
for k in range(6): surfwash(s + k * 3.2, 3.4, .025, .7)
ship_horn(s + 10.3, 1.4, .05); sonar(s + 14.1, .07)
s = sc[10]['t0']; bell_strike(s + .2, 60, .12); clapper(s + .25, .12, 1.2); swell_drone(s + 7.5, 10, 46, .05); surfwash(s + 14.6, 3.6, .1); wave_crash(s + 17.2, .16)
s = sc[11]['t0']; steps(s + .3, 16, .2, .05); steps(s + 3.6, 14, .3, .06, soft=True); slosh(s + 8.9, 2.6, .12); wave_crash(s + 11.4, .2)
s = sc[12]['t0']; retreat(s + .3, 5.0, .14); gull(s + 2.0, .04); koto_run(s + 9.8, [69, 65, 62], .08, .14); bell_strike(s + 9.9, 48, .09)
s = sc[13]['t0']
for k in range(17): sonar(s + 7.6 + k * .16, .025)
bell_strike(s + 7.5, 55, .1); koto_run(s + 13.8, [62, 66, 69, 74], .08, .1)
s = sc[14]['t0']; gull(s + .3, .035); quake(s + 2.6, 3.8, .15); rattle(s + 2.6, 3.6, .07); koto_run(s + 8.2, [64, 67, 71, 76], .08, .1); steps(s + 9.0, 10, .25, .035)
s = sc[15]['t0']; map_glide(s + .2, 1.3, .06); koto(s + 1.6, 69, .07); paper(s + 2.0, 2.0, .05); jet(s + 6.2, 2.6, .12); koto(s + 8.7, 57, .1)
s = sc[16]['t0']; foghorn(s + .4, 2.4, .08); gull(s + 4.0, .03)
for k in range(4): surfwash(s + k * 3.0, 3.2, .04)
