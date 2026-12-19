+++
title = "Categorical Deep Learning: a general framework for architecture"
date = 2026-12-19
path = "categorical-deep-learning"
slug = "categorical-deep-learning"
description = "A reading of Categorical Deep Learning (Gavranović et al., ICML 2024): equivariance as algebra homomorphisms, recurrent networks as folds, weight tying as copying, and which of the paper's claims are theorems, conjectures or hopes."

[taxonomies]
tag = ["Machine Learning", "Math", "Functional Programming"]

[extra]
authors = ["LambdaClass"]
feature_image = "/images/2026/categorical-deep-learning/cover.jpg"
math = true
+++

In this article we follow up on our brief introduction to the concepts from Category Theory to showcase a candidate general framework to express architectures for LLMs. We're going to be discussing an article from a few years back - [Position: Categorical Deep Learning is an Algebraic Theory of All Architectures](https://arxiv.org/abs/2402.15332), by Bruno Gavranović, Paul Lessard, Andrew Dudzik, Tamara von Glehn, João Araújo and Petar Veličković, which appeared at ICML 2024. Since then, many questions and further ideas have been posed by the authors and new collaborators - but it's fair to start with the original concept as a kickstart.

In order to do that, let's take a few steps back and put things into perspective.

In 1980, Kunihiko Fukushima built the Neocognitron, a network for reading handwritten characters, around a simple observation: a detector for a stroke or a corner is just as useful in one part of an image as in any other, so the same weights should be reused at every position. In 1989, Yann LeCun's convolutional networks trained that idea end to end with backpropagation, and it went on to become the workhorse of computer vision. Around the same time, Jeffrey Elman's recurrent networks (1990) applied the same trick along time: a single cell, with the same weights at every step of a sequence.

