"""Display helpers used by the notebooks: code listings, check tables and plots."""
import inspect

import matplotlib.pyplot as plt
from IPython.display import HTML, Code, display

GREEN, RED = "#1a7f37", "#cf222e"
CELL = "text-align:left;padding:6px 14px;border-bottom:1px solid #ddd"

plt.rcParams.update({
    "figure.dpi": 110, "font.size": 12, "axes.titlesize": 14, "axes.titleweight": "bold",
    "axes.grid": True, "grid.alpha": 0.3, "axes.spines.top": False, "axes.spines.right": False,
})


def show_code(*funcs):
    """Show the source code of each function with syntax highlighting."""
    for f in funcs:
        display(Code(inspect.getsource(f), language="python"))


def fmt(v):
    """Short, readable text for numbers, complex numbers, lists and tuples."""
    if isinstance(v, bool):
        return str(v)
    if isinstance(v, float):
        return f"{v:.6g}"
    if isinstance(v, complex):
        return f"{v.real:.4g} {v.imag:+.4g}j"
    if isinstance(v, (list, tuple)):
        inner = ", ".join(fmt(x) for x in v)
        return f"[{inner}]" if isinstance(v, list) else f"({inner})"
    return str(v)


def _same(got, exp, tol):
    if isinstance(exp, (list, tuple)) and isinstance(got, (list, tuple)):
        return len(got) == len(exp) and all(_same(g, e, tol) for g, e in zip(got, exp))
    if isinstance(exp, (int, float, complex)) and not isinstance(exp, bool) \
            and isinstance(got, (int, float, complex)) and not isinstance(got, bool):
        return abs(got - exp) <= tol
    return got == exp


def checks(rows, tol=1e-6):
    """rows = [(what, got, expected), ...]  ->  table with a pass/fail mark per row."""
    head = "".join(f'<th style="{CELL}">{h}</th>' for h in ["Test", "Expected", "Got", ""])
    body, all_ok = [], True
    for what, got, exp in rows:
        ok = _same(got, exp, tol)
        all_ok &= ok
        mark = f'<b style="color:{GREEN if ok else RED}">{"✔ pass" if ok else "✘ fail"}</b>'
        body.append(f'<tr><td style="{CELL}"><code>{what}</code></td><td style="{CELL}">{fmt(exp)}</td>'
                    f'<td style="{CELL}">{fmt(got)}</td><td style="{CELL}">{mark}</td></tr>')
    summary = (f'<p style="font-size:16px;font-weight:bold;color:{GREEN if all_ok else RED}">'
               f'{"All " + str(len(rows)) + " checks passed ✔" if all_ok else "Some checks failed ✘"}</p>')
    display(HTML(f'<table style="font-size:15px;border-collapse:collapse"><tr>{head}</tr>{"".join(body)}</table>{summary}'))


def table(headers, rows):
    """Plain table for worked steps."""
    head = "".join(f'<th style="{CELL}">{h}</th>' for h in headers)
    body = "".join("<tr>" + "".join(f'<td style="{CELL}">{fmt(c) if not isinstance(c, str) else c}</td>' for c in r) + "</tr>" for r in rows)
    display(HTML(f'<table style="font-size:15px;border-collapse:collapse"><tr>{head}</tr>{body}</table>'))


def stem_plot(ax, values, title, color="C0", start=0):
    """Stem plot with every value written above its sample."""
    n = list(range(start, start + len(values)))
    ax.stem(n, values, linefmt=color, markerfmt=color + "o", basefmt="k-")
    for i, v in zip(n, values):
        ax.annotate(fmt(v), (i, v), textcoords="offset points", xytext=(0, 8 if v >= 0 else -16),
                    ha="center", fontsize=11, fontweight="bold")
    ax.set_xticks(n)
    ax.set_xlabel("n")
    ax.set_title(title)
    lo, hi = min(0, min(values)), max(0, max(values))
    pad = (hi - lo) * 0.25 or 1
    ax.set_ylim(lo - pad, hi + pad)


def grid_plot(ax, m, title, cmap="coolwarm", vmax=None, box=None):
    """2D grid with every value written in its cell. box=(row, col, size) outlines a window."""
    vmax = vmax or max(1, max(abs(v) for row in m for v in row))
    ax.imshow(m, cmap=cmap, vmin=-vmax if cmap == "coolwarm" else 0, vmax=vmax)
    for i, row in enumerate(m):
        for j, v in enumerate(row):
            ax.text(j, i, fmt(v), ha="center", va="center", fontsize=13, fontweight="bold")
    ax.set_xticks(range(len(m[0])))
    ax.set_yticks(range(len(m)))
    ax.grid(False)
    ax.set_title(title)
    if box:
        r, c, k = box
        ax.add_patch(plt.Rectangle((c - 0.5, r - 0.5), k, k, fill=False, ec="orange", lw=3))
