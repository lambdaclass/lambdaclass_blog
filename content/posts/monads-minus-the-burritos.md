+++
title = "Monads, minus the burritos: theories, algebras and machines"
date = 2026-12-30
path = "monads-minus-the-burritos"
slug = "monads-minus-the-burritos"
description = "What is a monad for a mathematician? Endofunctors, algebras, folds and coalgebras, worked out with lists, group actions and probability distributions: the bridge between our posts on category theory and Categorical Deep Learning."

[taxonomies]
tag = ["Math", "Functional Programming"]

[extra]
authors = ["LambdaClass"]
feature_image = "/images/2026/monads-minus-the-burritos/cover.jpg"
math = true
+++

In our previous post, [*Making sense of abstract nonsense*](https://blog.lambdaclass.com/making-sense-of-abstract-nonsense/), we met categories, functors, natural transformations and universal properties, and we left a promise along the way. An action of a group $G$, we said, can be described in a second way: "as an algebra for the recipe $G \\times \-$", and the square that defines an equivariant map "reappears there as an algebra homomorphism". In this post, we complete the details in that declaration; this post will also supply the last pieces of vocabulary we need for [Categorical Deep Learning](https://arxiv.org/abs/2402.15332) (Gavranović et al., ICML 2024), which builds neural network architectures out of three ideas from this one: monads, their algebras, and the coalgebras that describe machines.

Monads have a long history (and maybe a reputation). Programmers have written so many tutorials about them that in 2009 Brent Yorgey named the "monad tutorial fallacy": once you finally understand monads, you believe that the metaphor that made them click for you (say, that monads are like burritos) will make them click for everyone else. The other famous line comes from James Iry's *A Brief, Incomplete, and Mostly Wrong History of Programming Languages* (2009), in which Philip Wadler explains that "a monad is a monoid in the category of endofunctors, what's the problem?" The joke works because the sentence is true: it paraphrases Saunders Mac Lane's textbook. By the end of this post it will be a reasonable description, and we will not need a single burrito.

For a mathematician, a monad is a *theory*: a description of a kind of algebraic structure, such as monoids or group actions, that does not depend on how the structure is presented. An *algebra* for the monad is a *model* of the theory, a set where its operations can actually be carried out. "Theory" is meant literally: on sets, the algebraic theories of William Lawvere's 1963 thesis and the finitary monads are two descriptions of the same thing.

Historically, monads come from a field called algebraic topology: Roger Godement used them in 1958, in his book on sheaf theory, under the name of *construction fondamentale*; for a while they were also called standard constructions, or triples. In 1965 Samuel Eilenberg and John Moore introduced their algebras and, independently of Heinrich Kleisli, showed that every monad comes from a pair of adjoint functors. Two decades later, Eugenio Moggi noticed that monads describe "notions of computation", such as failure, nondeterminism or state, and Philip Wadler brought them into functional programming, the style in which programs are built by composing functions. From there they reached Haskell and, without the name, Rust, whose notation we will borrow.

Here is our plan. We combine endofunctors and monoids into monads, and find that several familiar structures (monoids, group actions, averages) are algebras for simple monads. Dropping the laws, we find recursion, and reversing the arrows, we find machines.

## Endofunctors: gently parametrizing objects with objects

Throughout this post we work in the category $\\mathbf\{Set\}$, whose objects are sets and whose morphisms are functions. An **endofunctor** of $\\mathbf\{Set\}$ is a functor from $\\mathbf\{Set\}$ to itself: it assigns to each set $X$ a set $F\(X\)$, and to each function $f \: X \\to Y$ a function $F\(f\) \: F\(X\) \\to F\(Y\)$, in such a way that identities and composition are preserved:

$$F\(\\mathrm\{id\}\_X\) \= \\mathrm\{id\}\_\{F\(X\)\}\, \\qquad F\(g \\circ f\) \= F\(g\) \\circ F\(f\)\.$$

As in the sentence we quoted from our previous post, we will also call an endofunctor a *recipe*, since it says how to build a new set out of $X$: the two equations above say that this parametrization is compatible with functions between the parametrizing objects.

For example, consider the List functor and for a set $X$ let $\\mathrm\{List\}\(X\)$ be the set of finite sequences of elements of $X$, the empty one included, and let $\\mathrm\{List\}\(f\)$ apply $f$ entry by entry:

$$\\mathrm\{List\}\(f\)\\big\(\[x\_1\, \\dots\, x\_k\]\\big\) \= \[f\(x\_1\)\, \\dots\, f\(x\_k\)\]\.$$

If $f$ squares a number, $\\mathrm\{List\}\(f\)$ sends $\[3\, 5\, 7\]$ to $\[9\, 25\, 49\]$. The entries of the list change, but its shape does not: it is still a list with three entries, in the same order.

Informally, we can often picture an element of $F\(X\)$ as a structure that holds elements of $X$, like a list, and $F\(f\)$ as the function that applies $f$ to each of those elements and leaves the shape of the structure alone. The two equations in the definition say that applying the identity changes nothing, and that applying $f$ and then $g$ is the same as applying $g \\circ f$ once.

Programmers use the two halves of this definition under other names. If we think of a type as a set, the assignment $X \\mapsto F\(X\)$ is a *generic type*, a type with another type as a parameter. In Rust, the parameter goes between angle brackets: `Vec<T>` is the type of lists of elements of `T`, our $\\mathrm\{List\}\(T\)$, and `Option<T>` is `T` with one more element, `None`, which stands for a missing value. The assignment $f \\mapsto F\(f\)$ is called `map`.

Most of our endofunctors are built with three operations on sets. We write $1 \= \\\{\\ast\\\}$ for a fixed set with one element, $A \\times X$ for the cartesian product, and $A \+ X$ for the disjoint union,

$$A \+ X \= \(\\\{0\\\} \\times A\) \\cup \(\\\{1\\\} \\times X\)\,$$

whose elements are those of $A$ and those of $X$, each tagged with the side it comes from. For a fixed set $A$, the product and the disjoint union give endofunctors in the variable $X$, written with a dash in the place of the variable, as in $A \\times \-$. They apply a function $f$ to the elements of $X$, and leave those of $A$ alone:

$$\(A \\times \-\)\(f\)\(a\, x\) \= \\big\(a\, f\(x\)\\big\)\,$$

$$\(A \+ \-\)\(f\)\(0\, a\) \= \(0\, a\)\, \\qquad \(A \+ \-\)\(f\)\(1\, x\) \= \\big\(1\, f\(x\)\\big\)\.$$

These operations can be combined, as if we were writing polynomials in $X$ with sets as coefficients. Every expression built from $1$, fixed sets, $X$, $\+$ and $\\times$ defines an endofunctor, which applies $f$ wherever $X$ occurs. The table lists the ones in this post, with an informal reading and the corresponding Rust type, where `()` is the type with one element, `(A, X)` is a product, and an `enum` is a disjoint union whose sides have names:

| Endofunctor | Rust type | Informal reading |
|:---|:---|:---|
| $1$ | `()` | nothing |
| $A \\times X$ | `(A, X)` | an `A` and an `X` |
| $A \+ X$ | `enum { L(A), R(X) }` | an `A` or an `X` |
| $1 \+ X$ | `Option<X>` | nothing, or one `X` |
| $1 \+ A \\times X$ | `Option<(A, X)>` | nothing, or an element and a rest |
| $A \+ X \\times X$ | `enum { Leaf(A), Node(X, X) }` | a leaf, or two subtrees |
| $G \\times X$ | `(G, X)` | a data point tagged with a move |

The "rest" in the reading of $1 \+ A \\times X$ will make sense when $X$ is itself a set of lists: a list is either empty, or a first element followed by the rest of the list.

Two important endofunctors outside the table will also appear. One is $\\mathrm\{List\}$, and the other is $\\mathcal\{D\}$. For a set $X$, $\\mathcal\{D\}\(X\)$ is the set of finitely supported probability distributions on $X$: functions $p \: X \\to \[0\, 1\]$ that are nonzero at finitely many points and add up to one. A function $f \: X \\to Y$ pushes a distribution forward, adding up the probabilities of the points with the same image:

$$\\mathcal\{D\}\(f\)\(p\)\(y\) \= \\sum\_\{x \\\,\:\\\, f\(x\) \= y\} p\(x\)\.$$

We can then interpret an element of $\\mathcal\{D\}\(X\)$ as a weighted die whose faces carry elements of $X$, and $\\mathcal\{D\}\(f\)$ relabels each face $x$ with $f\(x\)$, merging the faces that receive the same label. So the picture of a structure whose shape never changes is only a guide: it fits lists and every endofunctor in the table, but a die can lose faces.

## One floor down: monoids

A **monoid** is a set $M$ with an element $e \\in M$, its *unit*, and a binary operation $\\cdot \: M \\times M \\to M$, its *product*, that satisfy two unit laws and an associativity law: for all $m$, $n$ and $p$ in $M$,

$$e \\cdot m \= m \= m \\cdot e\, \\qquad \(m \\cdot n\) \\cdot p \= m \\cdot \(n \\cdot p\)\.$$

This is, in a sense, the most basic algebraic structure we can study and there are plenty of really basic examples of such a structure: the natural numbers with multiplication; the integers with addition and so on: the folklore of a binary, associative operation with a unit element. A group is a monoid in which every element has an inverse.

For more programming-like examples of monoids, look at the lists of elements of a set $A$ under concatenation, with the empty list as unit (strings are the case where $A$ is the set of characters), and the functions from a set to itself under composition, with the identity as unit.

A monad is what we get when we run this definition one floor up, with functors in the place of sets.

## Monads

A **monad** on $\\mathbf\{Set\}$ is an endofunctor $T$ together with two natural transformations, a *unit* $\\eta \: \\mathrm\{id\} \\Rightarrow T$ and a *multiplication* $\\mu \: T \\circ T \\Rightarrow T$. As in our previous post, a natural transformation is a family of functions, one for each set $X$,

$$\\eta\_X \: X \\to T\(X\)\, \\qquad \\mu\_X \: T\(T\(X\)\) \\to T\(X\)\,$$

that commute with $T\(f\)$ for every function $f \: X \\to Y$, in the sense that $T\(f\) \\circ \\eta\_X \= \\eta\_Y \\circ f$ and $T\(f\) \\circ \\mu\_X \= \\mu\_Y \\circ T\(T\(f\)\)$.

The unit and the multiplication must satisfy two unit laws and an associativity law:

$$\\mu\_X \\circ \\eta\_\{T\(X\)\} \= \\mathrm\{id\}\_\{T\(X\)\} \= \\mu\_X \\circ T\(\\eta\_X\)\,$$

$$\\mu\_X \\circ T\(\\mu\_X\) \= \\mu\_X \\circ \\mu\_\{T\(X\)\}\.$$

For instance, the associativity law reads, in terms of diagrams, as follows:

![The associativity law of a monad, for lists](/images/2026/monads-minus-the-burritos/fig1-monad-assoc.png)

*Figure 1. The associativity law of a monad, read with lists: flattening the inner level first or the outer level first gives the same list.*

Informally, the unit *wraps* an element into the simplest structure that holds it, and the multiplication *flattens* a structure of structures into a single one. The unit laws say that wrapping a structure and then flattening gives it back, whether we wrap the structure as a whole or each of its elements. The associativity law says that a structure with three levels can be flattened in two ways, the two inner levels first or the two outer levels first, with the same result (Figure 1).

Compare with the definition of a monoid, writing its unit as a function $e \: 1 \\to M$ and its product as a function $M \\times M \\to M$. The unit $\\eta \: \\mathrm\{id\} \\Rightarrow T$ and the multiplication $\\mu \: T \\circ T \\Rightarrow T$ have the same shape, with composition of endofunctors in the place of the cartesian product and the identity endofunctor in the place of the set $1$, and the laws are the unit and associativity laws. That is the sentence Mac Lane wrote in *Categories for the Working Mathematician*, and the one Iry's joke borrowed: "All told, a monad in $X$ is just a monoid in the category of endofunctors of $X$, with product $\\times$ replaced by composition of endofunctors and unit set by the identity endofunctor."

For the concrete case of $\\mathrm\{List\}$, the unit makes a list of length one and the multiplication concatenates a list of lists:

$$\\eta\_X\(x\) \= \[x\]\, \\qquad \\mu\_X\\big\(\[w\_1\, \\dots\, w\_k\]\\big\) \= w\_1 w\_2 \\cdots w\_k\,$$

where juxtaposition denotes concatenation; for instance, $\\mu\_X\\big\(\[\[1\, 2\]\, \[3\]\, \[\\\,\]\]\\big\) \= \[1\, 2\, 3\]$. The unit laws hold because a list of length one, concatenated, gives back its entry, and the associativity law is the associativity of concatenation. For $1 \+ X$, the unit is the inclusion $\\eta\_X\(x\) \= \(1\, x\)$, and the multiplication

$$\\mu\_X \: 1 \+ \(1 \+ X\) \\to 1 \+ X$$

sends $\(1\, \(1\, x\)\)$ to $\(1\, x\)$, and both $\(0\, \\ast\)$ and $\(1\, \(0\, \\ast\)\)$ to $\(0\, \\ast\)$. In Rust, $\\eta\_X\(x\)$ is written `vec![x]` for lists and `Some(x)` for `Option`, and $\\mu$ is called `flatten` in both cases.

Informally, an element of $1 \+ X$ is a result that may be missing, and the multiplication turns a result that may be missing at two levels into one that may be missing at a single level. A function $f \: X \\to 1 \+ Y$ is a partial function from $X$ to $Y$, with no result at the points that it sends to $\(0\, \\ast\)$. We cannot compose it directly with another one, $g \: Y \\to 1 \+ Z$, because the output of $f$ is not an input of $g$, but the monad provides a composite, where $1 \+ g$ is the endofunctor $1 \+ \-$ applied to $g$:

$$\\mu\_Z \\circ \(1 \+ g\) \\circ f \: X \\to 1 \+ Z\.$$

This is the usual composition of partial functions: if one of the steps gives no result, neither does the composite. The same formula works for functions $X \\to T\(Y\)$ and $Y \\to T\(Z\)$ with any monad $T$, and it is called *Kleisli composition*. The monad laws say that it is associative, with $\\eta$ as its identity. Programs are full of steps that may fail, such as opening a file and then reading a number from it, so Rust has a method for composing them, `and_then`, and even a symbol, `?`.

For $G \\times \-$, with $G$ a group, the unit pairs an element with the identity of $G$, and the multiplication multiplies the two tags:

$$\\eta\_X\(x\) \= \(e\, x\)\, \\qquad \\mu\_X\\big\(g\, \(h\, x\)\\big\) \= \(gh\, x\)\.$$

The monad laws reduce to the facts that $e$ is a unit and that the product of $G$ is associative. Inverses play no role, so the same formulas define a monad for any monoid. Informally, an element of $G \\times X$ is a data point tagged with a move, $\\eta$ tags it with the move that does nothing, and $\\mu$ composes two moves into one.

For $\\mathcal\{D\}$, the unit sends $x$ to the point mass $\\delta\_x$, which gives probability $1$ to $x$ and $0$ to every other point, and the multiplication averages a distribution over distributions: for $\\Phi \\in \\mathcal\{D\}\(\\mathcal\{D\}\(X\)\)$,

$$\\mu\_X\(\\Phi\)\(x\) \= \\sum\_p \\Phi\(p\)\\\, p\(x\)\,$$

a finite sum over the distributions $p$ with $\\Phi\(p\) \\neq 0$. Informally, $\\Phi$ is an experiment in two stages, first choosing a distribution at random and then sampling from it, and $\\mu$ merges the two stages into one: flip a coin to decide whether to roll a fair die or a loaded one, and $\\mu$ gives the distribution of the outcome. The associativity law says that an experiment in three stages can be reduced to one by merging the first two stages first or the last two first, which is the law of total probability.

## Algebras: running the theory

A monad describes a structure, but it does not carry it out on anything. The Categorical Deep Learning paper says it well: group action monads "are formal theories of group actions, but they do not allow us to actually execute them on data. This is what algebras do." An **algebra** for a monad $\(T\, \\eta\, \\mu\)$ is a set $X$ together with a function $a \: T\(X\) \\to X$, its *structure map*, that satisfies a unit law and an associativity law:

$$a \\circ \\eta\_X \= \\mathrm\{id\}\_X\, \\qquad a \\circ \\mu\_X \= a \\circ T\(a\)\.$$

![The associativity law of an algebra, for lists: reduce in two stages or at once](/images/2026/monads-minus-the-burritos/fig2-algebra-assoc.png)

*Figure 2. The associativity law of an algebra, read with lists: reducing each chunk and then the partial results gives the same answer as reducing the concatenated list.*

Informally, the structure map collapses a structure of elements of $X$ into a single element of $X$. The unit law says that collapsing a wrapped element gives that element back. The associativity law says that a structure of structures can be collapsed in two ways, by flattening it first, or by collapsing each inner structure and then the results, with the same answer (Figure 2).

For $\\mathrm\{List\}$, the algebras are exactly the monoids. A monoid $\(M\, e\, \\cdot\)$ defines a structure map by multiplying the entries of a list,

$$a\\big\(\[m\_1\, \\dots\, m\_k\]\\big\) \= m\_1 \\cdot m\_2 \\cdots m\_k\, \\qquad a\(\[\\\,\]\) \= e\,$$

and conversely a structure map $a$ defines a monoid, with $e \= a\(\[\\\,\]\)$ and $m \\cdot n \= a\(\[m\, n\]\)$. The monoid laws follow from the algebra laws, and the two constructions are inverse to each other. Written for lists, the associativity law of an algebra reads

$$a\(w\_1 w\_2 \\cdots w\_k\) \= a\\big\(\[a\(w\_1\)\, \\dots\, a\(w\_k\)\]\\big\)\.$$

Reducing a concatenation of chunks gives the same answer as reducing each chunk and then reducing the partial results. Sum, product, maximum and string concatenation are algebras for the list monad, and the theory of monoids *is* the list monad.

In the context of groups and group actions: for the endofunctor $G \\times \-$, write $g \\triangleright x$ for $a\(g\, x\)$. The two laws become

$$e \\triangleright x \= x\, \\qquad \(gh\) \\triangleright x \= g \\triangleright \(h \\triangleright x\)\,$$

which are the axioms of an action of $G$ on $X$. So an algebra for $G \\times \-$ is the same thing as an action of $G$: the first half of the promise of our previous post. Informally, $X$ is a set of states and $g \\triangleright x$ is the state reached by applying the move $g$ to $x$. In this sense, the monad $G \\times \-$ is the theory of dynamical systems whose moves come from $G$, and each algebra is one of those systems: a set of states that moves under the action.

For $\\mathcal\{D\}$, a structure map assigns a point of $X$ to every finitely supported distribution on $X$. On the real line, the expectation is one:

$$a\(p\) \= \\sum\_x p\(x\)\\\, x\.$$

Its unit law says that the expectation of a point mass $\\delta\_x$ is $x$, and its associativity law says that the expectation of a mixture is the mixture of the expectations, the law of total expectation. The same formula, the barycenter, works on any convex subset of a vector space. In general, the algebras for $\\mathcal\{D\}$ are the **convex spaces**: sets with an operation that forms a weighted average of two points for each weight in $\[0\, 1\]$, subject to the identities that weighted averages satisfy in a vector space (a theorem of Tadeusz Świrszcz, 1974). (Convex subsets of vector spaces are examples, though not the only ones. Loosely speaking an algebra for $\\mathcal\{D\}$ is *a set where averaging makes sense.*)

### Maps that respect the structure

Given two algebras $\(X\, a\)$ and $\(Y\, b\)$ for the same monad $T$, a **homomorphism** is a function $f \: X \\to Y$ that commutes with the structure maps:

$$f \\circ a \= b \\circ T\(f\)\.$$

![A homomorphism of algebras as a commuting square](/images/2026/monads-minus-the-burritos/fig3-homomorphism.png)

*Figure 3. A homomorphism of algebras: collapsing in $X$ and then applying $f$ agrees with applying $f$ to every element and then collapsing in $Y$.*

A way of looking at this diagram is by saying that $f$ translates one structure into the other without losing track of it (Figure 3). For lists, the homomorphisms are the maps of monoids, the functions with $f\(e\) \= e$ and $f\(m \\cdot n\) \= f\(m\) \\cdot f\(n\)$: the length of a string, or the logarithm, from the positive numbers under multiplication to the real numbers under addition, which is why a slide rule can multiply by adding lengths. For $G \\times \-$, a homomorphism satisfies

$$f\(g \\triangleright x\) \= g \\triangleright f\(x\)\,$$

which is the equivariance square of our previous post: the second half of the promise. For $\\mathcal\{D\}$, the homomorphisms between convex subsets of vector spaces are the affine maps, which preserve weighted averages. Squaring is not one of them: the average of the squares is not, in general, the square of the average. Jensen's inequality says which of the two is larger.

### Free algebras

Every monad comes with algebras of its own. For each set $X$, the pair $\(T\(X\)\, \\mu\_X\)$ is an algebra, because its two laws are instances of the monad laws; it is called the **free algebra** on $X$. It has a universal property, of the kind we met in our previous post: for every algebra $\(Y\, b\)$ and every function $g \: X \\to Y$, there is exactly one homomorphism $\\hat g \: \(T\(X\)\, \\mu\_X\) \\to \(Y\, b\)$ with $\\hat g \\circ \\eta\_X \= g$, namely

$$\\hat g \= b \\circ T\(g\)\.$$

Informally, a function defined on elements extends in exactly one way to a homomorphism defined on whole structures: apply $g$ to every element, then collapse. For lists, the free algebra on a set $A$ is the set of lists, or words, over $A$, with concatenation as its operation: the **free monoid** on $A$. For a monoid $M$ and a function $g \: A \\to M$, the formula becomes

$$\\hat g\\big\(\[x\_1\, \\dots\, x\_k\]\\big\) \= g\(x\_1\) \\cdot g\(x\_2\) \\cdots g\(x\_k\)\.$$

![The universal property of the free monoid](/images/2026/monads-minus-the-burritos/fig4-free-monoid.png)

*Figure 4. The universal property of the free monoid: every function $g$ from $A$ to a monoid extends to exactly one homomorphism from the lists over $A$.*

For example, if $g$ sends every element of $A$ to $1 \\in \\mathbb\{N\}$, then $\\hat g$ is the length. In general, $\\hat g$ works in two steps: it applies $g$ to every element, and then it multiplies the results in $M$. (These are the *map* and the *reduce* in the name of MapReduce, Google's system for processing large collections of data.) The universal property says that $g$ and $M$ determine the whole computation. (Functional programmers call $\\hat g$ `foldMap`.)

## Dropping the laws, reversing the arrows

Let $F$ be an endofunctor of $\\mathbf\{Set\}$. An **algebra for the endofunctor** $F$ is a set $X$ together with a function

$$a \: F\(X\) \\to X\,$$

**with no laws to satisfy**: the laws of an algebra for a monad are written with $\\eta$ and $\\mu$, and an endofunctor on its own has neither. A homomorphism $\(X\, a\) \\to \(Y\, b\)$ is, as before, a function $f \: X \\to Y$ that commutes with the structure maps:

$$f \\circ a \= b \\circ F\(f\)\.$$

Why would we want algebras without laws? Because they describe what we can choose freely. Take an action of the monoid $\\mathbb\{N\}$ on a set $X$, that is, an algebra for the monad $\\mathbb\{N\} \\times \-$. To give one, it is enough to choose a function $s \: X \\to X$, any function at all, and let $n$ act by applying it $n$ times:

$$n \\triangleright x \= s\^n\(x\)\.$$

There is nothing to check, because the two laws of an action hold for every $s$. And $s$ is an algebra for the simplest endofunctor of all, the one that sends each set $X$ to itself. Compare this with an action of the group $\\mathbb\{Z\}\/4$. It is also determined by one function $s$, the action of the generator, but now the choice is not free, because four steps must bring us back to where we started:

$$s\^4 \= \\mathrm\{id\}\_X\.$$

This is a law, and an endofunctor on its own has no way to state it. For that we need a monad.

Linear algebra has the same division of labor. We can choose the values of a linear map on a basis without any restriction, and they determine the whole map, which does satisfy laws. An algebra for an endofunctor is like those values on the basis: a single function, with no conditions, that says what to do with one layer of structure. We will soon see that it extends in exactly one way to an algebra for a monad, whose laws hold by construction. So each notion has its own use. We need monads when a structure must obey equations that are given in advance, like the symmetries of a group, and endofunctors when we build something step by step, like a computation, and only want to say what a single step does.

An algebra $\(I\, i\)$ is **initial** if for every algebra $\(X\, a\)$ there is exactly one homomorphism $\(I\, i\) \\to \(X\, a\)$. As with the product of our previous post, this universal property determines the initial algebra up to a unique isomorphism. Not every endofunctor has one, but all those in our table do. By a theorem of Joachim Lambek (1968), the structure map of an initial algebra is always a bijection:

$$i \: F\(I\) \\cong I\.$$

Informally, $F\(X\)$ is one layer of structure with elements of $X$ in its holes, and an algebra collapses one layer into a value. Lambek's theorem says that an element of $I$ is the same thing as one layer whose holes hold other elements of $I$, so $I$ is a set described in terms of itself, what programmers call a *recursive type*. The unique homomorphism out of $I$ is a recursive function: it computes the values of the elements in the holes, and then collapses the layer that is left with $a$. The universal property says that choosing $a$, what to do with one layer, determines the whole computation.

For $1 \+ X$, an algebra consists of an element $x\_0 \= a\(0\, \\ast\)$ and a function $s\(x\) \= a\(1\, x\)$:

$$x\_0 \\in X\, \\qquad s \: X \\to X\.$$

The initial algebra is the set $\\mathbb\{N\}$ of natural numbers, with $0$ and the successor $n \\mapsto n \+ 1$. For a function $f \: \\mathbb\{N\} \\to X$, the homomorphism equation says

$$f\(0\) \= x\_0\, \\qquad f\(n \+ 1\) \= s\\big\(f\(n\)\\big\)\.$$

These equations do not merely constrain $f$; they define it, by recursion: $f\(n\)$ is $s$ applied $n$ times to $x\_0$. Informally, an algebra for $1 \+ X$ is a starting point and a step, and $f\(n\)$ is where we are after $n$ steps.

For $1 \+ A \\times X$, an algebra consists of an element $x\_0 \\in X$ and a function $r \: A \\times X \\to X$. The initial algebra is $\\mathrm\{List\}\(A\)$, with the empty list and the function that attaches an element at the front of a list, and the unique homomorphism from it to $X$ is the **fold**:

$$f\(\[\\\,\]\) \= x\_0\, \\qquad f\\big\(\[a\_1\, a\_2\, \\dots\, a\_k\]\\big\) \= r\\big\(a\_1\, f\(\[a\_2\, \\dots\, a\_k\]\)\\big\)\.$$

It is common to write $\\mathrm\{Nil\}$ for the empty list, and $\\mathrm\{Cons\}\(a\, w\)$ for the list $w$ with the element $a$ attached at the front. Informally, the fold replaces $\\mathrm\{Nil\}$ with $x\_0$ and every $\\mathrm\{Cons\}$ with $r$:

$$\\mathrm\{Cons\}\\big\(a\_1\, \\mathrm\{Cons\}\(a\_2\, \\mathrm\{Nil\}\)\\big\) \\longmapsto r\\big\(a\_1\, r\(a\_2\, x\_0\)\\big\)\.$$

With $x\_0 \= 0$ and $r\(a\, x\) \= a \+ x$, for instance, the fold is the sum.

### Free monads

Every endofunctor $F$ in our table generates a monad. For each set $X$, let $F\^\*\(X\)$ be the initial algebra of the endofunctor that sends $Y$ to $X \+ F\(Y\)$, so that, by Lambek's theorem,

$$F\^\*\(X\) \\cong X \+ F\\big\(F\^\*\(X\)\\big\)\.$$

Then $F\^\*$ is a monad, called the **free monad** on $F$. Its unit is the inclusion of $X$ as the first side of this disjoint union, and its multiplication is given by the universal property. Its algebras are the algebras for $F$: every function $a \: F\(X\) \\to X$ extends to exactly one algebra $F\^\*\(X\) \\to X$ for the monad, laws included, and every algebra for the monad arises in this way.

Informally, an element of $F\^\*\(X\)$ consists of any finite number of nested layers of $F$, possibly none, with elements of $X$ at the bottom. The unit adds no layers, and the multiplication turns layers over layers into a single stack. An algebra for $F$ says how to collapse one layer, and there is exactly one lawful way to extend it to a whole stack: collapse the layers one at a time, starting from the bottom.

For $A \\times \-$, with $A$ a set of input letters, an algebra is a function

$$r \: A \\times X \\to X\,$$

that is, an automaton with $X$ as its set of states, and with neither an initial state nor an output: $r\(a\, x\)$ is the state it moves to when it reads the letter $a$ in the state $x$. For example, take bits as letters, $X \= \\\{\\mathrm\{Even\}\, \\mathrm\{Odd\}\\\}$, and

$$r\(0\, x\) \= x\, \\qquad r\(1\, \\mathrm\{Even\}\) \= \\mathrm\{Odd\}\, \\qquad r\(1\, \\mathrm\{Odd\}\) \= \\mathrm\{Even\}\.$$

![A two-state automaton that tracks the parity of the number of 1s](/images/2026/monads-minus-the-burritos/fig5-parity.png)

*Figure 5. An algebra for the recipe $A \\times X$, with bits as letters: reading a $1$ flips the state, reading a $0$ leaves it alone.*

Informally, this automaton keeps track of the parity of the number of 1s it has read (Figure 5).

The initial algebra of $X \+ A \\times Y$, in the variable $Y$, is $\\mathrm\{List\}\(A\) \\times X$: a word over $A$, one letter for each layer, and an element of $X$ at the bottom. So the free monad on $A \\times \-$ is the monad $G \\times \-$ of the previous sections, with the monoid of words over $A$ in the place of $G$.[^words] The algebra that extends $r$ runs the automaton along a word,

$$\\mathrm\{run\}\(x\;\\ a\_1\, \\dots\, a\_n\) \= r\\big\(a\_n\, \\dots r\(a\_2\, r\(a\_1\, x\)\) \\dots\\big\)\,$$

and the two laws of an algebra become

$$\\mathrm\{run\}\(x\;\\ \) \= x\, \\qquad \\mathrm\{run\}\\big\(\\mathrm\{run\}\(x\;\\ w\_1\)\;\\ w\_2\\big\) \= \\mathrm\{run\}\(x\;\\ w\_1 w\_2\)\.$$

Conversely, every function $\\mathrm\{run\}$ that satisfies these laws comes from exactly one automaton, which we recover by running words with one letter, $r\(a\, x\) \= \\mathrm\{run\}\(x\;\\ a\)$.

As one might expect, the empty word does nothing, and running a word in two chunks, picking up the second chunk where the first one stopped, gives the same result as running it in one go. An automaton and a lawful way of running words are the same thing. For a fixed $x$, $\\mathrm\{run\}\(x\;\\ w\)$ is the fold that we have just met, with $x\_0 \= x$, except that it starts from the first letter of the word instead of the last.

### Coalgebras

This whole machinery lends itself to the typical curiosity that lives in any mathematical den: what happens if we write the arrows in the opposite direction? Of course, mathematicians have already gone into that maze. A **coalgebra** for an endofunctor $F$ is a set $X$ together with a function

$$c \: X \\to F\(X\)\,$$

and a homomorphism of coalgebras $\(X\, c\) \\to \(Y\, d\)$ is a function $f \: X \\to Y$ that commutes with the structure maps:

$$d \\circ f \= F\(f\) \\circ c\.$$

In the same way, the reverse of an initial algebra is a **final** coalgebra: one that receives exactly one homomorphism from every coalgebra for $F$.

In other words, an *algebra collapses* one layer of structure into a value, while a *coalgebra unpacks* one step of behavior from a state. The elements of $X$ are states, and $c\(x\)$ is what we observe at $x$, the next states included. A homomorphism translates states without changing anything that can be observed, and the one into the final coalgebra sends each state to its whole behavior, everything that can be observed from that state on.

For $1 \+ A \\times X$, a coalgebra sends a state $x$ either to $\(0\, \\ast\)$, and then it stops, or to $\(1\, \(a\, x\'\)\)$, and then it emits the value $a$ and moves to the state $x\'$. The final coalgebra is the set of sequences of elements of $A$, finite or infinite, and the unique homomorphism into it is the **unfold**, which sends each state to the sequence of values emitted from it. For example, the coalgebra

$$c\(a\, b\) \= \\big\(1\, \(a\, \(b\, a \+ b\)\)\\big\)\,$$

with pairs of natural numbers as states, never stops, and from $\(0\, 1\)$ it emits the Fibonacci numbers. Another one has the positive integers as states: it stops at $1$, and from any other $n$ it emits $n$ and moves to $n\/2$ if $n$ is even and to $3n \+ 1$ if $n$ is odd. It has stopped for every starting point anyone has tried, but whether it stops for all of them is the Collatz conjecture, open since 1937. Its unfold is well defined anyway, because the final coalgebra has room for infinite sequences: defining a function by its steps, or *corecursion*, does not require us to know in advance that the process ends.

Other endofunctors describe other machines. For a set $A$ of inputs and a set $B$ of outputs, let $\(B \\times X\)\^A$ be the set of functions from $A$ to $B \\times X$. A coalgebra

$$c \: X \\to \(B \\times X\)\^A$$

is a **Mealy machine**: if $c\(x\)\(a\) \= \(b\, x\'\)$, then in the state $x$, on the input $a$, it emits $b$ and moves to $x\'$. The automata that we met with free monads are the case $B \= 1$, where the output carries no information. Here is the dictionary:

| Algebras                      | Coalgebras                           |
|:------------------------------|:-------------------------------------|
| $F\(X\) \\to X$                  | $X \\to F\(X\)$                         |
| collapse, consume             | observe, produce                     |
| initial algebra               | final coalgebra                      |
| natural numbers, lists, trees | streams, possibly infinite sequences |
| fold, recursion               | unfold, corecursion                  |
| finite data                   | possibly endless processes           |

## Final remarks

Summing up, a monad is a theory: a recipe with a unit and an associative multiplication that replicate, at the level of endofunctors and their composition, one of the simplest algebraic structures: the monoid. Its algebras are the models, the sets where the theory can be run, and they include structures we knew by other names: monoids, group actions, convex spaces. A map that respects the structure is a homomorphism, a square that commutes, and equivariance is the case of group actions. Dropping the laws leaves recipes, whose initial algebras give recursion and folds; reversing the arrows gives coalgebras, whose final coalgebras give corecursion, unfolds and machines.

In our next post we will use these tools to describe the architecture of neural networks.

## Further reading

Saunders Mac Lane's [Categories for the Working Mathematician](https://link.springer.com/book/10.1007/978-1-4757-4721-8) (second edition, 1998) treats monads and their algebras in Chapter VI, and Emily Riehl's [Category Theory in Context](https://emilyriehl.github.io/files/context.pdf) (2016), free online, does so in Chapter 5, with many examples. For the programming side, see Eugenio Moggi's *Notions of computation and monads* (Information and Computation, 1991), Philip Wadler's *Monads for functional programming* (1995), and Bartosz Milewski's [Category Theory for Programmers](https://github.com/hmemcpy/milewski-ctfp-pdf) (2019), which also covers algebras for endofunctors. For coalgebras, Jan Rutten's *Universal coalgebra: a theory of systems* (Theoretical Computer Science, 2000) is the classic paper and Bart Jacobs's *Introduction to Coalgebra: Towards Mathematics of States and Observation* (Cambridge University Press, 2016) the textbook. The algebras of the distribution monad were identified by Tadeusz Świrszcz (*Monadic functors and convexity*, 1974); Jacobs's *Convexity, duality and effects* (2010) is a more recent account.

[^words]: We write it on the other side, as $X \\times \\mathrm\{List\}\(A\)$, because we read words from left to right: the first letter acts first.