Both tricks are weight sharing, and for a long time both had the same justification: they work. The first one eventually got a deeper reason. Signal processing had long known that the linear maps that commute with shifts are exactly the convolutions. [Group Equivariant CNNs](https://arxiv.org/abs/1602.07576) (Cohen and Welling, 2016) turned that fact into a design rule: choose a group of symmetries for your data, require every layer to respect it, and solve for the weights. In 2021, [Geometric Deep Learning](https://arxiv.org/abs/2104.13478) (Bronstein, Bruna, Cohen and Veličković) extended the rule into a blueprint that covers CNNs, graph neural networks, transformers and networks on spheres and meshes. The authors modeled it on Felix Klein's Erlangen program of 1872, which organized the geometries of his time by their symmetry groups.

Recurrent networks never got the same treatment, and the reason is instructive. There is no group in sight. Reading one more word of a sentence is not a symmetry: it changes the data, and no further reading undoes it. The same goes for the operations of most algorithms we might want a network to imitate, such as merging two partial paths in a shortest-path computation. Geometric deep learning describes networks *top-down*, by the constraints they satisfy, and its constraints come from group theory. When the structure is not a group, it has nothing to say.

The other way to describe a network is *bottom-up*, by its implementation. That is the world of automatic differentiation frameworks: Theano, then TensorFlow and PyTorch, then JAX, which advertises itself as "composable transformations" of numerical programs. These frameworks borrowed a lot from functional programming. Treating a network as a pure function gives you shape checking, automatic backpropagation and program transformations for free. What it does not give you is a way to read properties off the code: from a pile of tensor operations, you cannot tell which symmetry the network respects, or whether it respects any.

Category theory enters the story from a third direction. In our previous post, *Making sense of abstract nonsense*, we told how it was born and met its basic notions; the authors of the paper we discuss here describe it as "a battle-tested system of interfaces that are learned once, and then reliably applied across scientific fields." It reached machine learning gradually: [Backprop as Functor](https://arxiv.org/abs/1711.10455) (Fong, Spivak and Tuyéras, 2019) and [Categorical Foundations of Gradient-Based Learning](https://arxiv.org/abs/2103.01931) (Cruttwell, Gavranović, Ghani, Wilson and Zanasi, 2022) described training itself in categorical terms. And back in 2015, a blog post by Chris Olah, [Neural Networks, Types, and Functional Programming](https://colah.github.io/posts/2015-09-NN-Types-FP/), guessed that recurrent networks are folds, a basic pattern from functional programming.

In [Position: Categorical Deep Learning is an Algebraic Theory of All Architectures](https://arxiv.org/abs/2402.15332), the authors claim that a general theory of architectures has to connect the top-down and bottom-up descriptions, that the concepts for the bridge should come from computer science, and that the natural candidate is category theory, because it generalizes both group theory and functional programming. (A footnote asks readers to parse the title as "an Algebraic {Theory of All Architectures}", because "algebraic theory" is itself a technical term in category theory.)

Here is our plan. We start with equivariance, which can be described in two equivalent ways; the second one, as an algebra, opens the door to everything else. Dropping the group, we find recurrent networks as folds, which come from a universal property. Then we see how a single cell generates its whole network, and what changes when the cell has weights: the equations that define the network start to hold only up to a 2-arrow, and weight tying is what fills the gap. We close by separating what the paper proves from what it proposes.

## What we need from the previous post

We will use the vocabulary of our previous post: categories, functors, natural transformations, universal properties and 2-categories. Most of the time the category is $\\mathbf\{Set\}$, or, if you prefer, types and pure functions, and most statements are commuting squares, two paths with the same endpoints that give the same result.

One kind of functor will be everywhere. An **endofunctor** is a functor from a category to itself. On $\\mathbf\{Set\}$ we can think of one as a *recipe*: it builds a new type $F\(X\)$ out of a type $X$, and it comes with a way of mapping functions through the construction, as `Option<T>` and `Vec<T>` do in Rust with `map`. The paper writes its recipes in a small algebraic notation, which translates directly into types:

| Notation | In Rust | Read it as |
|:---|:---|:---|
| $1$ | `()` | nothing |
| $A \\times X$ | `(A, X)` | an `A` and an `X` |
| $A \+ X$ | `enum { L(A), R(X) }` | an `A` or an `X` |
| $1 \+ A \\times X$ | `Option<(A, X)>` | nothing, or an element and a rest |
| $A \+ X \\times X$ | `enum { Leaf(A), Node(X, X) }` | a leaf, or two subtrees |
| $G \\times X$ | `(G, X)` | a data point tagged with a move |

Finally, an **algebra** for a recipe $F$ is a set $X$ together with a function

$$a \: F\(X\) \\to X\,$$

a way to collapse one layer of structure into a value. For the recipe $1 \+ A \\times X$ with numbers, one algebra is the sum: nothing collapses to $0$, and an element $a$ with a running total $t$ collapses to $a \+ t$. The rest of the paper is about choosing recipes and algebras, and asking which functions between algebras respect them.

## Equivariance, seen two ways

Let's start with symmetries, where we know what the answer should be. In our previous post, an action of a group $G$ on a set $X$ was a functor $\\mathbf\{B\}G \\to \\mathbf\{Set\}$: the one object of $\\mathbf\{B\}G$ goes to $X$, and each element $g$ goes to a function $x \\mapsto g \\cdot x$. A natural transformation between two such functors turned out to be a single function $f \: X \\to Y$ with

$$f\(g \\cdot x\) \= g \\cdot f\(x\) \\qquad \\text\{for every \} g \\text\{ in \} G\,$$

that is, an equivariant map. The paper describes the same thing in a second way, and the second way is the one that generalizes.

Instead of turning the group into a category, turn it into a recipe: $G \\times X$ pairs a data point with a move. This recipe comes with two natural transformations. The first one tags a data point with the move that does nothing, and the second one multiplies two moves into one:

$$\\eta\_X\(x\) \= \(e\, x\)\, \\qquad \\mu\_X\(g\, h\, x\) \= \(gh\, x\)\.$$

Writing $T$ for the recipe $G \\times \-$, they satisfy two laws, a unit law and an associativity law:

$$\\mu\_X \\circ T\(\\eta\_X\) \= \\mathrm\{id\}\_\{T\(X\)\} \= \\mu\_X \\circ \\eta\_\{T\(X\)\}\, \\qquad \\mu\_X \\circ T\(\\mu\_X\) \= \\mu\_X \\circ \\mu\_\{T\(X\)\}\.$$

An endofunctor $T$ with two natural transformations $\\eta$ and $\\mu$ satisfying these laws is called a **monad**. The laws are those of a monoid (a unit and an associative multiplication) one level up, and for $G \\times \-$ they are, quite literally, the facts that $e$ is a unit and that the multiplication of $G$ is associative. As the paper puts it, group action monads "are formal theories of group actions, but they do not allow us to actually execute them on data. This is what algebras do."

An **algebra for a monad** $T$ is an algebra $a \: T\(X\) \\to X$ for the recipe that respects the unit and the multiplication:

$$a \\circ \\eta\_X \= \\mathrm\{id\}\_X\, \\qquad a \\circ \\mu\_X \= a \\circ T\(a\)\.$$

For $T \= G \\times \-$, write $g \\triangleright x$ for $a\(g\, x\)$. The two laws become

$$e \\triangleright x \= x\, \\qquad \(gh\) \\triangleright x \= g \\triangleright \(h \\triangleright x\)\,$$

which are the axioms of a group action. So an action of $G$ on $X$ is the same thing as an algebra for the monad $G \\times \-$ with carrier $X$. Shifting an image by $\(i\'\, j\'\)$ pixels is one example:

$$\\big\(\(i\'\, j\'\) \\triangleright x\\big\)\(i\, j\) \= x\(i \- i\'\, j \- j\'\)\.$$

Now the question that matters for deep learning. Given two algebras, say images going in and feature maps coming out, which layers respect the structure? A **homomorphism** of algebras $\(X\, a\) \\to \(Y\, b\)$ is a function $f \: X \\to Y$ that commutes with the structure maps,

$$f \\circ a \= b \\circ T\(f\)\,$$

and for $T \= G \\times \-$ this reads

$$f\(g \\triangleright x\) \= g \\triangleright f\(x\)\.$$

![Equivariance as a commuting square](/images/2026/categorical-deep-learning/fig1-equivariance.png)

*Figure 1. A layer $f$ is equivariant when both paths around the square agree. The same square is the naturality condition for functors $\\mathbf\{B\}G \\to \\mathbf\{Set\}$ and the homomorphism condition for algebras of $G \\times \-$.*

This is the equation of naturality all over again (Figure 1): the square of our previous post has reappeared as an algebra homomorphism, as promised. In fact the two descriptions give the same category. The functors $\\mathbf\{B\}G \\to \\mathbf\{Set\}$ with their natural transformations, and the algebras for $G \\times \-$ with their homomorphisms, are the same objects and the same arrows, packaged differently.[^1]

So why bother with the second package? Because it does not need a group. A functor $\\mathbf\{B\}G \\to \\mathbf\{Set\}$ needs a group to start with, while an algebra only needs a recipe. Change the recipe and keep the rest, and "a map that respects the structure" still means "a square that commutes". Equivariance, the central notion of geometric deep learning, is what this generic notion becomes when the recipe is $G \\times \-$. That is the first piece of evidence for the paper's position.

### A worked example: two pixels

The smallest interesting case, taken from the paper's appendix, is an image with two pixels. A linear layer on it is a $2 \\times 2$ matrix $W$ with four free weights, and the only non-trivial symmetry is the swap $S$ that exchanges the two pixels. Equivariance asks that swapping and then applying the layer agree with applying the layer and then swapping:

$$W S \= S W\.$$

![The equivariance square for two pixels](/images/2026/categorical-deep-learning/fig2-two-pixels.png)

*Figure 2. The equivariance square for two pixels, where the only non-trivial move swaps them.*

Write out both sides of Figure 2 for an arbitrary input and ask that they agree: we get two equations, $c \= b$ and $d \= a$, and the matrix is forced into the form

$$\\begin\{pmatrix\} a \& b \\\\ c \& d \\end\{pmatrix\} \\quad\\longrightarrow\\quad \\begin\{pmatrix\} a \& b \\\\ b \& a \\end\{pmatrix\}\.$$

Four weights became two, and each one is now used twice. That is weight tying, and nobody chose it: the equation did.

You do not need to solve the equations by hand. The snippet below checks the two-pixel case, then asks the computer for every layer on four pixels arranged in a ring that commutes with "shift by one":

```python
import numpy as np

# Two pixels. The only non-trivial "move" is swapping them.
swap = np.array([[0, 1],
                 [1, 0]])

def is_equivariant(W, S):
    # "move, then layer" == "layer, then move"
    return np.allclose(W @ S, S @ W)

rng = np.random.default_rng(0)
W_free = rng.normal(size=(2, 2))        # four independent weights
w1, w2 = rng.normal(size=2)
W_tied = np.array([[w1, w2],
                   [w2, w1]])           # two weights, each used twice

print(is_equivariant(W_free, swap))     # False
print(is_equivariant(W_tied, swap))     # True

# Same question on 4 pixels arranged in a ring, with "shift by one" as the move.
# Instead of guessing the answer, ask for every W that satisfies W S = S W.
n = 4
shift = np.roll(np.eye(n), 1, axis=0)
constraint = np.kron(np.eye(n), shift.T) - np.kron(shift, np.eye(n))  # W -> W S - S W, on flattened W
_, sing, Vt = np.linalg.svd(constraint)
solutions = Vt[sing.size - np.sum(sing < 1e-9):]                       # basis of the null space
print(len(solutions))                   # 4 free weights instead of 16
W = (rng.normal(size=len(solutions)) @ solutions).reshape(n, n)
print(np.round(W, 2))                   # every row is the previous one, shifted: a convolution
```

Sixteen weights collapse to four, and the last line prints a matrix in which every row is the previous one shifted by one position:

$$W \= \\begin\{pmatrix\} a \& b \& c \& d \\\\ d \& a \& b \& c \\\\ c \& d \& a \& b \\\\ b \& c \& d \& a \\end\{pmatrix\}\, \\qquad \(a\, b\, c\, d\) \= \(0\.02\, \-0\.36\, 1\.01\, \-0\.15\)\.$$

That is a circulant matrix, which is what a convolution is: four weights, shared across positions, exactly as in Fukushima's and LeCun's networks. The difference is that here the sharing is derived rather than assumed.

Change the group and the same recipe produces a different architecture:

| Moves (group) | Data | Architecture |
|:---|:---|:---|
| translations | images on a grid | convolutional networks |
| permutations of nodes | graphs, sets of tokens | graph neural networks, self-attention |
| rotations | signals on a sphere | spherical CNNs |
| a group acting on itself | functions on the group | group-equivariant CNNs |

The paper works through several of these cases in its appendices. They are geometric deep learning restated, and what matters is that the restatement fits without strain: that is what makes the next step credible.

## Folds: a network given by a universal property

Now drop the group, and with it the laws. An algebra for an endofunctor $F$ is just a map $a \: F\(X\) \\to X$, with no equations to satisfy, and a homomorphism $\(X\, a\) \\to \(Y\, b\)$ is a function $f$ for which the same square commutes:

$$f \\circ a \= b \\circ F\(f\)\.$$

This is where recurrent networks appear.

The recipe $1 \+ A \\times X$ reads "nothing, or an element and a rest". Lists of elements of $A$ form an algebra for it: the structure map $\[\\mathrm\{Nil\}\, \\mathrm\{Cons\}\]$ sends "nothing" to the empty list and "an element and a list" to a longer list. Other algebras for the same recipe summarize a list instead of building one. Such an algebra $\(X\, \[r\_0\, r\_1\]\)$ consists of a starting value and a way to absorb one more element:

$$r\_0 \\in X\, \\qquad r\_1 \: A \\times X \\to X\.$$

The sum is one (start at $0$, absorb with $\+$), and the length is another. The case we care about takes $X$ to be hidden states, $r\_0$ an initial state $h\_0$, and $r\_1$ a recurrent cell, which takes an input and the current state and returns the next state.

When is a function $f$ from lists to $X$ a homomorphism? Read element by element, the square of Figure 3 says two things:

$$f\(\\mathrm\{Nil\}\) \= r\_0\, \\qquad f\(\\mathrm\{Cons\}\(a\, \\mathit\{rest\}\)\) \= r\_1\\big\(a\, f\(\\mathit\{rest\}\)\\big\)\.$$

![A fold over lists as a commuting square](/images/2026/categorical-deep-learning/fig3-list-fold.png)

*Figure 3. A fold is a homomorphism of algebras for $1 \+ A \\times \-$. On the $\\mathrm\{Cons\}$ side, the square says that attaching an element and then summarizing agrees with summarizing the rest and then absorbing the element.*

That is the definition of a **fold**, the functional programmer's `reduce`. In Rust, the recipe, the list type and the fold fit in a few lines:

```rust
// The recipe 1 + A × X reads "nothing, or an element and a rest".
// Lists are its initial algebra, with Nil and Cons as the structure map.
enum List<A> {
    Nil,
    Cons(A, Box<List<A>>),
}

// Any other algebra is a pair (r0, r1), and the fold is the only map out of
// List<A> that respects the structure. Its two equations are its definition.
fn fold<A, X: Clone>(xs: &List<A>, r0: &X, r1: &impl Fn(&A, X) -> X) -> X {
    match xs {
        List::Nil => r0.clone(),                          // f(Nil) = r0
        List::Cons(a, rest) => r1(a, fold(rest, r0, r1)), // f(Cons(a, rest)) = r1(a, f(rest))
    }
}

fn main() {
    use List::{Cons, Nil};
    let xs = Cons(3, Box::new(Cons(1, Box::new(Cons(2, Box::new(Nil))))));

    // Two algebras for the same recipe: the sum and the length.
    assert_eq!(fold(&xs, &0, &|a, acc| a + acc), 6);
    assert_eq!(fold(&xs, &0, &|_, acc| acc + 1), 3);

    // The standard library's Iterator::fold is the same pattern, read from the front.
    assert_eq!([3, 1, 2].iter().fold(0, |acc, a| acc + a), 6);
}
```

Look again at the two equations: they do not merely constrain $f$, they *define* it, by recursion on the list. For every algebra $\(X\, \[r\_0\, r\_1\]\)$ there is exactly one homomorphism from $\(\\mathrm\{List\}\(A\)\, \[\\mathrm\{Nil\}\, \\mathrm\{Cons\}\]\)$ to it. This is a universal property, of the same kind as the one that defines the product in our previous post, with the arrows reversed: every object sends exactly one compatible arrow *into* the product, and lists send exactly one compatible arrow *out* to every algebra. An algebra with this property is called **initial**, and the argument we used for products shows that it is unique up to a unique isomorphism.

Put concretely for recurrent networks: once you have picked the cell and the initial state, the network over whole sequences is not a further design decision. It is the arrow that the universal property provides, the only way to extend the cell to sequences that respects the structure of lists. In NumPy, the two equations become the function almost verbatim:

```python
import numpy as np

rng = np.random.default_rng(0)
d_in, d_h = 3, 4
p = {"W": rng.normal(size=(d_h, d_in)),
     "U": rng.normal(size=(d_h, d_h)),
     "b": rng.normal(size=d_h)}

def cell(p, x, h):            # r1: fold one more input into the state
    return np.tanh(p["W"] @ x + p["U"] @ h + p["b"])

def rnn(p, xs, h0):           # the fold, read off the two equations
    if not xs:                #   f(empty)         = h0
        return h0
    *rest, x = xs             #   f(rest, then x)  = r1(x, f(rest))
    return cell(p, x, rnn(p, rest, h0))

def rnn_loop(p, xs, h0):      # the familiar loop computes the same thing
    h = h0
    for x in xs:
        h = cell(p, x, h)
    return h

h0 = np.zeros(d_h)            # r0: the initial state
xs = [rng.normal(size=d_in) for _ in range(5)]
print(np.allclose(rnn(p, xs, h0), rnn_loop(p, xs, h0)))   # True
```

In NumPy we peel the *last* element off the list, so that the network reads the sequence from left to right, as recurrent networks usually do and as Rust's `Iterator::fold` does. The fold in the Rust snippet peels the *first* element instead, because `Cons` attaches elements at the front, so it reads the list from right to left. Which end you build from is a convention: the recipe is the same, "nothing, or an element and a rest", and so is the argument.

This is also why the paper calls these equations *generalized equivariance*. Figure 3 has the same shape as Figure 1: "change the data, then apply $f$" agrees with "apply $f$, then make the corresponding change on the other side". The difference is that attaching an element is not a symmetry. It cannot be undone by attaching another element, and it does not come from any group. Geometric deep learning has no way to say "respect this operation"; the language of algebras says it with one square.

The same square, for the recipe $A \+ X \\times X$ ("a leaf, or two subtrees"), folds binary trees from the leaves up, and that is a **recursive neural network** (Socher et al., 2013). Reversing the arrows gives **coalgebras**, maps $X \\to F\(X\)$ that unpack one step of behavior, such as a Mealy machine or a recurrent network that emits an output at every step. The move is always the same: pick a structure you understand and require the network to be a homomorphism of its algebras or coalgebras. The structure then constrains the network's control flow, as a group constrains a layer's weights.

## One cell, a whole network: Para and lax squares

Let's take stock. Group actions are algebras for a monad, laws included, while RNN cells are algebras for an endofunctor, with no laws at all. The two stories meet through the **free monad** $F\^\*$ on a recipe $F$, a monad whose algebras, laws included, are exactly the algebras for $F$. For lists, an element of $F\^\*\(X\)$ is a finite sequence of inputs together with a starting point, either a given state or the default initial one, and a cell becomes an algebra for $F\^\*$ by running along the sequence. Writing $\\mathrm\{run\}\(x\;\\ a\_1\, \\dots\, a\_n\)$ for the state reached from $x$ after reading $a\_1\, \\dots\, a\_n$, the two monad laws become

$$\\mathrm\{run\}\(x\;\\ \) \= x\, \\qquad \\mathrm\{run\}\\big\(\\mathrm\{run\}\(x\;\\ \\mathit\{chunk\}\_1\)\;\\ \\mathit\{chunk\}\_2\\big\) \= \\mathrm\{run\}\(x\;\\ \\mathit\{chunk\}\_1\, \\mathit\{chunk\}\_2\)\.$$

![Running in two chunks or in one go: the associativity law of the free monad](/images/2026/categorical-deep-learning/fig4-chunks.png)

*Figure 4. The associativity law of the free monad, for lists: running a sequence in two chunks, picking up the second where the first stopped, gives the same final state as running it in one go.*

Zero inputs leave the state alone, and running a sequence in two chunks, the second one starting where the first stopped, gives the same result as running it in one go (Figure 4). That is what lets us stream a long input through a network piece by piece. Conversely, any lawful $\\mathrm\{run\}$ comes from exactly one cell, which we recover by running at most one step. So a cell and a lawful network are the same thing, and the paper (its Remark 2.13) announces that this bridge will "derive RNNs and other similar architectures from first principles". Without weights it is a classical theorem. The interesting question is what happens when the cell has weights.

So far a cell has been a plain function, but real frameworks pass parameters explicitly: in JAX you call `apply(params, x)`. The paper makes parameters part of the picture with a 2-category called $\\mathbf\{Para\}$, taken from the work on gradient-based learning mentioned earlier. Its objects are sets, and an arrow from $A$ to $B$ is a *function with parameters*, a pair $\(P\, f\)$ with

$$f \: P \\times A \\to B\.$$

![A parametric map as a box with a parameter wire](/images/2026/categorical-deep-learning/fig5-para-map.png)

*Figure 5. A parametric map, drawn as a box with its parameter wire coming in from above.*

The paper draws such an arrow as a box with the parameter wire coming in from above (Figure 5). Composing two of them puts their parameters side by side, just as stacking layers does:[^bicategory]

$$\(Q\, g\) \\circ \(P\, f\) \= \\big\(P \\times Q\,\\ \(p\, q\, a\) \\mapsto g\(q\, f\(p\, a\)\)\\big\)\.$$

The 2-arrows of $\\mathbf\{Para\}$ are **reparameterizations**. A function $r \: Q \\to P$ turns a model $\(P\, f\)$ into a model $\(Q\, f\'\)$ by computing the old parameters from the new ones:

$$f\'\(q\, a\) \= f\(r\(q\)\, a\)\.$$

Freezing some of the weights is a reparameterization, and so is weight tying: when two maps both take parameters in $P$, their composite expects a pair, and we can feed it a single parameter through the copy map

$$\\Delta \: P \\to P \\times P\, \\qquad \\Delta\(p\) \= \(p\, p\)\.$$

![Weight tying: one parameter copied into two maps](/images/2026/categorical-deep-learning/fig7-weight-tying.png)

*Figure 6. Weight tying: a single parameter $P$ copied into both maps.*

In code, that is calling `f(p, p, x)` instead of `f(p1, p2, x)` (Figure 6). Its partner is the delete map $\! \: P \\to 1$, which feeds a parameter to a map that ignores it.

Now unroll a recurrent network for three steps (Figure 7). Composing the cell with itself in $\\mathbf\{Para\}$ piles the parameters up into $P \\times P \\times P$, which describes three *different* cells, while an RNN uses one $P$, copied into every step. So where do the copies come from?

![An RNN unrolled for three steps with one copied parameter](/images/2026/categorical-deep-learning/fig8-unrolled-rnn.png)

*Figure 7. An RNN unrolled for three steps: one cell, three times, with a single parameter $P$ copied into every step.*

The answer needs one more piece of 2-dimensional vocabulary: in a 2-category a square commutes *strictly* when its two paths are equal, and *laxly* when a 2-arrow, not necessarily invertible, goes from one path to the other. Now repeat the free monad construction with parameters. A cell with weights is a map $f \: P \\times F\(X\) \\to X$, which the paper calls an algebra for the parametric recipe $\\mathbf\{Para\}\(F\)$, and running it along a sequence takes the weights too:

$$\\mathrm\{run\} \: P \\times F\^\*\(X\) \\to X\.$$

The two-chunk path runs the network twice, so as a composite in $\\mathbf\{Para\}$ it takes two sets of weights, $\(p\, q\)$ in $P \\times P$, while the one-chunk path takes a single $p$. The two agree when the second set is a copy of the first:

$$\\mathrm\{run\}\\big\(p\;\\ \\mathrm\{run\}\(p\;\\ x\;\\ \\mathit\{chunk\}\_1\)\;\\ \\mathit\{chunk\}\_2\\big\) \= \\mathrm\{run\}\(p\;\\ x\;\\ \\mathit\{chunk\}\_1\, \\mathit\{chunk\}\_2\)\.$$

![The associativity square with parameters commutes up to copying P](/images/2026/categorical-deep-learning/fig9-lax-chunks.png)

*Figure 8. With parameters, the associativity square of Figure 4 commutes only up to a 2-arrow: the two-chunk path takes two copies of $P$, the one-chunk path takes one, and copying $P$ fills the square.*

So the square of Figure 8 does not commute strictly, since the two paths do not even have the same parameters. It commutes laxly, and the 2-arrow that fills it is the copy map, which cannot be inverted: a pair $\(p\, q\)$ with $p \\neq q$ is not a copy of anything. The unit law behaves the same way: running on zero inputs ignores the weights, so it holds only up to deleting them. The snippet below checks this with the NumPy RNN from before: the two chunks agree with the single run when they share weights, and stop agreeing when the second gets its own.

```python
# Run the first two inputs, then the other three from where we stopped.
xs1, xs2 = xs[:2], xs[2:]
h_mid = rnn_loop(p, xs1, h0)
print(np.allclose(rnn_loop(p, xs2, h_mid), rnn_loop(p, xs1 + xs2, h0)))   # True

# The same two chunks, with a different set of weights for the second one.
q = {name: w + 0.1 for name, w in p.items()}
print(np.allclose(rnn_loop(q, xs2, h_mid), rnn_loop(p, xs1 + xs2, h0)))   # False
```

This is not specific to recurrent networks. The paper's main technical result, Theorem G.10, says that whenever an algebra of this lax kind exists, the reparameterizations that fill its unit and associativity squares make the parameter space a **comonoid**: a copy and a delete that behave as they should, so that copying twice gives the same three copies whichever copy we copy again, and copying and then deleting one of the copies gives back what we started with. In the authors' words, "the fact that we can duplicate or delete entries in vectors—the essence of tying weights—is the informal face of this comonoid structure."

That leads to the paper's headline claim about architectures: recurrent networks, recursive networks and their relatives are "lax algebras for free parametric monads generated by parametric endofunctors". Unpacked: glue together the iterates of a single cell laxly, with copies of $P$ in between, and what comes out is the full network, weight tying included. Its precise form, Conjecture G.12, says that this is an equivalence of categories between cells and networks, the version with weights of the bridge at the start of this section. The cell is the specification and the network is derived from it, as a convolution was derived from translation symmetry.

## The limits and challenges for this language

This is a position paper, and it is fair to read it as one. It has no experiments, no new architecture and no benchmarks; its evidence is that architectures we already know fit into a single framework. So the useful question is not whether it proves everything it says, but which of its claims are theorems, which are conjectures, and which are hopes.

The solid ground comes first. That equivariance is a special case of algebra homomorphisms, and that the standard geometric deep learning architectures can be rederived from it, is the group-theoretic picture retold in categorical language. That folds and unfolds are homomorphisms of algebras and coalgebras, with folding RNNs, recursive networks and several automaton-style networks as instances, is textbook functional programming and coalgebra theory, connected to neural networks by Olah's 2015 post, which the paper credits. The bridge between a recipe and its free monad is classical too. None of this is new mathematics, and it does not need to be: the contribution is to put these results into a single picture of deep learning, and the picture is clean. The new mathematics lives in the appendix, where Theorem G.10, the comonoid result, is proved, with its last step, the check of the comonoid laws, described as "relatively tedious, but straightforward" and not written out.

The headline claim is a different matter. That cells generate whole networks appears in the appendix as **Conjecture G.12**, not as a theorem, and the proof of a supporting corollary (G.11) is "formal and left to the reader". Without parameters, the corresponding statement is the classical theorem we met before adding weights; with parameters and lax squares it is open, as far as we know at the time of writing (December 2026). The derivation of RNNs "from first principles" is therefore a well-supported proposal rather than a finished result.

Even the parts that are proved leave the main design decisions where they were. Theorem G.10 says that weight tying has the shape of copying, but not which weights to tie, or what tying them costs. In the cartesian settings of the paper's examples, copy and delete are the only comonoid structure a parameter space can carry, so the theorem confirms the form of weight tying rather than selecting among alternatives. The authors are candid that this is a feature of the whole approach: their results "rely on choosing the right category to operate in; much like results in geometric deep learning relied on the choice of symmetry group." The framework tells you what to do once you have chosen the right structure, but not how to choose it, nor what to do when the data respects it only approximately, which is the usual case and the subject of a growing literature on relaxed symmetries. In equation discovery, for instance, Chen, Yang and Yu ([Governing Equation Discovery with Relaxed Symmetry Constraints](https://neurips.cc/virtual/2025/122869), 2025) first search with an emphasis on the invariants of a symmetry, to recover a symmetric backbone, and then fine-tune the result with the raw variables to capture the terms that break it. The hard design question moves to a different place; it does not go away.

Then there is what the paper leaves out, starting with the architecture that matters most today. Attention appears only through the geometric deep learning lens, as permutation equivariance, and the authors know it: in a talk a year later, [Tensor Species](https://topos.institute/events/topos-colloquium/slides/2025-02-13.pdf) (Topos Institute, February 2025), Andrew Dudzik put attention under the heading "The Big Problem" and observed that "nobody seems to know a good 'purely algebraic' theory of attention". More generally, the new machinery is demonstrated on recurrent and recursive networks, and the paper does not discuss how the other architectures in wide use today would be derived. Its most ambitious ideas, in the closing section, go further still: networks that can only learn well-typed functions, verifiable reasoning, a theory that accounts for the choice of nonlinearity, and fairness guarantees. They are stated as hopes and hypotheses, with no constructions yet.

One piece of attention does fit the paper's first example: the softmax step reweights a distribution by exponentiated scores, and that reweighting is an action of the group of score vectors on distributions, an algebra for a monad of the form $G \\times \-$. Results going back to Luce (1959) imply that, among such actions that behave well as the context grows, the only continuous ones are softmaxes with a fixed temperature; the rest of attention, and a reason to demand that behavior, are still missing.

None of this takes away from the paper. A position paper is supposed to stake out a direction and make it look worth taking, and this one does: the reader comes away seeing convolutions, folds and weight tying as one idea.

## Why we care

At LambdaClass, much of our work consists of stating precisely what a program should do and then checking that it does it, often with machine-checked proofs (see our [introduction to Lean 4](https://blog.lambdaclass.com/if-it-compiles-it-is-correct-almost-an-introduction-to-lean-4-for-zk-systems-and-engineering-2/)). The gap the paper describes in deep learning, between what a network should respect and the tensor code that implements it, is the same specification-versus-implementation gap we deal with in zero-knowledge systems and compilers. The paper's proposal is a familiar move: describe the object by the structure it must respect, derive the implementation from that, and keep a checkable reason for every design decision, down to each tied weight.

In our previous post we noted that the compiler checks the types, but not the laws. The same holds here: a version of `fold` that skipped every other element would have exactly the same signature as the real one, and a layer that breaks equivariance has the same shapes as one that respects it. Two consequences matter in practice even if the full program never materializes. First, every square in this post can be written as a property-based test today, and the snippets above already are: "move, then layer" against "layer, then move" checks equivariance, and "run in two chunks" against "run once" checks that a recurrent model, or a cached inference path, actually shares its weights and state correctly. Second, the squares are small, precise statements of exactly the kind a proof assistant handles well. Combined with recent work on differentiating through inductive and coinductive types (Nunes and Vákár, 2023), which the paper cites, they point toward networks whose structural guarantees are checked by a type checker rather than hoped for. Work in this direction has started: Vincent Abbott and Gioele Zardini have proposed a compositional notation for the data flows of deep learning models, built on $\\mathbf\{Para\}$, together with a Lean library that, in their words, is agent-generated ([Grab, Drop, Glue](https://arxiv.org/abs/2612.04311), 2026).

## Conclusion

Equivariance, the central idea of geometric deep learning, is what "a map that respects the structure" becomes when the structure is a group action, and the weight sharing of a convolution falls out of solving one equation. Drop the group and keep the square, and folds appear: lists and trees are initial algebras of simple recipes, and the recurrent or recursive network built from a cell is the arrow their universal property provides. The free monad turns a cell into a whole network whose laws say that running in chunks is the same as running at once. Once the weights are part of the picture, those laws hold only up to copying and deleting the weights, and the paper proves that this copy-and-delete structure always appears. That a single cell generates the whole network, weight tying included, is stated precisely and supported by examples, but it is still a conjecture.

Categorical deep learning does not yet give anyone a better model. It gives a precise language in which "this network respects that structure" is a statement you can write down, check and build from. For a field that mostly designs architectures by intuition and validates them by benchmarks, that is a useful thing to have, and the open conjecture at its center is a concrete place to start.

## Further reading

The paper itself is [Position: Categorical Deep Learning is an Algebraic Theory of All Architectures](https://arxiv.org/abs/2402.15332) (Gavranović, Lessard, Dudzik, von Glehn, Araújo and Veličković, ICML 2024); its appendices contain the examples and the 2-categorical results we discussed. Bruno Gavranović's PhD thesis, [Fundamental Components of Deep Learning: A category-theoretic approach](https://arxiv.org/abs/2403.13001) (2024), develops $\\mathbf\{Para\}$ and its relatives at length, building on [Categorical Foundations of Gradient-Based Learning](https://arxiv.org/abs/2103.01931) (Cruttwell, Gavranović, Ghani, Wilson and Zanasi, ESOP 2022). For the symmetry side, see [Geometric Deep Learning: Grids, Groups, Graphs, Geodesics, and Gauges](https://arxiv.org/abs/2104.13478) (Bronstein, Bruna, Cohen and Veličković, 2021) and [Group Equivariant Convolutional Networks](https://arxiv.org/abs/1602.07576) (Cohen and Welling, ICML 2016). Chris Olah's [Neural Networks, Types, and Functional Programming](https://colah.github.io/posts/2015-09-NN-Types-FP/) (2015) is still the friendliest introduction to the idea that recurrent networks are folds. For coalgebras and the machines behind the second half of the table of recipes, see Bart Jacobs, *Introduction to Coalgebra: Towards Mathematics of States and Observation* (Cambridge University Press, 2016).

[^1]: Precisely, the two categories are isomorphic, which is stronger than the equivalence we met at the end of the previous post: the isomorphism sends a functor to the set it picks together with the action it induces, and does nothing to the arrows.

[^bicategory]: Strictly speaking, composing three maps gives parameters in $\(P \\times Q\) \\times R$ or in $P \\times \(Q \\times R\)$, depending on how we bracket, and these sets are isomorphic but not equal. So composition in $\\mathbf\{Para\}$ is associative only up to invertible 2-arrows, which makes it a bicategory in Bénabou's sense. The paper works with it as a 2-category, and so will we.
