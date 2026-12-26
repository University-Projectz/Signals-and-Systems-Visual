"""Signals and Systems - Python Coding Project (Questions 1-7)."""
import cmath
import math
import numpy as np


# ======================================================================
# q1_convolution
# ======================================================================
# Full discrete convolution: flip h, slide it over x, multiply and add.
# Output length is len(x) + len(h) - 1.
def conv_full(x, h):
    n_out = len(x) + len(h) - 1
    y = []
    for i in range(n_out):            # every output position
        total = 0
        for k in range(len(h)):       # every element of h
            if 0 <= i - k < len(x):   # only use x[i-k] when it exists
                total += x[i - k] * h[k]
        y.append(total)
    return y


# CNN-style cross-correlation: slide w WITHOUT flipping, valid positions only.
# Output length is len(x) - len(w) + 1.
def cross_corr_valid(x, w):
    n_out = len(x) - len(w) + 1
    y = []
    for i in range(n_out):
        total = 0
        for k in range(len(w)):
            total += x[i + k] * w[k]
        y.append(total)
    return y


# ======================================================================
# q2_dtft
# ======================================================================
# DTFT at one frequency: X(omega) = sum_n x[n] * e^(-j*omega*n).
def dtft(x, omega):
    total = 0
    for n in range(len(x)):
        total += x[n] * cmath.exp(-1j * omega * n)
    return total


# Return the magnitude |z| and the phase of z in degrees.
def magnitude_phase(z):
    mag = abs(z)
    phase_deg = math.degrees(math.atan2(z.imag, z.real)) if mag > 1e-12 else 0.0
    return mag, phase_deg


# ======================================================================
# q3_converters
# ======================================================================
# DAC output = K (step size) times the decimal value of the binary input.
def dac_output(bits, K):
    return K * int(bits, 2)


# Recover the step size K from one DAC reading: K = output / decimal value.
def dac_step_from_reading(bits, output):
    return output / int(bits, 2)


# Full-scale output of an N-bit DAC: K * (2^N - 1).
def full_scale(N, K):
    return K * (2 ** N - 1)


# Digital-ramp ADC: count steps until reaching VA; one step per clock pulse.
# Returns the 10-bit binary result and the conversion time in seconds.
def ramp_adc(VA, step, clock_hz):
    steps = math.ceil(round(VA / step, 9))   # round() removes float noise
    return format(steps, "010b"), steps / clock_hz


# ======================================================================
# q4_cnn_step
# ======================================================================
# Conv1D output length with padding P, stride S and dilation D.
def conv1d_out_len(L, K, P=0, S=1, D=1):
    effective = D * (K - 1) + 1
    return (L + 2 * P - effective) // S + 1


# Receptive field of stacked stride-1 layers: R = 1 + sum(K - 1).
def receptive_field(kernel_sizes):
    return 1 + sum(k - 1 for k in kernel_sizes)


# Receptive field converted to milliseconds at sampling rate fs.
def receptive_time_ms(R, fs):
    return (R - 1) / fs * 1000


# Step response of h(t) = e^(-a t) u(t): y(t) = (1 - e^(-a t)) / a, 0 for t < 0.
def step_response(t, a):
    if t < 0:
        return 0.0
    return (1 - math.exp(-a * t)) / a


# ======================================================================
# q5_q6_laplacian
# ======================================================================
L4 = [[0, 1, 0],
      [1, -4, 1],
      [0, 1, 0]]

L8 = [[1, 1, 1],
      [1, -8, 1],
      [1, 1, 1]]


