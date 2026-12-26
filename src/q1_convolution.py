"""Question 1 - Convolution and the CNN sliding kernel (Topics 2 & 5)."""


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
