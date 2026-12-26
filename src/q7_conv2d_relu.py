"""Question 7 - 2D CNN layer with ReLU and parameter count (Topic 5)."""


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
