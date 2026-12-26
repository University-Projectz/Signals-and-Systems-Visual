"""Question 4 - Conv1D output length and first-order step response (Topics 2 & 5)."""
import math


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
