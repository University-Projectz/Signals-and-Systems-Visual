"""Builds assignment.py (single submission file) and the notebooks from src/.
Run: python tools/build.py"""
import os
import re
import nbformat as nbf

ROOT = os.path.join(os.path.dirname(__file__), "..")
SRC = ["q1_convolution", "q2_dtft", "q3_converters", "q4_cnn_step",
       "q5_q6_laplacian", "q7_conv2d_relu"]

# ---------- assignment.py ----------
parts, imports = [], {"import math", "import cmath"}
for m in SRC:
    code = open(os.path.join(ROOT, "src", m + ".py"), encoding="utf-8").read()
    code = re.sub(r'^""".*?"""\n', "", code, flags=re.S)
    code = "\n".join(l for l in code.splitlines() if not l.startswith("import "))
    parts.append(f"# {'=' * 70}\n# {m}\n# {'=' * 70}\n{code.strip()}\n")
tests = open(os.path.join(ROOT, "tests", "test_all.py"), encoding="utf-8").read()
tests = tests.split("def close", 1)[1]
header = ('"""Signals and Systems - Python Coding Project (Questions 1-7)."""\n'
          + "\n".join(sorted(imports)) + "\nimport numpy as np\n\n\n")
with open(os.path.join(ROOT, "assignment.py"), "w", encoding="utf-8") as f:
    f.write(header + "\n\n".join(parts) + "\n\n# " + "=" * 70 +
            "\n# Self-checks with the test values from the PDF\n# " + "=" * 70 +
            "\ndef close" + tests)

# ---------- notebooks ----------
SETUP = ("import sys, math\nsys.path.insert(0, '..')\nimport numpy as np\nimport matplotlib.pyplot as plt\n"
         "from src import *\nfrom helpers import show_code, checks, table, stem_plot, grid_plot")


def md(s):
    return ("md", s)


def code(s):
    return ("code", s)


def head(n, title, topics, functions):
    return md(f"# Question {n} — {title}\n\n"
              f"**Signals and Systems · Python Coding Project**  \n"
              f"**Lecture topics:** {topics}  \n"
              f"**Functions written:** {', '.join(f'`{x}`' for x in functions)}")


NB = {}

