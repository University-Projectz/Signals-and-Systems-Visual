"""Question 3 - D/A and A/D converters (Topic 4)."""
import math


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
