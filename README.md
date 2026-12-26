# Signals Lab — Signals and Systems, visually

An interactive study site for a **Signals and Systems** course, with explanations in Egyptian Arabic, plus the course's Python coding project (Q1–Q7).

**Live site:** https://university-projectz.github.io/signals-and-systems-visual/web/

<p align="center">
  <img src="docs/demo.gif" alt="Demo: each lesson animates step by step, with a caption explaining every step" width="100%">
</p>

## How the site works

Each lesson is a step-by-step story. **The explanation is on the right; the drawing on the left stays in view and animates to match each step.** Scroll through the steps, or press *Play* and it walks through them on its own.

Every lesson also has:

- **Sheet problems, solved step by step.** Each equation is written line by line, like on a whiteboard, and revealed one step at a time.
- **Try it yourself.** An interactive lab where you change the numbers with sliders.
- **Watch out.** The mistakes that come up most in exams.
- **Quick quiz.** Short questions, each with an explained answer.

There is also a **mock exam** that mixes questions from all topics, and a printable **formula sheet**.

| | |
|---|---|
| <img src="docs/screenshots/ramps.jpg" alt="Building g(t) from shifted ramps" width="420"> | <img src="docs/screenshots/mobile.jpg" alt="The site on a phone" width="200"> |

## Topics

| Topic | Lessons |
|---|---|
| 1. Signals and transformations | Shift / reverse / scale and zero regions; even and odd parts |
| 2. LTI systems and convolution | u, δ and r; discrete convolution; continuous convolution; LTI properties (causality, stability) |
| 3. Fourier transform | Continuous-time Fourier transform; DTFT |
| 4. DAC and ADC | DAC (bit weights, resolution, full scale); ramp ADC (counting, conversion time, error) |
| 5. CNN applications | Conv1D and pooling; receptive field and parameter count; Conv2D and ReLU |

Examples come from the section sheets and the course project. The numbers were checked against the sheet model answers and against `tests/test_all.py`.

## Running the site

The site is plain HTML and JavaScript: no build step and nothing to install.

- **Simplest:** open `web/index.html` in any browser.
- **Or serve it locally:**

```bash
python -m http.server 8000 --directory web
```

then open <http://localhost:8000>.

> The first load needs an internet connection for the fonts and [KaTeX](https://katex.org), which typesets the equations. The animations themselves run entirely in the browser.

### Publishing on GitHub Pages

1. In the repository, go to **Settings → Pages**.
2. Under **Source**, choose **Deploy from a branch**, branch `main`, folder `/ (root)`.
3. After a minute the site is live at
   https://university-projectz.github.io/signals-and-systems-visual/web/

## Python project (Q1–Q7)

```
signals-and-systems-visual/
├── assignment.py        ← single submission file (as the PDF requires): all functions and tests
├── src/                 ← the same code split into one module per question
│   ├── q1_convolution.py      conv_full, cross_corr_valid
│   ├── q2_dtft.py             dtft, magnitude_phase
│   ├── q3_converters.py       dac_output, dac_step_from_reading, full_scale, ramp_adc
│   ├── q4_cnn_step.py         conv1d_out_len, receptive_field, receptive_time_ms, step_response
│   ├── q5_q6_laplacian.py     laplacian_filter, output_size, L4, L8
│   └── q7_conv2d_relu.py      conv2d_relu, conv2d_params
├── notebooks/           ← one notebook per question: explanation, results and plots
│   └── helpers.py             tables, code listings and plots used by the notebooks
├── tests/test_all.py    ← checks every test value given in the PDF
├── tools/build.py       ← generates assignment.py and the notebooks from src/
├── web/                 ← the study site
│   ├── index.html
│   ├── style.css
│   ├── content.js       ← lesson text: sheet solutions, pitfalls, quizzes, formula sheet
│   ├── stories.js       ← step-by-step explanations and what the drawing does at each step
│   ├── scenes.js        ← the animated drawings
│   └── app.js           ← navigation, interactive labs, mock exam
├── docs/                ← demo GIF and screenshots used in this README
└── LICENSE              ← Apache-2.0
```

### Running it

```bash
pip install numpy matplotlib jupyter
python assignment.py          # runs all tests
python tests/test_all.py
jupyter notebook notebooks/
```

After changing anything in `src/`, run `python tools/build.py` to regenerate `assignment.py`.

## Course

This project was made for the **Signals and Systems** course, taught by **Dr. Mahmoud Shawky**, with teaching assistants **Eng. Ramez Yousri**, **Eng. Ahmed Meaqial** and **Eng. Hagar Saleh**.

## Authors

- [Jana Hany](https://github.com/jana-h-any)
- [Mina Wagih](https://github.com/MinaWagihz)
- [Amr Alaa](https://github.com/Amor296)
- Ranim Gamal
- Haneen Ahmed