# ======================================================================
NB["Q1_Convolution"] = [
 head(1, "Convolution and the CNN Sliding Kernel", "Topic 2 (convolution) and Topic 5 (CNN Conv1D, cross-correlation)",
      ["conv_full", "cross_corr_valid"]),
 md("## The idea\n\n"
    "**Convolution** flips $h$, slides it along $x$, multiplies the numbers that line up and adds them:\n\n"
    "$$y[n] = \\sum_k x[k]\\,h[n-k], \\qquad \\text{length} = N + M - 1$$\n\n"
    "A **CNN layer** does the same thing **without flipping** the kernel (cross-correlation), "
    "and only keeps positions where the kernel fits completely (valid):\n\n"
    "$$z[i] = \\sum_k x[i+k]\\,w[k], \\qquad \\text{length} = N - M + 1$$"),
 code(SETUP),
 md("## (a) `conv_full(x, h)` — full discrete convolution\n\n"
    "Outer loop over the output positions $n$, inner loop over the elements of $h$. "
    "We only use $x[n-k]$ when the index is inside $x$."),
 code("show_code(conv_full)"),
 md("**Worked example:** every output sample of `conv_full([1, 2, 3], [1, 2])`, written out."),
 code("x, h = [1, 2, 3], [1, 2]\ny = conv_full(x, h)\nrows = []\nfor n in range(len(y)):\n"
      "    terms = [(k, n - k) for k in range(len(h)) if 0 <= n - k < len(x)]\n"
      "    rows.append([n, ' + '.join(f'x[{i}]·h[{k}]' for k, i in terms),\n"
      "                 ' + '.join(f'{x[i]}·{h[k]}' for k, i in terms), y[n]])\n"
      "table(['n', 'terms', 'numbers', 'y[n]'], rows)"),
 md("## (b) `cross_corr_valid(x, w)` — the CNN way (no flip, valid only)"),
 code("show_code(cross_corr_valid)"),
 code("x, w = [1, 2, 3], [1, 2]\nz = cross_corr_valid(x, w)\n"
      "table(['i', 'terms', 'numbers', 'z[i]'],\n"
      "      [[i, ' + '.join(f'x[{i + k}]·w[{k}]' for k in range(len(w))),\n"
      "        ' + '.join(f'{x[i + k]}·{w[k]}' for k in range(len(w))), z[i]] for i in range(len(z))])"),
 md("## Test values from the PDF"),
 code("checks([\n"
      "    ('conv_full([1, 2, 3], [1, 2])', conv_full([1, 2, 3], [1, 2]), [1, 4, 7, 6]),\n"
      "    ('cross_corr_valid([1, 2, 3], [1, 2])', cross_corr_valid([1, 2, 3], [1, 2]), [5, 8]),\n"
      "    ('cross_corr_valid([2,1,0,3,1,2,0], [1,0,-1])', cross_corr_valid([2, 1, 0, 3, 1, 2, 0], [1, 0, -1]), [2, -2, -1, 1, 1]),\n"
      "])"),
 md("## (c) Same result as `numpy.convolve`"),
 code("pairs = [([1, 2, 3], [1, 2]), ([2, 1, 0, 3], [1, -1, 2]), ([5, -2, 4, 1], [3]), ([0.5, 1.5, -1], [2, 0, 1, 4])]\n"
      "checks([(f'conv_full({x}, {h})  vs  np.convolve', conv_full(x, h), list(np.convolve(x, h))) for x, h in pairs])"),
 md("## Picture"),
 code("x, h = [1, 2, 3], [1, 2]\nfig, ax = plt.subplots(1, 4, figsize=(16, 3.6))\n"
      "stem_plot(ax[0], x, 'x[n]', 'C0')\nstem_plot(ax[1], h, 'h[n]', 'C1')\n"
      "stem_plot(ax[2], conv_full(x, h), 'conv_full(x, h)  →  length 4', 'C3')\n"
      "stem_plot(ax[3], cross_corr_valid(x, h), 'cross_corr_valid(x, h)  →  length 2', 'C2')\n"
      "plt.tight_layout(); plt.show()"),
 md("## Summary\n\n"
    "- `conv_full` flips and slides: $[1,2,3] * [1,2] = [1,4,7,6]$, length $3+2-1 = 4$.\n"
    "- `cross_corr_valid` slides without flipping, valid positions only: $[5, 8]$, length $3-2+1 = 2$.\n"
    "- `conv_full` matches `numpy.convolve` on every test pair."),
]

