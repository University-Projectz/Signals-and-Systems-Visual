"""Question 2 - DTFT of a sequence and convolution properties (Topics 2 & 3)."""
import math
import cmath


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