# Build a 5x5 image of zeros with a single 1 in the centre (row 2, col 2).
def impulse_image(size=5):
    img = [[0] * size for _ in range(size)]
    img[size // 2][size // 2] = 1
    return img


# Slide a 3x3 kernel (no flip) over a 2D list; return the valid output.
# Output size is (H - 3 + 1) x (W - 3 + 1).
def laplacian_filter(image, kernel):
    H, W = len(image), len(image[0])
    K = len(kernel)
    out = []
    for r in range(H - K + 1):            # output rows
        row = []
        for c in range(W - K + 1):        # output columns
            total = 0
            for i in range(K):            # kernel rows
                for j in range(K):        # kernel columns
                    total += image[r + i][c + j] * kernel[i][j]
            row.append(total)
        out.append(row)
    return out


# Output length of one side for a valid convolution with stride S.
def output_size(H, K, S):
    return (H - K) // S + 1


# Sum of absolute values of a 2D list (total response strength).
def total_abs(matrix):
    return sum(abs(v) for row in matrix for v in row)


# ======================================================================
# q7_conv2d_relu
# ======================================================================
# ReLU: keep positive values, set negatives to 0.
def relu(z):
    return z if z > 0 else 0


# Valid 2D cross-correlation plus bias (no ReLU) - the "before ReLU" output.
def conv2d(image, kernel, bias=0):
    H, W = len(image), len(image[0])
    K = len(kernel)
    out = []
    for r in range(H - K + 1):
        row = []
        for c in range(W - K + 1):
            total = bias
            for i in range(K):
                for j in range(K):
                    total += image[r + i][c + j] * kernel[i][j]
            row.append(total)
        out.append(row)
    return out


# Valid 2D cross-correlation, add bias, then ReLU on every value.
def conv2d_relu(image, kernel, bias):
    return [[relu(v) for v in row] for row in conv2d(image, kernel, bias)]


# Parameters of one Conv2D layer: C_out*C_in*K*K weights + C_out biases.
def conv2d_params(C_in, C_out, K):
    return C_out * C_in * K * K + C_out


# ======================================================================
# Self-checks with the test values from the PDF
# ======================================================================
def close(a, b, tol=1e-6):
    return abs(a - b) < tol


def test_q1():
    assert conv_full([1, 2, 3], [1, 2]) == [1, 4, 7, 6]
    assert cross_corr_valid([1, 2, 3], [1, 2]) == [5, 8]
    assert cross_corr_valid([2, 1, 0, 3, 1, 2, 0], [1, 0, -1]) == [2, -2, -1, 1, 1]
    assert conv_full([2, 1, 0, 3], [1, -1, 2]) == list(np.convolve([2, 1, 0, 3], [1, -1, 2]))


def test_q2():
    x = [1, 2, 1]
    assert close(dtft(x, 0), 4)
    assert close(dtft(x, math.pi / 2), -2j)
    assert close(dtft(x, math.pi), 0)
    mag, ph = magnitude_phase(dtft(x, math.pi / 2))
    assert close(mag, 2) and close(ph, -90)
    xs, h = [1, 2, 3], [1, 2]
    y = conv_full(xs, h)
    assert y == [1, 4, 7, 6] and sum(y) == 18 == sum(xs) * sum(h)
    assert len(y) == len(xs) + len(h) - 1
    w = math.pi / 2
    assert abs(dtft(y, w) - dtft(xs, w) * dtft(h, w)) < 1e-9


def test_q3():
    assert close(dac_output("11101", 0.5), 14.5)
    assert close(dac_step_from_reading("10100", 10), 0.5)
    assert close(full_scale(10, 0.01), 10.23)
    bits, t = ramp_adc(3.728, 0.01, 1e6)
    assert bits == "0101110101" and close(t, 0.000373, 1e-12)


def test_q4():
    assert conv1d_out_len(1000, 9, P=4, S=2, D=1) == 500
    assert conv1d_out_len(7, 3, P=1) == 7
    assert conv1d_out_len(7, 3, D=2) == 3
    assert receptive_field([5, 5]) == 9
    assert close(receptive_time_ms(9, 2000), 4.0)
    assert close(step_response(1, 2), 0.4323, 1e-4)
    assert step_response(-1, 2) == 0


def test_q5():
    assert laplacian_filter(impulse_image(), L4) == L4
    assert laplacian_filter([[0, 1, 0], [1, 5, 1], [0, 1, 0]], L4) == [[-16]]
    assert laplacian_filter([[7] * 3 for _ in range(3)], L4) == [[0]]


def test_q6():
    assert laplacian_filter(impulse_image(), L8) == L8
    assert output_size(5, 3, 1) == 3 and output_size(7, 3, 2) == 3
    assert total_abs(L8) - total_abs(L4) == 8


def test_q7():
    img = [[1, 2, 0, 1], [0, 1, 3, 1], [2, 0, 1, 0], [1, 1, 0, 2]]
    k = [[1, 0, -1]] * 3
    assert conv2d(img, k, 0) == [[-1, 1], [-1, -1]]
    assert conv2d_relu(img, k, 0) == [[0, 1], [0, 0]]
    assert conv2d_params(3, 10, 3) == 280


if __name__ == "__main__":
    for name, fn in list(globals().items()):
        if name.startswith("test_"):
            fn()
            print(f"{name}: PASSED")
    print("All tests passed.")