# ======================================================================
NB["Q2_DTFT"] = [
 head(2, "Fourier Transform of a Sequence and Convolution Properties", "Topic 3 (DTFT) and Topic 2 (convolution properties)",
      ["dtft", "magnitude_phase"]),
 md("## The idea\n\n"
    "The DTFT turns a finite list into a function of frequency:\n\n"
    "$$X(\\Omega) = \\sum_n x[n]\\,e^{-j\\Omega n}, \\qquad e^{-j\\Omega n} = \\cos(\\Omega n) - j\\sin(\\Omega n)$$\n\n"
    "Each term is an arrow of length $x[n]$ turned by $-\\Omega n$; $X(\\Omega)$ is the sum of the arrows. "
    "Convolution in time becomes multiplication in frequency: $Y = X \\cdot H$."),
 code(SETUP),
 md("## (a) `dtft(x, omega)` and (b) `magnitude_phase(z)`"),
 code("show_code(dtft, magnitude_phase)"),
 md("## (c) $x = [1, 2, 1]$ at $\\Omega = 0,\\ \\pi/2,\\ \\pi$"),
 code("x = [1, 2, 1]\nrows = []\nfor name, w in [('0', 0), ('π/2', math.pi / 2), ('π', math.pi)]:\n"
      "    X = dtft(x, w)\n    mag, ph = magnitude_phase(X)\n"
      "    rows.append([name, f'{X.real:+.4f} {X.imag:+.4f}j', f'{mag:.4f}', f'{ph:.1f}°' if mag > 1e-12 else 'undefined (|X| = 0)'])\n"
      "table(['Ω', 'X(Ω)', '|X|', 'phase'], rows)"),
 md("By hand: $X(0) = 1 + 2 + 1 = 4$, $\\;X(\\pi/2) = 1 + 2(-j) + 1(-1) = -2j$, $\\;X(\\pi) = 1 - 2 + 1 = 0$."),
 code("checks([\n"
      "    ('dtft([1,2,1], 0)', dtft([1, 2, 1], 0), 4),\n"
      "    ('dtft([1,2,1], π/2)', dtft([1, 2, 1], math.pi / 2), -2j),\n"
      "    ('dtft([1,2,1], π)', dtft([1, 2, 1], math.pi), 0),\n"
      "    ('magnitude_phase(X(π/2))', magnitude_phase(dtft([1, 2, 1], math.pi / 2)), (2.0, -90.0)),\n"
      "])"),
 md("## (d) Convolution properties with $x = [1, 2, 3]$, $h = [1, 2]$"),
 code("x, h = [1, 2, 3], [1, 2]\ny = conv_full(x, h)\nw = math.pi / 2\n"
      "checks([\n"
      "    ('y = conv_full(x, h)', y, [1, 4, 7, 6]),\n"
      "    ('len(y) == N + M − 1', len(y), len(x) + len(h) - 1),\n"
      "    ('sum(y) == sum(x) · sum(h)', sum(y), sum(x) * sum(h)),\n"
      "    ('|DTFT(y) − DTFT(x)·DTFT(h)| < 1e-9 at π/2', abs(dtft(y, w) - dtft(x, w) * dtft(h, w)) < 1e-9, True),\n"
      "])"),
 md("## Picture: magnitude and phase of $x = [1, 2, 1]$"),
 code("W = np.linspace(-np.pi, np.pi, 600)\nX = np.array([dtft([1, 2, 1], w) for w in W])\n"
      "fig, ax = plt.subplots(1, 2, figsize=(15, 4))\nax[0].plot(W, np.abs(X), lw=2.5, color='C3'); ax[0].set_title('|X(Ω)|  (low-pass)')\n"
      "for name, w in [('0', 0), ('π/2', np.pi / 2), ('π', np.pi)]:\n"
      "    m = abs(dtft([1, 2, 1], w)); ax[0].plot(w, m, 'ko'); ax[0].annotate(f'Ω={name}: |X|={m:.0f}', (w, m), xytext=(6, 8), textcoords='offset points', fontsize=11)\n"
      "ax[1].plot(W, np.degrees(np.angle(X)), lw=2.5, color='C0'); ax[1].set_title('phase (degrees)')\n"
      "for a in ax:\n    a.set_xlabel('Ω'); a.set_xticks([-np.pi, -np.pi / 2, 0, np.pi / 2, np.pi], ['−π', '−π/2', '0', 'π/2', 'π'])\n"
      "plt.tight_layout(); plt.show()"),
 md("## Summary\n\n"
    "- $X(0) = 4$, $X(\\pi/2) = -2j$ ($|X| = 2$, phase $-90^\\circ$), $X(\\pi) = 0$: the signal is low-pass.\n"
    "- $y = [1,4,7,6]$: length $4 = 3 + 2 - 1$, and $\\sum y = 18 = 6 \\times 3$.\n"
    "- At $\\Omega = \\pi/2$ the DTFT of $y$ equals the DTFT of $x$ times the DTFT of $h$."),
]

