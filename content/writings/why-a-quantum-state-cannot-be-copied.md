---
title: "Why a quantum state cannot be copied"
date: 2026-09-20
subtitle: "The no-cloning theorem follows from linearity alone"
description: "A short derivation of the no-cloning theorem and why so much of quantum information theory turns out to be downstream of it."
---

The no-cloning theorem is usually presented as a surprise, which is odd, because
it follows from linearity in about four lines. The surprise is not that it is
true. The surprise is how much of quantum information theory turns out to be
downstream of it.

Suppose there existed a unitary \(U\) acting on a system together with a blank
register, such that for every state \(\ket{\psi} \in \Hil\),

\[ U\big(\ket{\psi} \otimes \ket{0}\big) = \ket{\psi} \otimes \ket{\psi}. \]

Take two states \(\ket{\psi}\) and \(\ket{\phi}\) and apply the machine to each.
Because \(U\) preserves inner products, we can compute \(\braket{\psi}{\phi}\)
in two ways and set the results equal:

\[ \braket{\psi}{\phi} = \big(\bra{\psi}\otimes\bra{0}\big) U^\dagger U \big(\ket{\phi}\otimes\ket{0}\big) = \big(\bra{\psi}\otimes\bra{\psi}\big)\big(\ket{\phi}\otimes\ket{\phi}\big) = \braket{\psi}{\phi}^{2} \quad\Longrightarrow\quad \braket{\psi}{\phi} \in \{0, 1\}. \]

So the two states are either identical or orthogonal. A cloner can exist for a
*known* orthonormal set — that is just classical copying wearing a different hat
— but not for arbitrary states. The universal copier is ruled out by linearity
alone. No measurement postulate, no uncertainty principle, no appeal to
relativity.

> The impossibility of cloning is why quantum key distribution works at all. An
> eavesdropper cannot take a copy of the channel and analyse it later at
> leisure. She has to interact, and interacting leaves a mark.

## The part that is actually surprising

What I find strange is not the theorem but the pressure it relieves. If you
could clone, you could measure a state in two incompatible bases, and from there
you could signal faster than light using entanglement.

Consider a maximally entangled pair,
\(\ket{\Phi^+} = \tfrac{1}{\sqrt{2}}\left(\ket{00} + \ket{11}\right)\).
Alice's reduced state is \(\tr_B \ketbra{\Phi^+}{\Phi^+} = \tfrac{1}{2}\id\)
regardless of what Bob does. That maximal ignorance is not a defect in the
formalism; it is precisely what prevents signalling.

Nielsen and Chuang make this point in chapter 12, though it took me three
readings to see why they placed it there rather than in the chapter on
entanglement. The answer, I think, is that no-cloning is a statement about
*channels*, not about states — and the channel formalism does not arrive until
chapter 8.

## A note on notation

Throughout this site, \(\ket{\cdot}\) and \(\bra{\cdot}\) are defined as site-wide
macros, so I can write `\ket{\psi}` rather than spelling out the delimiters. The
full list lives in `layouts/_markup/render-passthrough.html`. Adding a macro
there makes it available in every essay immediately.
