---
title: "Linear algebra, in order"
date: 2026-08-14
subtitle: "What to read, in what sequence, and why"
---

This is the route I took, with the detours removed. It assumes school-level
algebra and nothing else. Expect six to nine months at a steady pace.

{{< path >}}
{{< step title="Introduction to Linear Algebra" by="Gilbert Strang" kind="Book" >}}
Start here even if it feels slow. Strang builds column-space intuition before
anything else, and that intuition is what makes the later abstraction survivable.
{{< /step >}}

{{< step title="Essence of Linear Algebra" by="3Blue1Brown" kind="Video" url="https://www.3blue1brown.com/topics/linear-algebra" >}}
Watch *after* Strang's first three chapters, not before. It confirms intuition
beautifully but does not build it — people who start here often find they cannot
compute anything.
{{< /step >}}

{{< step title="Linear Algebra Done Right" by="Sheldon Axler" kind="Book" >}}
The determinant-last approach. Harder, and worth it: this is where eigenvalues
stop being a recipe and start being a structural fact about operators.
{{< /step >}}

{{< step title="Matrix analysis, chapters 1–3" by="Horn & Johnson" kind="Reference" >}}
Not a read-through. Keep it for when you need the spectral theorem stated
precisely, which in quantum information happens constantly.
{{< /step >}}
{{< /path >}}

## Where this leads

By the end you should be able to read the statement
\(\rho = \sum_i \lambda_i \ketbra{v_i}{v_i}\) and know immediately why the
eigenvalues are real, non-negative, and sum to one. That is the entry
requirement for quantum information proper.