# ======================================================================
NB["Q3_DAC_ADC"] = [
 head(3, "Digital-to-Analog and Analog-to-Digital Converters", "Topic 4 Part I (D/A) and Part III (A/D, digital ramp)",
      ["dac_output", "dac_step_from_reading", "full_scale", "ramp_adc"]),
 md("## The idea\n\n"
    "- **DAC:** output $= K \\times$ (decimal value of the bits), where $K$ is the step size.\n"
    "- **Full scale:** the largest output, when all $N$ bits are 1: $K(2^N - 1)$.\n"
    "- **Digital-ramp ADC:** a counter climbs one step $K$ per clock pulse until it reaches $V_A$. "
    "It needs $\\lceil V_A / K \\rceil$ steps, and the time is steps / clock frequency."),
 code(SETUP),
 md("## (a)–(c) The DAC functions"),
 code("show_code(dac_output, dac_step_from_reading, full_scale)"),
 md("**Worked:** $11101_2 = 16 + 8 + 4 + 0 + 1 = 29$, so the output is $0.5 \\times 29 = 14.5$ V. "
    "In reverse, $10100_2 = 20$ gave $10$ V, so $K = 10 / 20 = 0.5$ V."),
 code("bits = '11101'\nweights = [2 ** (len(bits) - 1 - i) for i in range(len(bits))]\n"
      "table(['bit'] + [f'b{len(bits) - 1 - i}' for i in range(len(bits))] + ['decimal', 'V_out (K = 0.5)'],\n"
      "      [['value'] + list(bits) + [int(bits, 2), dac_output(bits, 0.5)],\n"
      "       ['weight'] + weights + ['', ''],\n"
      "       ['bit × weight'] + [int(b) * w for b, w in zip(bits, weights)] + ['', '']])"),
 md("## (d) The digital-ramp ADC"),
 code("show_code(ramp_adc)"),
 code("VA, step, clock = 3.728, 0.01, 1e6\nsteps = math.ceil(round(VA / step, 9))\n"
      "table(['quantity', 'value'], [\n"
      "    ['VA / step', f'{VA} / {step} = {VA / step:.1f}'],\n"
      "    ['steps = ceil(VA / step)', steps],\n"
      "    ['10-bit result', format(steps, '010b')],\n"
      "    ['time = steps / clock', f'{steps} / 1 MHz = {steps / clock * 1e6:.0f} µs'],\n"
      "])"),
 md("## Test values from the PDF"),
 code("checks([\n"
      "    (\"dac_output('11101', 0.5)\", dac_output('11101', 0.5), 14.5),\n"
      "    (\"dac_step_from_reading('10100', 10)\", dac_step_from_reading('10100', 10), 0.5),\n"
      "    ('full_scale(10, 0.01)', full_scale(10, 0.01), 10.23),\n"
      "    ('ramp_adc(3.728, 0.01, 1e6)', ramp_adc(3.728, 0.01, 1e6), ('0101110101', 0.000373)),\n"
      "], tol=1e-9)"),
 md("## Pictures"),
 code("fig, ax = plt.subplots(1, 2, figsize=(16, 4.4))\n"
      "codes = [format(i, '05b') for i in range(32)]\n"
      "ax[0].step(range(32), [dac_output(c, 0.5) for c in codes], where='post', lw=2)\n"
      "ax[0].plot(29, 14.5, 'o', color='C3', ms=9); ax[0].annotate('11101 → 14.5 V', (29, 14.5), xytext=(-260, -22), textcoords='offset points', fontsize=12, fontweight='bold', arrowprops=dict(arrowstyle='->'))\n"
      "ax[0].axhline(full_scale(5, 0.5), color='C1', ls='--'); ax[0].text(0.5, 15.9, 'full scale = 15.5 V', color='C1'); ax[0].set_ylim(0, 17.5)\n"
      "ax[0].set_title('5-bit DAC staircase, K = 0.5 V'); ax[0].set_xlabel('input code (decimal)'); ax[0].set_ylabel('V_out (V)')\n"
      "bits, t = ramp_adc(3.728, 0.01, 1e6); n = int(bits, 2)\n"
      "ax[1].step(range(n + 1), [k * 0.01 for k in range(n + 1)], where='post', lw=2, label='internal DAC ramp')\n"
      "ax[1].axhline(3.728, color='C3', ls='--', lw=2, label='VA = 3.728 V')\n"
      "ax[1].plot(n, n * 0.01, 'o', color='C3', ms=9); ax[1].annotate(f'stops at {n} pulses\\n{bits}, {t * 1e6:.0f} µs', (n, n * 0.01), xytext=(-340, -30), textcoords='offset points', fontsize=12, fontweight='bold', arrowprops=dict(arrowstyle='->'))\n"
      "ax[1].set_ylim(0, 4.4); ax[1].set_title('Digital-ramp ADC'); ax[1].set_xlabel('clock pulses'); ax[1].set_ylabel('volts'); ax[1].legend(loc='lower right')\n"
      "plt.tight_layout(); plt.show()"),
 md("## Summary\n\n"
    "- $11101 \\to 14.5$ V, $K$ from $10100 \\to 10$ V is $0.5$ V, full scale of 10 bits with $K = 0.01$ is $10.23$ V.\n"
    "- The ramp ADC needs $\\lceil 372.8 \\rceil = 373$ steps $= 0101110101$, taking $373\\ \\mu s$ at 1 MHz."),
]

