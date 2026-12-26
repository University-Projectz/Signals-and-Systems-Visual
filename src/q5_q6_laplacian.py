"""Questions 5 & 6 - Laplacian edge filters (2D convolution, Topics 2 & 5)."""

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
