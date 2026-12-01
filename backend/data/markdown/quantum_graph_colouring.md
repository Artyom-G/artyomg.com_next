<title>Quantum Graph Colouring | Portfolio of Artyom Gabtraupov</title>

# Project Overview

**Simple Quantum Algorithms for (Δ+1)-Colouring in the Neighbourhood Model** is a theoretical computer science research paper I led at the **University of Waterloo**. It started as a UR2PhD research project in Fall 2025, which I later developed into a full paper.

Graph colouring means giving every node of a network a colour so that no two connected nodes share one. If no node has more than Δ neighbours, Δ+1 colours are always enough, and the classic *greedy* algorithm finds such a colouring by checking each node's neighbours one by one.

We asked how much faster a **quantum computer** can do this. We give a simple quantum algorithm that needs far fewer looks at the graph than any classical algorithm, and it answers an open question from recent work by Ferber, Hardiman and Chen.

# The Team

- **Artyom Gabtraupov** (me), undergraduate, University of Waterloo. I led the project.
- **Ike Yang**, undergraduate, University of Waterloo, who carried out most of the mathematical analysis.
- **Hannah Wiens** and **Grace Pu**, undergraduates, University of Waterloo, who took part in the project meetings and discussions.
- **Helia Yazdanyar** and **Sepehr Assadi**, University of Waterloo, who proposed the original question and supervised the project.

# My Contribution

I designed the algorithms, developed their quantum components, and wrote the paper.

# The Problem

Algorithms that work on huge graphs often cannot afford to read the whole graph. Instead we count **queries**: how many times the algorithm has to ask the graph a question, such as "who is the 5th neighbour of this node?" (the *neighbourhood model*) or "are these two nodes connected?" (the *adjacency model*).

The greedy algorithm reads every neighbour list, which costs about n·Δ queries for a graph with n nodes. Classically, the best possible in general is about n<sup>3/2</sup>. Quantum computers can search a list of N items with only about √N queries using **Grover search**, and recent work used this to reach about n<sup>4/3</sup>. Ferber, Hardiman and Chen pointed out that a quantum neighbourhood-model algorithm using about n√Δ queries would push this down to n<sup>5/4</sup>, and left finding one open.

# Approach

1. **Greedy colouring in a random order.** Process the nodes in a uniformly random order. For each node, repeatedly pick a random candidate colour until it is free.
2. **Quantum colour checks.** Check whether any neighbour already has the candidate colour using quantum search (BBHT, a version of Grover search) over the node's neighbour list, costing about √(degree) queries instead of reading the whole list.
3. **Counting the trials.** Because the order is random, a node expects only a logarithmic number of tries before it finds a free colour. Summing over all nodes gives the final bound.
4. **Combining two algorithms.** A second algorithm flips the search around and looks through each *colour class* for a neighbour instead. It is cheap exactly when Δ is large, so running whichever algorithm suits the graph gives the best of both.

# The Results

<div>
<ol aria-label="The main results of the quantum graph colouring paper" style="list-style: none; padding: 0; margin: 1.5rem 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 0.75rem;">
<li class="glass" style="border-radius: 0.875rem; padding: 1rem 1.1rem; margin: 0; line-height: 1.5;"><span style="display: block; color: #c4b5fd; font-size: 0.75rem; font-weight: 700; letter-spacing: 0.15em;">01</span><strong>Neighbourhood Model: Õ(n√Δ)</strong><span style="display: block; color: #d1d5db; font-size: 0.95rem; margin-top: 0.35rem;">A quantum (Δ+1)-colouring algorithm using about n√Δ queries, answering the open question. It is even faster on sparse or irregular graphs.</span></li>
<li class="glass" style="border-radius: 0.875rem; padding: 1rem 1.1rem; margin: 0; line-height: 1.5;"><span style="display: block; color: #c4b5fd; font-size: 0.75rem; font-weight: 700; letter-spacing: 0.15em;">02</span><strong>General Model: Õ(n<sup>5/4</sup>)</strong><span style="display: block; color: #d1d5db; font-size: 0.95rem; margin-top: 0.35rem;">Combined with a colour-class search, it improves the best known quantum bound from about n<sup>4/3</sup> to n<sup>5/4</sup> queries.</span></li>
<li class="glass" style="border-radius: 0.875rem; padding: 1rem 1.1rem; margin: 0; line-height: 1.5;"><span style="display: block; color: #c4b5fd; font-size: 0.75rem; font-weight: 700; letter-spacing: 0.15em;">03</span><strong>(deg+1)-Colouring</strong><span style="display: block; color: #d1d5db; font-size: 0.95rem; margin-top: 0.35rem;">Every node gets a colour from 1 to its own degree + 1, a stronger guarantee than Δ+1 colours overall.</span></li>
<li class="glass" style="border-radius: 0.875rem; padding: 1rem 1.1rem; margin: 0; line-height: 1.5;"><span style="display: block; color: #c4b5fd; font-size: 0.75rem; font-weight: 700; letter-spacing: 0.15em;">04</span><strong>Sorted Neighbour Lists</strong><span style="display: block; color: #d1d5db; font-size: 0.95rem; margin-top: 0.35rem;">If neighbour lists are sorted, binary search replaces adjacency queries, so the n<sup>5/4</sup> bound holds with neighbour queries alone.</span></li>
</ol>
</div>

# Key Results

- **The algorithm is simple.** It is the classical greedy algorithm, with a random processing order and quantum search for each colour check.
- **It answers an open question.** Ferber, Hardiman and Chen asked for a quantum neighbourhood-model (Δ+1)-colouring algorithm with about n√Δ queries. Ours achieves this, with only logarithmic overhead.
- **It improves the best known quantum bound** for (Δ+1)-colouring in the general model, from about n<sup>4/3</sup> to n<sup>5/4</sup> queries.
- **The analysis is self-contained.** None of our results depend on the analysis in prior work, including the colour-class algorithm we combine with.

# Why It Matters

Graph colouring underlies scheduling, register allocation, and frequency assignment, and it is one of the classic test problems for *sublinear* algorithms, which answer questions about huge inputs without reading all of them. Our result shows that a simple, almost classical algorithm can take full advantage of quantum search for this problem.

The paper is open about what remains. The best known quantum lower bound is about n queries, so there is still a gap to our n<sup>5/4</sup>, and whether our bounds are optimal is left as an open problem.

# Read the Paper

The paper is currently being finalized with my co-authors. A link to the arXiv preprint will be added here once it is posted.