# ======================================================================
NB["Q4_CNN_StepResponse"] = [
 head(4, "CNN Output Length and the Continuous-Time Step Response", "Topic 5 Part II (Conv1D) and Topic 2 Part I (step response)",
      ["conv1d_out_len", "receptive_field", "receptive_time_ms", "step_response"]),
 md("## The idea\n\n"
    "$$L_{out} = \\left\\lfloor \\frac{L + 2P - (D(K-1)+1)}{S} \\right\\rfloor + 1, \\qquad R = 1 + \\sum (K - 1)$$\n\n"
    "For $h(t) = e^{-at}u(t)$ the step response is the area under $h$ from $0$ to $t$:\n\n"
    "$$y(t) = \\int_0^t e^{-a\\tau}\\,d\\tau = \\frac{1 - e^{-at}}{a}, \\quad t \\ge 0, \\qquad y(t) = 0 \\text{ for } t < 0$$"),
 code(SETUP),
 md("## (a) `conv1d_out_len`"),
 code("show_code(conv1d_out_len)"),
 code("rows = []\nfor L, K, P, S, D in [(1000, 9, 4, 2, 1), (7, 3, 1, 1, 1), (7, 3, 0, 1, 2)]:\n"
      "    eff = D * (K - 1) + 1\n"
      "    rows.append([f'L={L}, K={K}, P={P}, S={S}, D={D}', eff, f'⌊({L} + {2 * P} − {eff}) / {S}⌋ + 1', conv1d_out_len(L, K, P, S, D)])\n"
      "table(['case', 'effective width', 'formula', 'L_out'], rows)"),
 md("## (b) `receptive_field` and (c) `receptive_time_ms`"),
 code("show_code(receptive_field, receptive_time_ms)"),
 code("R = receptive_field([5, 5])\n"
      "table(['quantity', 'value'], [['R = 1 + (5 − 1) + (5 − 1)', R], ['time = (R − 1) / fs', f'({R} − 1) / 2000 s = {receptive_time_ms(R, 2000):.1f} ms']])"),
 md("## (d) `step_response`"),
 code("show_code(step_response)"),
 code("table(['t', 'y(t) for a = 2'], [[t, f'{step_response(t, 2):.4f}'] for t in [-1, 0, 0.5, 1, 2, 5]])"),
 md("## Test values from the PDF"),
 code("checks([\n"
      "    ('conv1d_out_len(1000, 9, P=4, S=2, D=1)', conv1d_out_len(1000, 9, P=4, S=2, D=1), 500),\n"
      "    ('conv1d_out_len(7, 3, P=1)', conv1d_out_len(7, 3, P=1), 7),\n"
      "    ('conv1d_out_len(7, 3, D=2)', conv1d_out_len(7, 3, D=2), 3),\n"
      "    ('receptive_field([5, 5])', receptive_field([5, 5]), 9),\n"
      "    ('receptive_time_ms(9, 2000)', receptive_time_ms(9, 2000), 4.0),\n"
      "    ('step_response(1, 2)', round(step_response(1, 2), 4), 0.4323),\n"
      "])"),
 md("## Picture: step response"),
 code("t = np.linspace(-1, 4, 500)\nfig, ax = plt.subplots(figsize=(12, 4.6))\n"
      "for a, c in [(0.5, 'C7'), (1, 'C9'), (4, 'C2')]:\n    ax.plot(t, [step_response(v, a) for v in t], color=c, lw=1.5, alpha=0.6, label=f'a = {a}')\n"
      "ax.plot(t, [step_response(v, 2) for v in t], color='C3', lw=3, label='a = 2')\n"
      "ax.axhline(0.5, color='C3', ls='--'); ax.text(3.0, 0.52, 'final value 1/a = 0.5', color='C3')\n"
      "ax.plot(1, step_response(1, 2), 'ko', ms=8); ax.annotate('y(1) = 0.4323', (1, step_response(1, 2)), xytext=(10, -22), textcoords='offset points', fontsize=12, fontweight='bold')\n"
      "ax.set_xlabel('t'); ax.set_ylabel('y(t)'); ax.set_title('Step response of e^(−at)u(t): rises and settles at 1/a'); ax.legend(loc='upper left')\n"
      "plt.show()"),
 md("## Summary\n\n"
    "- Output lengths: 500, 7 and 3.\n"
    "- Two layers with $K = 5$ see $R = 9$ samples, which is $4$ ms at $2$ kHz.\n"
    "- $y(1) = (1 - e^{-2})/2 = 0.4323$, and the response settles at $1/a$."),
]

