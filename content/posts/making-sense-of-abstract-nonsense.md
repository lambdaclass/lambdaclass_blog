+++
title = "Making sense of abstract nonsense"
date = 2026-12-18
path = "making-sense-of-abstract-nonsense"
slug = "making-sense-of-abstract-nonsense"
description = "An introduction to category theory for engineers: categories, functors, universal properties, natural transformations and 2-categories, worked out with linear algebra, groups and Rust generics."

[taxonomies]
tag = ["Math", "Functional Programming", "Rust"]

[extra]
authors = ["LambdaClass"]
feature_image = "/images/2026/making-sense-of-abstract-nonsense/cover.jpg"
math = true
+++

There is a reason, and not a trivial one, for a post about category theory in an engineering blog, or about any mathematical theory, really. For much of the twentieth century, mathematicians, physicists and philosophers argued over the line between "pure" and "applied" mathematics, a line that still shapes university curricula around the world. In 1940, G. H. Hardy took pride in the uselessness of his own field: "No one has yet discovered any warlike purpose to be served by the theory of numbers or relativity." Less than forty years later, modular arithmetic became the basis of public-key cryptography, and elliptic curves followed in the 1980s; today they secure most of what we buy and sign online. The line will blur even faster in the age of AI, when almost all prior knowledge is within reach and ideas from distant fields can be combined at will. Our bet is that, in the end, all of mathematics will be applied mathematics.

Category theory is a good case in point. For decades it was the purest of the pure, nicknamed "abstract nonsense", and today it is proposed as a foundation for the design of neural networks, the subject of our next post. Its story begins with a single word.

## A theory invented to define one word

In the early 1940s, mathematicians Samuel Eilenberg and Saunders Mac Lane were working on a problem in algebraic topology. To study a space, topologists approximate it by simpler combinatorial objects, called complexes, attach a group to each complex, and obtain the group of the space as a limit of the groups of the complexes. Eilenberg and Mac Lane had an isomorphism, part of a so-called universal coefficient theorem, that held for every complex, and they needed it for the space itself. That step is only legitimate if the isomorphism is compatible with all the maps that connect one approximation to the next. Mathematicians had a word for isomorphisms defined by a uniform recipe, without arbitrary choices: they called them *natural*. Everybody recognized a natural isomorphism on sight, but nobody had said what the word meant.

