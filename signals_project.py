import numpy as np
#Q(1)
# a)  Calculate the full discrete convolution of two signals.

def conv_full(x, h):
    result = [0] * (len(x) + len(h) - 1)

    for i in range(len(result)):
        for k in range(len(h)):
            j = i - k

            if 0 <= j < len(x):
                result[i] += x[j] * h[k]

    return result
    
# b) Calculate valid cross-correlation without flipping the kernel.

def cross_corr_valid(x, w):
    result = []

    for i in range(len(x) - len(w) + 1):
        total = 0

        for j in range(len(w)):
            total += x[i + j] * w[j]

        result.append(total)

    return result    
            
# test q1  
print(conv_full([1, 2, 3], [1, 2]))
print(cross_corr_valid([1, 2, 3], [1, 2]))
print("NumPy Convolution:", np.convolve([1, 2, 3], [1, 2]))


#q2
#a)
# Calculate the DTFT of a signal at a specific frequency.
def dtft(x, omega):
    result = 0

    for n in range(len(x)):
        result += x[n] * np.exp(-1j * omega * n)

    return result
    
#b)    
# Calculate the magnitude and phase of a complex number.
def magnitude_phase(z):
    magnitude = np.abs(z)
    phase = np.angle(z, deg=True)

    return magnitude, phase    

# Test q2 
#c)
x = [1, 2, 1]
frequencies = [0, np.pi / 2, np.pi]

for omega in frequencies:
    X = dtft(x, omega)
    magnitude, phase = magnitude_phase(X)

    print("Omega:", omega)
    print("X(Omega):", X)
    print("Magnitude:", magnitude)
    print("Phase:", phase)
    print("----------------")        
    
#d)
# Test the convolution properties using DTFT.

x = [1, 2, 3]
h = [1, 2]

y = conv_full(x, h)

# Check output length
print("Output:", y)
print("Length Check:", len(y) == len(x) + len(h) - 1)

# Check sum property
print("Sum of y:", sum(y))
print("Sum of x * Sum of h:", sum(x) * sum(h))

# Check DTFT convolution property
omega = np.pi / 2

Y = dtft(y, omega)
X = dtft(x, omega)
H = dtft(h, omega)

print("DTFT Check:", abs(Y - X * H) < 1e-9)   

 
#Q 3
#a
## Convert binary input into analog output.
def dac_output(bits, K):
    decimal_value = int(bits, 2)
    return K * decimal_value   
    
#b
# Calculate the DAC step size from a given reading.
def dac_step_from_reading(bits, output):
    decimal_value = int(bits, 2)
    return output / decimal_value      
    
#c    
# Calculate the full-scale DAC output.
def full_scale(N, K):
    return K * (2**N - 1)
    
#d
# Simulate a digital-ramp ADC conversion.
def ramp_adc(VA, step, clock_hz):
    steps = int(np.ceil(VA / step))

    binary_string = format(steps, "010b")

    time_seconds = steps / clock_hz

    return binary_string, time_seconds
    
#test q3
print(dac_output("11101", 0.5))

print(dac_step_from_reading("10100", 10))

print(full_scale(10, 0.01))

print(ramp_adc(3.728, 0.01, 1e6))


#q4
#a
# Calculate the output length of a 1D convolution.
def conv1d_out_len(L, K, P=0, S=1, D=1):
    effective_width = D * (K - 1) + 1

    output_length = (L + 2 * P - effective_width) // S + 1

    return output_length
    
#b
# Calculate the receptive field of stacked stride-1 layers.
def receptive_field(kernel_sizes):
    R = 1

    for K in kernel_sizes:
        R += K - 1

    return R
    
#c
# Calculate the receptive field duration in milliseconds.
def receptive_time_ms(R, fs):
    return ((R - 1) / fs) * 1000
    
#d
# Calculate the step response of a first-order system.
def step_response(t, a):
    if t < 0:
        return 0

    return (1 - np.exp(-a * t)) / a
    
#test 
print(conv1d_out_len(1000, 9, P=4, S=2, D=1))
print(conv1d_out_len(7, 3, P=1))
print(conv1d_out_len(7, 3, D=2))

print(receptive_field([5, 5]))
print(receptive_time_ms(9, 2000))

print(step_response(1, 2))
print(step_response(-1, 2))                                                
#q5 
#a
# Apply a 2D Laplacian filter using valid cross-correlation.
def laplacian_filter(image, kernel):
    H = len(image)
    W = len(image[0])
    
#kernal size (3×3)
    KH = len(kernel)
    KW = len(kernel[0]) 

    output = []

    for i in range(H - KH + 1):
        row = []

        for j in range(W - KW + 1):
            total = 0

            for m in range(KH):
                for n in range(KW):
                    total += image[i + m][j + n] * kernel[m][n]

            row.append(total)

        output.append(row)

    return output
    
#test
image = [
    [0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0],
    [0, 0, 1, 0, 0],
    [0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0]
]

L4 = [
    [0,  1, 0],
    [1, -4, 1],
    [0,  1, 0]
]

output = laplacian_filter(image, L4)

for row in output:
    print(row)     
 
#(e) Write one sentence explaining why the centre value is −4.

print("The centre value is −4 because the centre pixel is multiplied by −4 in the Laplacian kernel, while its four neighbours are multiplied by 1.")
#q6   
#
L8 = [
    [1,  1, 1],
    [1, -8, 1],
    [1,  1, 1]
]

output = laplacian_filter(image, L8)

for row in output:
    print(row)
#why center =1
print("Every value except the centre is 1 because each output position overlaps the single centre pixel (value 1) with a neighbour position in the 8-neighbour kernel, where the kernel value is 1.")       

#c
# Calculate the output size of a valid 2D convolution.
def output_size(H, K, S):
    return (H - K) // S + 1
    
#test output size   
print(output_size(5, 3, 1))
print(output_size(7, 3, 2))                                                                     
# Compare the total absolute responses of L4 and L8.

output_L4 = laplacian_filter(image, L4)
output_L8 = laplacian_filter(image, L8)

total_L4 = sum(abs(value) for row in output_L4 for value in row)
total_L8 = sum(abs(value) for row in output_L8 for value in row)

largest = max(total_L4, total_L8)
difference = abs(total_L4 - total_L8)

print("L4" if largest == total_L4 else "L8", "is larger by", difference)

#q7

# Apply 2D cross-correlation and add bias.
def conv2d(image, kernel, bias):
    H = len(image)
    W = len(image[0])
    KH = len(kernel)
    KW = len(kernel[0])

    result = []

    for i in range(H - KH + 1):
        row = []

        for j in range(W - KW + 1):
            total = 0

            for m in range(KH):
                for n in range(KW):
                    total += image[i + m][j + n] * kernel[m][n]

            row.append(total + bias)

        result.append(row)

    return result


# Apply ReLU activation to a matrix.
def relu(matrix):
    return [
        [max(0, value) for value in row]
        for row in matrix
    ]
    
#b test on image 
image = [
    [1, 2, 0, 1],
    [0, 1, 3, 1],
    [2, 0, 1, 0],
    [1, 1, 0, 2]
]

kernel = [
    [1, 0, -1],
    [1, 0, -1],
    [1, 0, -1]
]
bias = 0

before = conv2d(image, kernel, 0)
after = relu(before)

print("Before ReLU:")
for row in before:
    print(row)

print("After ReLU:")
for row in after:
    print(row)
    
# Calculate the number of parameters in a CNN layer.
def conv2d_params(C_in, C_out, K):
    weights = C_out * C_in * K * K
    biases = C_out

    return weights + biases            

print(conv2d_params(3, 10, 3))        
    