# ======================================================================
NB["Q5_Laplacian_L4"] = [
 head(5, "Laplacian Edge Filter (4 Neighbours)", "Topic 2 (2D convolution) and Topic 5 (CNN Conv2D)",
      ["laplacian_filter", "impulse_image"]),
 md("## The idea\n\n"
    "$$L_4 = \\begin{bmatrix} 0 & 1 & 0 \\\\ 1 & -4 & 1 \\\\ 0 & 1 & 0 \\end{bmatrix}$$\n\n"
    "The kernel compares each pixel with its four neighbours. Its weights add up to 0, so flat areas give 0 "
    "and only edges respond. Like a CNN, we slide it **without flipping** and keep valid positions only."),
 code(SETUP),
 md("## (a) `laplacian_filter(image, kernel)` and (b) the output size"),
 code("show_code(laplacian_filter)"),
 md("Two loops over the output, two loops over the kernel. A 5×5 image with a 3×3 kernel gives "
    "$(5 - 3 + 1) \\times (5 - 3 + 1) = 3 \\times 3$."),
 md("## (c) The 5×5 impulse image"),
 code("show_code(impulse_image)\nimg = impulse_image()\nfor row in img:\n    print(row)"),
 md("## (d) The output is exactly $L_4$"),
 code("out = laplacian_filter(img, L4)\nfor row in out:\n    print(row)\nchecks([('laplacian_filter(impulse_image(), L4)', out, L4)])"),
 md("## Test values from the PDF"),
 code("checks([\n"
      "    ('laplacian_filter([[0,1,0],[1,5,1],[0,1,0]], L4)', laplacian_filter([[0, 1, 0], [1, 5, 1], [0, 1, 0]], L4), [[-16]]),\n"
      "    ('laplacian_filter(all 7s, L4)', laplacian_filter([[7] * 3 for _ in range(3)], L4), [[0]]),\n"
      "])"),
 md("By hand: $4 \\times (1 \\cdot 1) + 5 \\times (-4) = 4 - 20 = -16$, and for all 7s: $7(1 + 1 + 1 + 1 - 4) = 0$."),
 md("## (e) Why is the centre value −4?\n\n"
    "> When the kernel is centred on the single 1, that pixel is multiplied by the kernel's centre weight $-4$, "
    "and all four neighbours are 0, so the sum is $-4$."),
 md("## Picture"),
 code("fig, ax = plt.subplots(1, 3, figsize=(15, 4.4))\n"
      "grid_plot(ax[0], img, '5×5 impulse image', cmap='Greys', vmax=1, box=(1, 1, 3))\n"
      "grid_plot(ax[1], L4, 'kernel L4')\n"
      "grid_plot(ax[2], out, '3×3 output = L4')\n"
      "plt.tight_layout(); plt.show()"),
 md("## Summary\n\n"
    "- The impulse response of the filter is the kernel itself: the output equals $L_4$.\n"
    "- Flat areas give 0; the test image gives $-16$."),
]