In a short note in 1942, Eilenberg and Mac Lane introduced functors and natural isomorphisms in the setting of groups, and in a long paper in 1945, [General Theory of Natural Equivalences](https://www.ams.org/tran/1945-058-00/S0002-9947-1945-0013131-6/), they introduced categories, together with functors and natural transformations in general. That paper is usually taken as the beginning of category theory.

Its introduction opens with an example familiar to every student of linear algebra, which we can work out by hand in dimension two. Let $L$ be a real vector space of dimension two with a basis $e\_1\, e\_2$, so that every vector $v$ of $L$ can be written as

$$v \= x\\\,e\_1 \+ y\\\,e\_2\.$$

The dual space $L\^\*$ consists of the linear functions from $L$ to $\\mathbb\{R\}$. It has a basis of its own, the dual basis $e\_1\^\*\, e\_2\^\*$, made of the two coordinate functions:

$$e\_1\^\*\(v\) \= x\, \\qquad e\_2\^\*\(v\) \= y\.$$

Both spaces have dimension two, so they are isomorphic, and the basis provides an isomorphism at once. Sending each $e\_i$ to $e\_i\^\*$ gives

$$\\varphi\_e\(x\\\,e\_1 \+ y\\\,e\_2\) \= x\\\,e\_1\^\* \+ y\\\,e\_2\^\*\.$$

This correspondence depends on the basis we started with. To see it, double the first vector of the basis:

$$f\_1 \= 2\\\,e\_1\, \\qquad f\_2 \= e\_2\.$$

In the new basis the same vector $v$ has different coordinates, and the dual basis changes too, because $f\_1\^\*$ has to take the value 1 on the longer vector $f\_1$:

$$v \= \\frac\{x\}\{2\}\\\,f\_1 \+ y\\\,f\_2\, \\qquad f\_1\^\* \= \\frac\{1\}\{2\}\\\,e\_1\^\*\, \\qquad f\_2\^\* \= e\_2\^\*\.$$

The isomorphism built from the new basis in the same way is therefore

$$\\varphi\_f\(x\\\,e\_1 \+ y\\\,e\_2\) \= \\frac\{x\}\{2\}\\\,f\_1\^\* \+ y\\\,f\_2\^\* \= \\frac\{x\}\{4\}\\\,e\_1\^\* \+ y\\\,e\_2\^\*\.$$

It sends $e\_1$ to a quarter of $e\_1\^\*$ instead of $e\_1\^\*$ itself. The factor $\\tfrac\{1\}\{2\}$ enters twice, once through the coordinates and once through the dual basis, and the two factors compound. Every basis gives an isomorphism between $L$ and $L\^\*$, and different bases give different isomorphisms.

However, something neat happens when we take "the dual of the dual" (a perfectly normal thing for a mathematician to do): the double dual $L\^\{\*\*\}$ is the space of linear functions on $L\^\*$, that is, the linear maps that take linear functions to real numbers. Although it reads in a complicated way, one must not be fooled: a vector $v$ defines such a function without any help, by evaluating each linear function at $v$:

$$\\mathrm\{ev\}\(v\)\(\\varphi\) \= \\varphi\(v\)\.$$

No basis appears in this definition. To compare on equal terms, we can still build an isomorphism from $L$ to $L\^\{\*\*\}$ out of a basis, exactly as before, by sending each $e\_i$ to the vector $e\_i\^\{\*\*\}$ of the dual basis of $e\_1\^\*\, e\_2\^\*$. Doubling the first vector of the basis now has opposite effects at the two levels: $f\_1\^\*$ is half of $e\_1\^\*$, so $f\_1\^\{\*\*\}$ has to be twice $e\_1\^\{\*\*\}$ to take the value 1 on it. Hence

$$\\psi\_f\(x\\\,e\_1 \+ y\\\,e\_2\) \= \\frac\{x\}\{2\}\\\,f\_1\^\{\*\*\} \+ y\\\,f\_2\^\{\*\*\} \= x\\\,e\_1\^\{\*\*\} \+ y\\\,e\_2\^\{\*\*\} \= \\psi\_e\(x\\\,e\_1 \+ y\\\,e\_2\)\.$$

This time the two factors cancel, and they cancel for every change of basis, because the recipe always produces the evaluation map. For any basis and any indices $i$ and $j$,

$$\\mathrm\{ev\}\(e\_i\)\(e\_j\^\*\) \= e\_j\^\*\(e\_i\) \= e\_i\^\{\*\*\}\(e\_j\^\*\)\,$$

since both sides are 1 when $i$ equals $j$ and 0 otherwise.

So the isomorphism from $L$ to $L\^\{\*\*\}$ can be written without choosing anything, and the same formula works for every finite-dimensional vector space at once, whatever its dimension. This is what Eilenberg and Mac Lane meant by calling it "natural": it is "given simultaneously for all finite-dimensional vector spaces." The difference also matters for the problem we started with. An isomorphism that depends on a choice of basis has no reason to be compatible with linear maps, which need not respect the bases chosen on each side, while the evaluation map is compatible with all of them, as we will check later. That compatibility is exactly what a passage to the limit requires.

To turn "simultaneously" into actual mathematics, they first had to say what *all* vector spaces, together with all the linear maps between them, are as a single object of study. That object is a category. Then they had to say what taking the double dual is, as an operation that acts both on spaces and on the maps between them. That is a functor. Only then could they state what makes $L \\to L\^\{\*\*\}$ special: it is a natural transformation.

In this post we build up the basic notions on which the rest of the theory rests, basically through examples: sets, groups, vector spaces and some small examples from programming languages.

## Categories: put the arrows first

A **category** $\\mathcal\{C\}$ has **objects** and, between any two objects $A$ and $B$, a collection of **arrows** $f \: A \\to B$, also called morphisms. Arrows compose when they meet: an arrow $f \: A \\to B$ followed by an arrow $g \: B \\to C$ gives an arrow $g \\circ f \: A \\to C$. Every object $A$ has an identity arrow $\\mathrm\{id\}\_A \: A \\to A$. Two rules complete the definition: composition is associative, and identities change nothing,

$$h \\circ \(g \\circ f\) \= \(h \\circ g\) \\circ f\, \\qquad f \\circ \\mathrm\{id\}\_A \= f \= \\mathrm\{id\}\_B \\circ f\.$$

The first examples are the ones Eilenberg and Mac Lane had in mind: in the category $\\mathbf\{Set\}$ the objects are sets and the arrows are functions; in the category $\\mathbf\{Grp\}$ the objects are groups and the arrows are group homomorphisms; and in $\\mathbf\{Vect\}\_k$ the objects are vector spaces over a field $k$ and the arrows are linear maps. In all three, composition is the usual composition of functions, and the two rules hold because they hold for functions.

What is new is that the arrows are part of the definition, on the same footing as the objects. Mac Lane put it this way: "Category theory asks of every type of Mathematical object: 'What are the morphisms?'" The answer changes what we study: the same groups, with all functions between their underlying sets as arrows, form a category in which the group structure plays no role at all.

The refreshing observation is that nothing in the definition says that objects must be sets or that arrows must be functions, and some of the most useful categories are of neither kind—this flexibility allows the concept of category not only to abstract "all vector spaces simultaneously" but also to bring very concrete, everyday structures within its reach.

For instance, draw a category with a dot for each object and an arrow for each arrow, and you get a directed graph, possibly with loops and with several edges between the same two vertices. The converse does not hold, because a category has more structure than its picture: every path of arrows has a composite (dashed in Figure 1a), every object has an identity, and composition obeys the two rules. A category is a directed graph that knows how to compose its paths.

![Three small categories](/images/2026/making-sense-of-abstract-nonsense/fig1-small-categories.png)

*Figure 1. Three small categories. Identity arrows are not drawn, and composites appear only in (a), dashed.*

Known structures can be thought of as categories themselves, too: groups are categories. Namely, a group $G$ can be seen as a category with a single object, written $\\mathbf\{B\}G$, whose arrows are the elements of $G$ and whose composition is the multiplication of $G$. The loop of Figure 1b is an example: once we impose $s \\circ s \= \\mathrm\{id\}$, its only arrows are $\\mathrm\{id\}$ and $s$, and they compose like the two elements of the group $\\mathbb\{Z\}\/2$.

At the other extreme, a category with at most one arrow between any two objects is a **preordered set**: write $a \\le b$ when there is an arrow $a \\to b$, and composition and identities become transitivity and reflexivity. The divisors of 12 in Figure 1c are an example, with an arrow from $a$ to $b$ when $a$ divides $b$.

Small categories like these are where definitions can be checked by hand, and together they show how far the word reaches: a category can be a directed graph that knows how to compose, a group, or a preordered set.

## Functors: constructions that carry their arrows along

Not only do categories provide a language sufficiently flexible to frame the most diverse theories, but true richness appears when categories interact with each other through maps that are compatible with arrow composition—one of the key ideas Eilenberg and Mac Lane needed in their algebraic study of geometric spaces. That notion is the functor.

A **functor** $F \: \\mathcal\{C\} \\to \\mathcal\{D\}$ sends each object $A$ of $\\mathcal\{C\}$ to an object $F\(A\)$ of $\\mathcal\{D\}$, and each arrow $f \: A \\to B$ to an arrow $F\(f\) \: F\(A\) \\to F\(B\)$, in a way that respects composition and identities:

$$F\(g \\circ f\) \= F\(g\) \\circ F\(f\)\, \\qquad F\(\\mathrm\{id\}\_A\) \= \\mathrm\{id\}\_\{F\(A\)\}\.$$

The action on arrows is the half that matters. The 1945 paper insists that "whenever new abstract objects are constructed in a specified way out of given ones, it is advisable to regard the construction of the corresponding induced mappings on these new objects as an integral part of their definition."

The simplest functors forget. Sending each group to its underlying set, and each homomorphism to the same map seen as a plain function, is a functor $U \: \\mathbf\{Grp\} \\to \\mathbf\{Set\}$, and there is a similar $U \: \\mathbf\{Vect\}\_k \\to \\mathbf\{Set\}$. Other functors build. The free vector space functor sends a set $S$ to the space $k\^\{\(S\)\}$ of finite formal linear combinations of elements of $S$, which has $S$ as a basis, and a function $S \\to T$ to the linear map that extends it.

Programmers use functors every day, often without the name. Take as objects the types of a programming language and as arrows the functions between them that have no side effects; with ordinary composition, this is a category. A generic type such as `Tree<T>` below assigns a type to every type, which is the object part of a functor. The arrow part is the `map` method: it turns a function `f` from `A` to `B` into a function from `Tree<A>` to `Tree<B>`, applying `f` at every node and keeping the shape of the tree. The two functor laws become two assertions:

```rust
// A tree is a functor: `Tree<T>` is the object part, `map` is the arrow part.
#[derive(Debug, Clone, PartialEq)]
struct Tree<T> {
    value: T,
    children: Vec<Tree<T>>,
}

impl<T> Tree<T> {
    // A function f from A to B induces a function from Tree<A> to Tree<B>.
    fn map<U>(self, f: &impl Fn(T) -> U) -> Tree<U> {
        Tree {
            value: f(self.value),
            children: self.children.into_iter().map(|c| c.map(f)).collect(),
        }
    }
}

fn leaf<T>(value: T) -> Tree<T> {
    Tree { value, children: vec![] }
}

fn main() {
    let t = Tree { value: 1, children: vec![leaf(2), leaf(3)] };
    let f = |x: i32| x * 10;
    let g = |x: i32| format!("<{x}>");

    // Identities go to identities...
    assert_eq!(t.clone().map(&|x| x), t);
    // ...and composites go to composites.
    assert_eq!(t.clone().map(&|x| g(f(x))), t.clone().map(&f).map(&g));
    println!("{:?}", t.map(&f).map(&g));
}
```

The compiler checks the types, but not the laws. A version of `map` that also reversed the order of the children would have exactly the same signature, yet mapping the identity function would no longer give back the same tree, so it would not define a functor. This is the advice of the 1945 paper in modern dress: the induced maps are an integral part of the definition, and so are the equations they satisfy. The standard library's `Vec<T>` is a functor in the same way, with mapping over the elements as its action on functions, and it will be our example when we reach natural transformations.

Functors compose, so small categories and the functors between them form a category of their own, $\\mathbf\{Cat\}$. (Restricting to small categories, whose objects and arrows form sets, avoids the paradoxes of a category of all categories.) This will matter when we reach 2-categories.

## Universal properties: describing an object by its arrows

One of the powerful consequences of arrows between objects is that this theory is a convenient framework to express relations between objects, and this is essentially the formalism of interfaces and of transformations that are compatible with them. These ideas will keep showing up in the most intriguing and surprising guises—and furthermore hint at a promising role of category theory as a theory of composition and architecture. Let's start with a basic example to depict a typical instance of a universal property.

The Cartesian product is a familiar construct one learns in elementary school. It lets us form catalogues, index collections of objects, or describe the Cartesian plane as $\\mathbb\{R\} \\times \\mathbb\{R\}$. From the perspective of category theory, the Cartesian product in $\\mathbf\{Set\}$, traditionally denoted $A \\times B$, comes with two projections, $\\pi\_A$ and $\\pi\_B$. It has a property that sounds trivial: for any set $Z$ and any two functions $f \: Z \\to A$ and $g \: Z \\to B$, there is exactly one function $u \: Z \\to A \\times B$ with

$$\\pi\_A \\circ u \= f\, \\qquad \\pi\_B \\circ u \= g\,$$

namely $u\(z\) \= \(f\(z\)\, g\(z\)\)$. The property mentions only arrows, so it makes sense in any category. This leads to the general definition:

A **product** of $A$ and $B$ is an object $P$ with two arrows $\\pi\_A \: P \\to A$ and $\\pi\_B \: P \\to B$ such that every pair of arrows $Z \\to A$ and $Z \\to B$ factors through exactly one arrow $Z \\to P$ (Figure 2). A definition of this kind, which characterizes an object by how all other objects map into it or out of it, is called a **universal property**.

![The universal property of the product](/images/2026/making-sense-of-abstract-nonsense/fig2-universal.png)

*Figure 2. A universal property: the product. The dashed arrow is the one that the property guarantees to exist and to be unique.*

The same definition gives the expected answer elsewhere. In $\\mathbf\{Vect\}\_k$ the product of $V$ and $W$ is the direct sum $V \\oplus W$, the pairs $\(v\, w\)$ with componentwise operations. More surprisingly, if you consider the divisors of 12 (Figure 1c), an object with arrows to $a$ and to $b$ is a common divisor of $a$ and $b$, and the universal property asks that every common divisor divide it: the product of $a$ and $b$ is their greatest common divisor, so the product of 4 and 6 is 2.

When a product exists (not every category has products: in a category with two objects and only their identity arrows, the two objects have no product), it is unique up to a unique isomorphism, and the proof shows the style of the whole subject. Suppose $P$ and $P\'$ are both products of $A$ and $B$. The universal property of $P\'$ gives exactly one arrow $P \\to P\'$ compatible with the projections, and that of $P$ gives exactly one arrow back. Their composite is an arrow $P \\to P$ compatible with the projections, and so is $\\mathrm\{id\}\_P$. The universal property of $P$ says there is only one such arrow, so the composite is the identity, and the same holds the other way around. The argument never looks inside $P$, and it works in every category at once. This is what mathematicians mean by abstract nonsense.

## Natural transformations: what the theory was for

We can now (finally!) state Eilenberg and Mac Lane's definition. Let $F$ and $G$ be two functors from $\\mathcal\{C\}$ to $\\mathcal\{D\}$. A **natural transformation** $\\alpha \: F \\Rightarrow G$ is a family of arrows $\\alpha\_A \: F\(A\) \\to G\(A\)$ in $\\mathcal\{D\}$, one for each object $A$ of $\\mathcal\{C\}$, such that for every arrow $f \: A \\to B$ of $\\mathcal\{C\}$

$$G\(f\) \\circ \\alpha\_A \= \\alpha\_B \\circ F\(f\)\.$$

![The naturality square](/images/2026/making-sense-of-abstract-nonsense/fig3-naturality-square.png)

*Figure 3. Naturality: the square commutes for every arrow $f$ of $\\mathcal\{C\}$.*

The equation is a commuting square (Figure 3): going across with $\\alpha$ and then down with $G$ gives the same result as going down with $F$ and then across. The components $\\alpha\_A$ are chosen once and for all, and they are compatible with every arrow of $\\mathcal\{C\}$. That is the precise meaning of "given simultaneously for all" objects. A natural transformation whose components are all isomorphisms is a **natural isomorphism**.

Eilenberg and Mac Lane's seminal paper is explicit about priorities: "The whole concept of a category is essentially an auxiliary one," and they add: "our basic concepts are essentially those of a functor and of a natural transformation." Decades later, in [Categories for the Working Mathematician](https://link.springer.com/book/10.1007/978-1-4757-4721-8), the textbook that codified the field, Mac Lane summed up the order of the definitions in a single sentence: "As Eilenberg-Mac Lane first observed, 'category' has been defined in order to be able to define 'functor' and 'functor' has been defined in order to be able to define 'natural transformation'."

But hey, what do natural transformations look like? Take, for instance, the evaluation map from the introduction, now for every vector space at once: $\\mathrm\{ev\}\_V \: V \\to V\^\{\*\*\}$ sends a vector $v$ to the function that evaluates linear functions at $v$. The double dual is a functor: it sends a linear map $f \: V \\to W$ to the linear map $f\^\{\*\*\} \: V\^\{\*\*\} \\to W\^\{\*\*\}$ given by

$$f\^\{\*\*\}\(\\xi\)\(\\psi\) \= \\xi\(\\psi \\circ f\)$$

for every $\\xi$ in $V\^\{\*\*\}$ and every linear function $\\psi$ on $W$. To check naturality, follow a vector $v$ along both paths of Figure 4:

$$f\^\{\*\*\}\(\\mathrm\{ev\}\_V\(v\)\)\(\\psi\) \= \\psi\(f\(v\)\) \= \\mathrm\{ev\}\_W\(f\(v\)\)\(\\psi\)\.$$

![Naturality of the evaluation map](/images/2026/making-sense-of-abstract-nonsense/fig4-double-dual.png)

*Figure 4. Naturality of the evaluation map. Here $F$ is the identity functor and $G$ is the double dual.*

The square commutes, so $\\mathrm\{ev\}$ is a natural transformation from the identity functor to the double dual, and on finite-dimensional spaces, where every $\\mathrm\{ev\}\_V$ is an isomorphism, it is a natural isomorphism. This is the compatibility with linear maps that the introduction promised. For the single dual nothing of the kind exists: Eilenberg and Mac Lane showed that no rule can pick an isomorphism $V \\to V\^\*$ for every space compatibly with linear maps, and they called such isomorphisms "unnatural".

For groups, natural transformations are a familiar notion under another name. Between two actions of a group $G$ on sets $X$ and $Y$, viewed as functors $\\mathbf\{B\}G \\to \\mathbf\{Set\}$, a natural transformation has a single component, a function $a \: X \\to Y$, and naturality says that

$$a\(g \\cdot x\) \= g \\cdot a\(x\) \\qquad \\text\{for every \} g \\text\{ in \} G\.$$

That is an **equivariant** map, the central notion of geometric deep learning. Our next post describes a group action in another way, as an algebra for the recipe $G \\times \-$, and this same square reappears there as an algebra homomorphism.

Programmers meet natural transformations as polymorphic functions. Reversing a vector turns a `Vec<T>` into a `Vec<T>` for every element type `T`, so it has one component for each type, like a natural transformation from the functor `Vec` to itself. Naturality says that it makes no difference whether we first apply a function to every element and then reverse, or first reverse and then apply the function. Sorting also has one component for each type, as long as the type is ordered, but for sorting the order of the two steps matters:

```rust
fn map<A, B>(v: Vec<A>, f: impl Fn(A) -> B) -> Vec<B> {
    v.into_iter().map(f).collect()
}

fn reversed<T>(mut v: Vec<T>) -> Vec<T> {
    v.reverse();
    v
}

fn sorted<T: Ord>(mut v: Vec<T>) -> Vec<T> {
    v.sort();
    v
}

fn main() {
    let v = vec![3, 1, 2];
    let neg = |x: i32| -x;

    // Reversing commutes with mapping: both sides are [-2, -1, -3].
    assert_eq!(reversed(map(v.clone(), neg)), map(reversed(v.clone()), neg));

    // Sorting does not: [-3, -2, -1] on the left, [-1, -2, -3] on the right.
    assert_ne!(sorted(map(v.clone(), neg)), map(sorted(v), neg));
}
```

Reversing moves the elements according to their positions and never looks at them, so it cannot tell whether a function was applied before or after. Sorting moves them according to their values, so applying a function first can change where each element ends up.

Philip Wadler's [Theorems for free!](https://doi.org/10.1145/99370.99404) (1989) shows that this is no accident: in a language with parametric polymorphism, every polymorphic function satisfies a theorem that can be read off its type, and for a function from `F<T>` to `G<T>` that theorem is naturality. Rust generics behave this way as long as the code has no side effects and does not inspect `T`. Reversing never does. Sorting does, through the order that the bound `T: Ord` makes available, and its free theorem only covers the functions that preserve that order. Mathlib, the mathematical library of the Lean proof assistant, defines a natural transformation as a structure with two fields, the components (`app`) and the commuting squares (`naturality`).

The vocabulary came from what Mac Lane called "the pleasure of purloining words from the philosophers": *category* from Aristotle and Kant, *functor* from Rudolf Carnap's *Logische Syntax der Sprache*, and *natural transformation* from the informal usage of the time. In Mac Lane's words, categories were used "chiefly as a language, notably and effectively" in the axioms for homology that Eilenberg and Norman Steenrod published in 1952, and would-be researchers "may have been discouraged by the widespread pragmatic distrust of 'general abstract nonsense'", a phrase usually credited to Steenrod himself. The distrust faded and the phrase stayed, now used with affection, as in the title of this post.

## Arrows between arrows: 2-categories

Before the definitions, a picture may help. Draw each category as a point and each functor as an arrow from one point to another. A natural transformation $\\alpha \: F \\Rightarrow G$ is not one more arrow of this kind, because it does not go from a category to a category: it goes from the functor $F$ to the functor $G$, two arrows that share their endpoints. We draw it as a double arrow in the region between them, as if it were a surface stretched from one path to the other (Figure 5). Topologists know this picture well. A homotopy deforms a path into another one with the same endpoints, and homotopies can be glued in two ways: one after the other, deforming a first path into a second and the second into a third, or side by side, along paths that meet end to end. Natural transformations can be glued in the same two ways, and a 2-category is the structure that keeps track of both.

In formulas, given $\\alpha \: F \\Rightarrow G$ and $\\beta \: G \\Rightarrow H$ between functors from $\\mathcal\{C\}$ to $\\mathcal\{D\}$, the **vertical composite** $\\beta \\cdot \\alpha \: F \\Rightarrow H$ (Figure 5) has components

$$\(\\beta \\cdot \\alpha\)\_A \= \\beta\_A \\circ \\alpha\_A\.$$

![Vertical composition of natural transformations](/images/2026/making-sense-of-abstract-nonsense/fig5-vertical.png)

*Figure 5. Vertical composition: natural transformations glued one after the other. Each double arrow between two functors is a natural transformation.*

Given $\\alpha \: F \\Rightarrow G$ between functors $\\mathcal\{C\} \\to \\mathcal\{D\}$ and $\\beta \: H \\Rightarrow K$ between functors $\\mathcal\{D\} \\to \\mathcal\{E\}$, the **horizontal composite** $\\beta \* \\alpha \: H \\circ F \\Rightarrow K \\circ G$ has components

$$\(\\beta \* \\alpha\)\_A \= \\beta\_\{G\(A\)\} \\circ H\(\\alpha\_A\) \= K\(\\alpha\_A\) \\circ \\beta\_\{F\(A\)\}\,$$

where the two expressions agree because $\\beta$ is natural (Figure 6).

![Horizontal composition of natural transformations](/images/2026/making-sense-of-abstract-nonsense/fig6-horizontal.png)

*Figure 6. Horizontal composition: natural transformations glued side by side.*

The two compositions are compatible: composing vertically and then horizontally gives the same result as composing horizontally and then vertically. For further transformations $\\alpha\' \: G \\Rightarrow G\'$ and $\\beta\' \: K \\Rightarrow K\'$, this is the **interchange law**,

$$\(\\beta\' \\cdot \\beta\) \* \(\\alpha\' \\cdot \\alpha\) \= \(\\beta\' \* \\alpha\'\) \\cdot \(\\beta \* \\alpha\)\.$$

So $\\mathbf\{Cat\}$ has three layers of structure: categories, functors and natural transformations. A **2-category** is a structure with exactly these three layers: objects, arrows between objects, called 1-arrows, and arrows between parallel 1-arrows, called 2-arrows. For each pair of objects, the 1-arrows between them and the 2-arrows between those form a category under vertical composition. Composition of 1-arrows extends to a horizontal composition of 2-arrows, and the interchange law, associativity and the identity rules hold. The general notion took shape in the 1960s, with Charles Ehresmann's double categories and Jean Bénabou's work on 2-categories and, in 1967, on bicategories, in which composition of 1-arrows is associative and unital only up to specified invertible 2-arrows.

Our examples become 2-categories too. Return to groups as one-object categories. A homomorphism $f \: G \\to H$ is a functor $\\mathbf\{B\}G \\to \\mathbf\{B\}H$, and a natural transformation $f \\Rightarrow g$ between two homomorphisms has a single component, an element $h$ of $H$, subject to the naturality condition

$$g\(x\)\\\,h \= h\\\,f\(x\)\, \\quad \\text\{that is\,\} \\quad g\(x\) \= h\\\,f\(x\)\\\,h\^\{\-1\}\, \\qquad \\text\{for every \} x \\text\{ in \} G\.$$

![A 2-arrow between group homomorphisms is a conjugation](/images/2026/making-sense-of-abstract-nonsense/fig7-conjugation.png)

*Figure 7. In the 2-category of groups, a 2-arrow is a conjugation.*

A 2-arrow is a conjugation (Figure 7). In this 2-category of groups, two homomorphisms are linked by a 2-arrow exactly when they are conjugate. The homomorphisms from $\\mathbb\{Z\}\/2$ to $S\_3$ that send the generator to $\(1\\\,2\)$ and to $\(1\\\,3\)$ are different arrows, but conjugating by $\(2\\\,3\)$ turns one into the other, so they are isomorphic as 1-arrows.

The 2-categorical view also changes what it means for two categories to be "the same". Asking for functors $F \: \\mathcal\{C\} \\to \\mathcal\{D\}$ and $G \: \\mathcal\{D\} \\to \\mathcal\{C\}$ with

$$G \\circ F \= \\mathrm\{Id\}\_\{\\mathcal\{C\}\}\, \\qquad F \\circ G \= \\mathrm\{Id\}\_\{\\mathcal\{D\}\}$$

is usually too strict, and an **equivalence** only asks for natural isomorphisms

$$G \\circ F \\cong \\mathrm\{Id\}\_\{\\mathcal\{C\}\}\, \\qquad F \\circ G \\cong \\mathrm\{Id\}\_\{\\mathcal\{D\}\}\.$$

An example closes the circle with linear algebra. In the category $\\mathbf\{Mat\}\_k$, the objects are the natural numbers and the arrows $n \\to m$ are the $m \\times n$ matrices over $k$, composed by multiplication. Sending $n$ to $k\^n$ and each matrix to its linear map is an equivalence between $\\mathbf\{Mat\}\_k$ and the category $\\mathbf\{FinVect\}\_k$ of finite-dimensional vector spaces. A functor in the other direction has to choose a basis for every space, the kind of choice Eilenberg and Mac Lane objected to, but all such choices give naturally isomorphic functors, so no categorical statement depends on which one was made.

## Conclusion

As we anticipated when we met universal properties, category theory earns a place in an engineering blog because it is a theory of interfaces. A universal property specifies an object by how everything else can interact with it, says nothing about how it is built, and guarantees that any two implementations meeting it are interchangeable through exactly one compatible isomorphism. That is the discipline we try to follow when we specify a protocol or a compiler pass before writing it. Naturality is the matching discipline for transformations: a generic function that commutes with every `map` makes no choice that depends on the type, so it can be moved or fused around other code without changing the result, and the square that says so can be checked mechanically, by testing or by proof.

Check out our blog for the upcoming post in this series, in which we put these notions to work on [Categorical Deep Learning](https://arxiv.org/abs/2402.15332). That paper proposes to derive neural network architectures from the structures they have to respect, and in it recurrent networks satisfy equations that hold only up to a 2-arrow.

## Further reading

The introduction of the original paper is still the best short motivation for the subject: Eilenberg and Mac Lane, [General Theory of Natural Equivalences](https://www.ams.org/tran/1945-058-00/S0002-9947-1945-0013131-6/) (1945). Mac Lane's [Categories for the Working Mathematician](https://link.springer.com/book/10.1007/978-1-4757-4721-8) (second edition, 1998) is the standard reference, and its chapter notes amount to a history of the field by one of its founders. For a first course, Tom Leinster's [Basic Category Theory](https://arxiv.org/abs/1612.09375) is short and organized around universal properties, and Emily Riehl's [Category Theory in Context](https://math.jhu.edu/~eriehl/context) draws its examples from across mathematics; both are free online. Programmers may prefer Bartosz Milewski's [Category Theory for Programmers](https://bartoszmilewski.com/2014/10/28/category-theory-for-programmers-the-preface/), with examples in Haskell, together with Philip Wadler's [Theorems for free!](https://doi.org/10.1145/99370.99404) for the connection between polymorphism and naturality. The [Stanford Encyclopedia of Philosophy entry on category theory](https://plato.stanford.edu/entries/category-theory/) covers the history of the subject and the philosophical debates around it.
