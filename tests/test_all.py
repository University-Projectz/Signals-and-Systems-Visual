"""Checks every test value from the project PDF. Run: python tests/test_all.py"""
import math
import os
import sys

import numpy as np

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from src import *  # noqa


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