# ======================================================================
NB["Q6_Laplacian_L8"] = [
 head(6, "Laplacian Edge Filter (8 Neighbours) and Comparison", "Topic 2 (2D convolution) and Topic 5 (stride, output size)",
      ["laplacian_filter", "output_size", "total_abs"]),
 md("## The idea\n\n"
    "$$L_8 = \\begin{bmatrix} 1 & 1 & 1 \\\\ 1 & -8 & 1 \\\\ 1 & 1 & 1 \\end{bmatrix}, \\qquad "
    "\\text{output size} = \\left\\lfloor \\frac{H - K}{S} \\right\\rfloor + 1$$\n\n"
    "$L_8$ also compares with the diagonal neighbours, so it reacts to diagonal edges too."),
 code(SETUP),
 md("## (a) Run `laplacian_filter` on the same impulse image with $L_8$"),
 code("img = impulse_image()\nout8 = laplacian_filter(img, L8)\nfor row in out8:\n    print(row)"),
 md("## (b) The 3×3 output\n\n"
    "> Every value except the centre is 1: at each of those positions the single 1 falls under one of the eight "
    "outer kernel weights, and all of them equal 1. At the centre it falls under $-8$."),
 code("checks([('laplacian_filter(impulse_image(), L8)', out8, L8)])"),
 md("## (c) `output_size(H, K, S)` and (d) checks"),
 code("show_code(output_size)"),
 code("checks([\n    ('output_size(5, 3, 1)', output_size(5, 3, 1), 3),\n    ('output_size(7, 3, 2)', output_size(7, 3, 2), 3),\n])"),
 md("By hand: $\\lfloor (5 - 3)/1 \\rfloor + 1 = 3$ and $\\lfloor (7 - 3)/2 \\rfloor + 1 = 3$."),
 md("## (e) Compare $L_4$ and $L_8$"),
 code("show_code(total_abs)\nout4 = laplacian_filter(img, L4)\n"
      "table(['kernel', 'output', 'total |response|'], [['L4', out4, total_abs(out4)], ['L8', out8, total_abs(out8)]])\n"
      "print('L8 is larger by', total_abs(out8) - total_abs(out4), f'({total_abs(out8) // total_abs(out4)}× as large)')"),
 md("> **Answer:** $L_8$ gives the larger total absolute response: $16$ versus $8$, so it is larger by **8** (twice as large)."),
 md("## Picture"),
 code("fig, ax = plt.subplots(1, 2, figsize=(11, 4.6))\n"
      "grid_plot(ax[0], out4, f'L4 output: total |response| = {total_abs(out4)}', vmax=8)\n"
      "grid_plot(ax[1], out8, f'L8 output: total |response| = {total_abs(out8)}', vmax=8)\n"
      "plt.tight_layout(); plt.show()"),
 md("## Summary\n\n"
    "- With $L_8$ the output equals $L_8$; every outer value is 1.\n"
    "- `output_size(5, 3, 1)` and `output_size(7, 3, 2)` are both 3.\n"
    "- $L_8$ responds twice as strongly as $L_4$: $16$ versus $8$."),
]

# ======================================================================
NB["Q7_Conv2D_ReLU"] = [
 head(7, "2D CNN Layer on an Image with ReLU", "Topic 5 Part III (Conv2D) and Part IV (ReLU, parameter count)",
      ["conv2d_relu", "conv2d_params"]),
 md("## The idea\n\n"
    "$$z = \\sum (\\text{window} \\times \\text{kernel}) + b, \\qquad \\text{ReLU}(z) = \\max(0, z)$$\n\n"
    "$$\\text{parameters} = C_{out} \\times C_{in} \\times K \\times K + C_{out}$$\n\n"
    "The kernel $[1\\ 0\\ -1]$ on every row subtracts the right column from the left column: a vertical-edge detector."),
 code(SETUP),
 md("## (a) `conv2d_relu(image, kernel, bias)`"),
 code("show_code(relu, conv2d, conv2d_relu)"),
 md("## (b) Run it on the 4×4 image, bias 0"),
 code("image = [[1, 2, 0, 1], [0, 1, 3, 1], [2, 0, 1, 0], [1, 1, 0, 2]]\nkernel = [[1, 0, -1]] * 3\n"
      "z = conv2d(image, kernel, 0)\nrows = []\nfor r in range(2):\n    for c in range(2):\n"
      "        win = [row[c:c + 3] for row in image[r:r + 3]]\n"
      "        rows.append([f'({r}, {c})', ' + '.join(f'({w[0]} − {w[2]})' for w in win), z[r][c], relu(z[r][c])])\n"
      "table(['window', 'left − right, row by row', 'z (before ReLU)', 'ReLU(z)'], rows)"),
 md("## (c) Output before and after ReLU"),
 code("checks([\n"
      "    ('conv2d(image, kernel, 0)   (before ReLU)', conv2d(image, kernel, 0), [[-1, 1], [-1, -1]]),\n"
      "    ('conv2d_relu(image, kernel, 0)   (after ReLU)', conv2d_relu(image, kernel, 0), [[0, 1], [0, 0]]),\n"
      "])"),
 md("## (d) `conv2d_params(C_in, C_out, K)` and (e) $C_{in} = 3$, $C_{out} = 10$, $K = 3$"),
 code("show_code(conv2d_params)"),
 md("By hand: $10 \\times 3 \\times 3 \\times 3 = 270$ weights, plus $10$ biases $= 280$."),
 code("checks([('conv2d_params(3, 10, 3)', conv2d_params(3, 10, 3), 280)])"),
 md("## Picture"),
 code("fig, ax = plt.subplots(1, 4, figsize=(18, 4.4))\n"
      "grid_plot(ax[0], image, 'image (first window)', cmap='Greys', vmax=4, box=(0, 0, 3))\n"
      "grid_plot(ax[1], kernel, 'kernel')\n"
      "grid_plot(ax[2], conv2d(image, kernel, 0), 'before ReLU', vmax=2)\n"
      "grid_plot(ax[3], conv2d_relu(image, kernel, 0), 'after ReLU', vmax=2)\n"
      "plt.tight_layout(); plt.show()"),
 md("## Summary\n\n"
    "- Before ReLU the output is $\\begin{bmatrix}-1 & 1\\\\ -1 & -1\\end{bmatrix}$; after ReLU it is "
    "$\\begin{bmatrix}0 & 1\\\\ 0 & 0\\end{bmatrix}$.\n"
    "- A layer with $C_{in} = 3$, $C_{out} = 10$, $K = 3$ has $280$ parameters."),
]

os.makedirs(os.path.join(ROOT, "notebooks"), exist_ok=True)
for fname, cells in NB.items():
    nb = nbf.v4.new_notebook()
    nb.cells = [nbf.v4.new_markdown_cell(s) if t == "md" else nbf.v4.new_code_cell(s) for t, s in cells]
    nb.metadata["kernelspec"] = {"name": "python3", "display_name": "Python 3", "language": "python"}
    nbf.write(nb, os.path.join(ROOT, "notebooks", fname + ".ipynb"))
print("built assignment.py and", len(NB), "notebooks")
