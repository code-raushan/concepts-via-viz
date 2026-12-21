# AGENTS.md

## Mission

This repository contains HTML based web visualizations that teach topics in Mathematics, Artificial Intelligence, and Computer Science from first principles.

Every visualization must leave the reader with a working mental model. The reader should finish the page able to:

1. Explain the idea in plain language.
2. Write down the core equation or definition and say what each part means, where it comes from, why it has this shape, and how it is used.
3. Trace a small example by hand.
4. Read and write a short piece of code that implements the idea, with a clear picture of shapes, data flow, and library calls.
5. Predict what happens when an input or parameter changes.
6. Recognize common mistakes and know where the idea stops applying.
7. Build on the idea in a larger project or in the next topic.
8. Say where the idea came from, what it looks like in current practice, and which questions remain open.

The page must make itself self-contained for a reader who knows basic algebra and basic programming. Every visualization includes the math primer and code primer it needs, explains equations and snippets in full, and gives the idea historical and present day context. Optimize for understanding, not for page length, visual flash, or coverage of a whole field.

These instructions apply to every request to create, revise, extend, or review a visualization in this repository. The current user request takes priority over defaults in this file. When a default is changed, follow the user and mention the change in the final response.

---

## 1. Non-negotiable rules

1. **Teach from first principles.** Start with the simplest concrete case. Build up to the general rule. Never hide the main step behind phrases such as "it can be shown", "clearly", or "by definition".
2. **Use the Feynman method.** Explain the idea in simple words first, show where a naive explanation fails, build the real explanation step by step, use several representations, and finish with a check that exposes gaps in understanding. Section 3 gives the full method.
3. **Use extremely simple language.** Prefer short sentences, common words, and concrete examples. Introduce a term only when the reader needs it, then define it immediately.
4. **Never use em dashes.** Do not use the Unicode em dash character (U+2014) or the HTML entity `&mdash;`. Also avoid the en dash character in prose; write "to" for ranges. Use commas, colons, parentheses, or separate sentences instead. This applies everywhere: visible text, headings, alt text, comments, labels, titles, and commit messages.
5. **Build the prerequisites into the page.** Assume only basic algebra and basic programming. Include a math primer for every mathematical tool the page depends on, and a code primer for every programming or machine learning pattern the snippets use. Link the main text back to the relevant primer entry. Do not hide prerequisites behind "as we know" or "it is easy to see".
6. **Explain every equation completely.** No equation appears alone. For every important equation, give its background, define every symbol, read it in words, explain why it has this shape, derive it, show how it is used and why it matters, test it on numbers, and state its limits. Section 5 gives the standard.
7. **Include code whenever it helps, and explain every snippet completely.** Code should make the idea concrete, not decorate the page. Each snippet needs its background, a shape or data flow illustration, a step by step walkthrough, its output, a reason each part exists, and a prompt for changing it. Section 6 gives the standard.
8. **Make the visualization genuinely interactive.** Every page must have at least one interaction that helps the reader test or break a mental model. A slider that only changes a color is not enough.
9. **Give historical, current, and future context.** Explain where the idea came from, what problem it solved, what is true about it today, and what directions people are actively pursuing. State the date of any current snapshot, cite sources for historical and current claims, and label speculation as speculation. Section 7 gives the standard.
10. **Verify before delivering.** Check the math, run the code, open the page in a browser, test the interactions at desktop and mobile widths, check the console, and scan for forbidden punctuation. A page that has not been opened is not finished.
11. **Accuracy beats speed.** If a claim, derivation, library detail, or current state of the field cannot be verified, check a reliable source or leave it out. Never fill a gap with confident sounding text, and never present a vendor claim as an independent fact.
12. **Remove filler.** No marketing language, no motivational fluff, no "in today's fast paced world", no long introductions before the first useful idea.
13. **Preserve authorship and license.** This repository belongs to Raushan Kumar and is licensed under Creative Commons Attribution-NonCommercial 4.0 International (CC BY-NC 4.0). Commercial reproduction, distribution, or adaptation is not permitted without prior written consent. Keep the root `LICENSE` file intact. Every visualization must show a footer credit to Raushan Kumar with a link to the license, and page metadata must name Raushan Kumar as author. Do not add third party material that conflicts with this license.

---

## 2. Reader, voice, and tone

### Default reader

Assume a curious beginner who:

- Is comfortable with basic algebra: variables, fractions, powers, square roots, and reading a simple equation.
- Is a software engineer or can read simple code: variables, arrays, loops, functions, and basic Python.
- May not remember vectors, matrices, probability, statistics, calculus, or how machine learning libraries work.
- Is smart and skeptical, and will lose trust if a step is skipped, a formula appears without meaning, or a code snippet uses an unexplained library call.

The page must make itself self-contained. A reader with only that background should be able to finish the math primer, the code primer, and the main lesson in order without opening another tab. Every specialized tool or library call used later must be introduced before that point or linked to a primer entry. If the user names a different audience, adjust the depth, but keep the first principles order and the primers.

### Voice

- Write in the second person: "you", "notice that", "try changing".
- Prefer active voice and present tense: "The model multiplies each input by a weight", not "Each input is multiplied by a weight".
- Use concrete nouns and numbers before abstract names: "a list of 5 scores", not "a vector of observations".
- Define every symbol, acronym, and piece of jargon the first time it appears. Use the full term first, then the short form if useful.
- When a new symbol appears, give a software engineer a bridge: "the array `x` with shape `(256, 1)`", "a function whose parameters are `theta`", "a loop that repeats the same update 60 times".
- Keep most sentences under 25 words. Break long chains of reasoning into steps.
- One paragraph should carry one main idea.
- Show before you tell when possible: a small table, a picture, a numeric example, or a runnable snippet first, then the general rule.
- State assumptions, history, and limits next to the idea they apply to, not only at the end.
- Treat mistakes as information. Say "A common first guess is X. Here is why it fails." Do not shame the reader.
- Write in American English unless the user asks for another variant or the user writes in another variant.

### Words to avoid

Avoid these because they signal handwaving or hype:

- "simply", "just", "obviously", "clearly", "trivial", "basic" (when describing something the reader may find hard)
- "as we know", "it can be shown", "it follows that" (without showing why), "of course", "it is easy to see"
- "magic", "unlock", "supercharge", "game changer", "revolutionary", "dive in", "let's explore"
- "delve", "leverage" (as a verb), "robust" (unless discussing robustness formally), "seamless"
- "inevitable", "will replace", "solves everything", "the future is", "AGI" when discussing forecasts. Read Section 7 before writing about the current state or the future.

Do not use an em dash as a dramatic pause. Rewrite the sentence. For example:

- Wrong: "Gradient descent is simple, it just follows the slope."
- Better: "Gradient descent is a simple idea. It follows the slope."
- Better: "Gradient descent follows the slope, one small step at a time."

---

## 3. The Feynman method used in every page

Apply these steps to each major concept on the page. They do not have to appear as ten separate sections, but the reader must experience all of them.

1. **Prepare the ground.** Before the main idea, give the reader the tools they need. Put a math primer and a code primer near the top of the page, or link each new tool back to an earlier entry. State the historical problem the idea was invented to solve in one or two sentences.
2. **Say the idea in one sentence.** Use only words a beginner already knows. If you cannot, the idea is not yet clear enough to teach.
3. **Open with a question or a concrete situation.** The reader should feel a small gap in their understanding before the explanation starts. Example: "How does a machine find the lowest point on a hill it cannot see?"
4. **Try the naive explanation or first attempt.** Let the reader make the obvious guess, then show where it works and where it breaks. This makes the real idea feel necessary. When a failed attempt is part of the history, say who tried it and why it failed.
5. **Build the real idea from small pieces.** Start with the smallest example that still shows the concept. Add one complication at a time. Justify every step, every symbol, and every line of code.
6. **Use several representations of the same idea.**
   - Plain words
   - A picture or interactive diagram
   - Symbols and an equation, with background and meaning unpacked
   - A worked numeric example
   - A short runnable code snippet, with its data flow shown
   - A historical or real world example when it helps

   All representations must agree. If they do not, fix the content before styling the page.
7. **Name the idea and make it precise.** Only now introduce the formal term and definition. List assumptions and the meaning of each symbol.
8. **Work a complete example.** Use real numbers, show intermediate arithmetic, include units or shapes, and state the result in a sentence. Then show the same example running in code whenever possible.
9. **Check understanding.** Ask the reader to predict an outcome before revealing it. Include a short teach-back prompt such as "Explain to a friend why the update moves toward the minimum." Include exercises that need more than copying the text.
10. **Connect, extend, and place it in time.** State where the idea is used, what it assumes, what the reader could learn or build next, where the idea came from, what is true about it today, and which open questions remain. Separate fact from forecast.

### The teach-back test

After drafting a section, cover the equations and try to explain it in one short paragraph to a smart beginner. If that requires a word that was never defined, or hides a logical jump, rewrite the section. When a section still feels complicated, the fix is usually a smaller example, not a longer explanation.

### Analogies

Analogies are welcome when they make the structure visible. Every analogy must come with its breaking point. Example:

> Think of a loss function as the height of a landscape and gradient descent as a walker who only feels the slope under their feet. The analogy breaks when the landscape has several valleys: the walker can get stuck in a shallow one, and the slope alone does not say which valley is deepest.

Never let an analogy replace the definition.

---

## 4. Scope and structure of a page

### Scope

- One page teaches one focused concept. Good scope: "dot product", "gradient descent", "binary search", "attention with one query", "what a derivative measures".
- Bad scope: "all of machine learning", "linear algebra", "sorting algorithms" unless the user asks for a series. For a broad request, build a short series with one page per core idea, or ask one focused clarifying question before starting. A user supplied title such as "X: from A to modern implementations" counts as a request for a connected lesson. Keep the main concept central, and use primers, bridge sections, and one modern systems section to cover the arc.
- A focused page with primers usually takes 15 to 30 minutes. A broad lesson that includes primers, a code walkthrough, interactive labs, and a history and current state section may take 40 to 60 minutes. Estimate the time honestly in the header. If the page grows past about 60 minutes, split it into a series with a shared index.
- Put the core explanation before the full history. Short origin notes next to an idea help understanding. Put the dedicated history, current landscape, and future section after the core ideas, where the reader already knows what the field is talking about.

### Default page outline

Use these sections in this order unless the topic needs a different flow. Give sections descriptive titles a beginner can understand, for example "Why averages can lie" instead of "Motivation". Number the main lesson sections when cross references help navigation. Number the primers separately, for example "Primer A" and "Primer B", so adding a primer does not renumber the main lesson.

1. **Header**
   - Title that names the idea.
   - One sentence: what the reader will understand or be able to do by the end.
   - Small metadata row: estimated time, prerequisites (name the primers), and a note if the page is part of a series.
2. **Before you begin: Math primer** (Primer A)
   - A compact reference for every mathematical tool the page uses. See Section 5 for scope and format.
   - A reader who knows basic algebra should be able to read the primer, then the lesson, without outside material. Add links back to primer entries from the main sections.
   - Include at least one small illustration or interactive for the keystone idea when the topic is quantitative, for example a Gaussian explorer for probability or a gradient walker for calculus.
3. **Before you begin: Code primer** (Primer B, whenever the page has code)
   - The programming and machine learning ideas needed to read the snippets: arrays, shapes, indexing, vectorized operations, randomness and seeds, functions and parameters, autograd, and the training loop pattern as needed. See Section 6.
   - Include one runnable anatomy example that shows a shape flow from inputs to output, then explain every line.
   - A software engineer should be able to read the primer, then every snippet on the page without guessing what a library call does.
4. **The question** (Start here)
   - A real situation, puzzle, or surprising observation that the page will explain.
   - End with the central question in bold or as a callout.
   - A short origin note is welcome here, for example "This problem became practical in 2020 when...". Keep the full history for later.
5. **Build intuition**
   - Start with the simplest case, often one or two variables or two items.
   - Show a picture, table, or interactive toy before the formula.
   - Give the reader something to try.
6. **Make it precise**
   - Define the idea and every symbol.
   - Present the core equation or formal statement with an "In words" translation directly below it.
   - For each key equation, add the three lenses from Section 5: background (where it comes from), why this shape (what each piece is doing), and how it is used (what it lets an algorithm or program do).
7. **Derive it**
   - Show where the core equation comes from in numbered steps. Do not skip an algebra step with "after simplifying" unless the optional derivation shows the step.
   - State why each step is allowed: an assumption, a rule of algebra, a definition, a counting argument, or a limit.
   - Note edge cases, such as division by zero, empty input, ties, or zero vectors.
8. **Worked example**
   - Substitute small real numbers. Show intermediate results.
   - End with a plain sentence interpreting the answer.
   - When code appears later, reuse the same example in the snippet so the hand calculation and the program output line up.
9. **Code it**
   - Give the background of the program (what it is for and where it sits in the pipeline), a shape or data flow illustration, a minimal runnable snippet that matches the notation and the worked example, a walkthrough, the exact output, and a change to try.
   - Show the printed output and confirm it matches the hand calculation. See Section 6 for the full snippet anatomy.
10. **Explore**
    - The main interactive lab where the reader changes inputs and watches the idea respond.
    - Include "Try this" prompts that lead to a specific observation or a broken assumption.
    - For a quantitative topic, consider a primer lab for a keystone tool in addition to the main concept lab.
11. **History, current landscape, and future**
    - Where the idea came from, which problem it solved, what changed to make it useful, what is true about it today, and which directions are active. See Section 7.
    - Place this after the core ideas so the reader can evaluate the claims. Put short origin notes next to earlier sections as well.
12. **Where intuition breaks**
    - Common misconceptions, failure cases, and limits of the method.
    - For each misconception, state the wrong belief, why it is tempting, and the correction.
13. **Connect it**
    - Where this idea appears in larger systems, and what comes next for the reader.
    - Keep it short and concrete. Do not add a list of buzzwords.
14. **Recap**
    - 5 to 8 short bullets in plain language. If the reader only reads this section, they should still get the core idea.
15. **Check yourself**
    - 3 to 5 questions with answers hidden behind a "Show answer" control. Answers must explain the reasoning, not only state the result.
    - 1 or 2 extension problems that apply the idea in a new context. At least one extension should ask the reader to modify or rerun code.
16. **Sources and companion files**
    - List the primary papers, surveys, official announcements, and local scripts used. Add dates for current claims. Keep links working.

Not every short page needs every section as a separate heading. Never omit the equivalents of a math primer (when math beyond basic algebra is used), a code primer (when code is used), intuition, precise definition, equation anatomy, worked example, runnable code or traceable procedure, interaction, history and current context, pitfalls, recap, and self check. A short page can fold two sections together when the flow stays clear.

### Length and completeness

- Cut any paragraph that does not help the reader answer the central question, use a tool from the lesson, or place the idea in context.
- Include a detail if a careful beginner would ask "why?", "what does this symbol mean?", "where did that come from?", "how is this used in code?", or "is this still how people do it today?" at that point.
- Do not include a detail only to show how much the author knows. Depth comes from clear explanations of what the reader needs, not from listing every variant.
- Historical and current context is part of the lesson, not padding. Budget space for it and cut filler elsewhere.

---

## 5. Equations and math

Use KaTeX for typesetting unless the project already uses another renderer. Write inline math with `\(...\)` and display math with `\[...\]` or `$$...$$`.

### Math primers: make the page self-contained

Every page whose math goes beyond basic algebra includes a "Before you begin: Math primer" section (Primer A). It is a compact reference, not a textbook chapter. A reader who knows basic algebra should be able to read it in one sitting and return to it while reading the lesson.

Cover only the tools the page actually uses. Typical entries:

- **Functions, inputs, outputs, and parameters.** The notation \(f_\theta(x)\), where \(\theta\) collects tunable numbers. Software bridge: a function with weights.
- **Vectors, matrices, and shapes.** Coordinates, indexing, elementwise operations, dot products, norms, and batch shapes.
- **Powers, products, roots, and logs.** The rules used in noise schedules and in log probabilities.
- **Probability.** Random variables, distributions, expectation, variance, standard deviation, independence, and Monte Carlo averages.
- **The Gaussian distribution.** Mean, variance, density, the standard normal, isotropic multivariate Gaussians, sampling, and the 68-95-99.7 rule.
- **Bayes' rule and conditional distributions.** Prior, likelihood, posterior, and how a conditional distribution is formed.
- **Derivatives and gradients.** Slope, partial derivatives, the gradient vector, the chain rule, gradient descent, step size, and the sign of an update.
- **Sums and products.** How to read \(\sum\), \(\prod\), and nested indices.
- **Distance and similarity.** Squared error, norms, dot products, and cosine similarity when used.
- **Anything else the lesson truly depends on**, for example entropy, KL divergence, softmax, cross entropy, matrix multiplication, or an ODE.

For each primer entry:

1. State the idea in one or two plain sentences.
2. Show the notation, define every symbol, and read it aloud.
3. Work a tiny numeric example.
4. Explain why the concept exists and where it is used later on the page.
5. Add a simple illustration, graph, table, or mini interactive when the idea is abstract.
6. Link to the primer entry from the main text. Example: "Need a reminder of variance? See Primer A, entry 4."

Do not use the primer to dump a whole course. Depth comes from choosing every tool the lesson needs and explaining each one cleanly. If the page uses a library call or a math fact that is not in the primer, either add it or remove the dependency.

When the topic is quantitative, include at least one tiny interactive in the primer for a keystone concept. A Gaussian explorer with mean and standard deviation sliders, or a one dimensional gradient descent walker with a step size control, teaches more than a static formula alone.

### Equation anatomy: what every important equation needs

For every important equation, give the reader seven layers. The layers can be separate blocks or woven into clear paragraphs, but none may be missing.

1. **Background: where it comes from and what problem it solves.** One or two sentences before the equation. Example: "We need a single formula for \(x_t\) so training does not have to simulate \(t\) earlier noise steps."
2. **Symbols and notation.** Define every symbol, subscript, superscript, operator, and shape at first use. Use a compact symbol table when there are three or more symbols. Unpack compact notation such as \(\mathbb{E}\), \(\sum\), \(\prod\), \(\|\cdot\|^2\), \(\nabla\), \(\sim\), and \(\odot\).
3. **Read it in words.** Put an "In words" translation directly after the display equation. It must be understandable without looking at the symbols.
4. **Why this shape.** Explain what each piece is doing. Why is there a square root? Why is there a sum or product? Why does a minus sign appear? Why is a quantity an expectation? If the equation is a definition, say why the definition is useful.
5. **Derive it.** Show where the equation comes from, step by step, from a simpler fact or definition. Justify each move: an assumption, algebra rule, probability identity, or limit. Do not hide steps in "after simplifying" unless a separate optional derivation shows the algebra. If a full derivation is too long for the main flow, put it in an expandable derivation block directly below the equation.
6. **How it is used and why it matters.** State the role the equation plays in an algorithm or program. Example: "This line builds a training batch in one step; in PyTorch it is two lines, and it never loops over noise levels." Connect to a code variable, a lab control, or a pipeline stage when possible.
7. **Numbers and limits.** Substitute a small example, compute by hand, check units or shapes, and state edge cases. Mention what must hold, such as a nonzero denominator, independent samples, or a small enough step size.

For the two or three most important equations on a page, also add three visually distinct lenses, for example a compact callout row labeled "Background", "Why this shape", and "How we use it". This gives the reader a repeatable way to study the equation later.

Example of the expected standard:

> **Background.** We want one number that measures how much two lists of numbers point in the same direction. This is useful for projections, similarity scores, and one neuron's weighted sum.
>
> The dot product of two lists of numbers is
>
> \[
> \mathbf{a} \cdot \mathbf{b} = \sum_{i=1}^{n} a_i b_i
> \]
>
> **In words.** Multiply matching entries, then add all the products. The symbol \(a_i\) is the \(i\)-th entry of the first list, and \(b_i\) is the \(i\)-th entry of the second list. Both lists must have the same length \(n\).
>
> **Why this shape.** Each product \(a_i b_i\) is large when both entries are large with the same sign, and negative when their signs oppose. Adding the products lets the entries reinforce or cancel.
>
> **How it is used.** In NumPy or PyTorch this is `(a * b).sum()` or `a @ b`. In diffusion models the same operation computes a network's weighted input and the score alignment between two vectors.
>
> **Numbers.** With \(\mathbf{a}=(1,2)\) and \(\mathbf{b}=(3,4)\), the dot product is \(1\cdot3+2\cdot4=11\).
>
> **Limits.** The lists must have equal length. A zero vector gives 0 with every vector, so a zero score does not imply no relationship.

### Unpacking notation

A software engineer should never have to guess what a symbol means. When any of these appear for the first time, unpack them in plain words and, where useful, in code.

- **Sum:** \(\sum_{i=1}^{n} a_i = a_1+a_2+\cdots+a_n\). In Python: `sum(a)`. The index \(i\) is a loop counter.
- **Product:** \(\prod_{i=1}^{n} a_i = a_1a_2\cdots a_n\). In Python: a loop with `total *= a_i`, or `math.prod(a)`.
- **Expectation:** \(\mathbb{E}_{x\sim p}[f(x)]\) is the average of \(f(x)\) over many draws from \(p\). In code, a batch mean such as `loss.mean()` estimates it.
- **Draw from a distribution:** \(x\sim\mathcal{N}(0,1)\) means "set \(x\) to a random draw from a standard normal". The tilde is not "approximately equal" here.
- **Norm and squared norm:** \(\|x\|^2=\sum_i x_i^2\) for a vector. In code: `(x ** 2).sum()`. It is squared Euclidean length.
- **Elementwise product:** \(a\odot b\) multiplies matching entries and keeps the shape. In code: `a * b`.
- **Gradient:** \(\nabla_x f\) is the vector of partial derivatives of \(f\) with respect to each entry of \(x\). It points in the direction of steepest increase. In PyTorch: `f.backward()` fills `x.grad`.
- **Shapes:** write the shape beside a symbol when it first appears: \(x\in\mathbb{R}^{B\times D}\), `x.shape == (B, D)`. A batch of 256 scalar values has shape `(256, 1)`, not `(256,)`, when a library treats each row as one example.
- **Matrix and identity:** \(I\) is the identity matrix, with 1s on the diagonal and 0s elsewhere. In a Gaussian \(\mathcal{N}(0,I)\), the covariance \(I\) means each coordinate is an independent standard normal.
- **Transpose and inverse:** \(A^\top\) swaps rows and columns; \(A^{-1}\) undoes the linear map when it exists. Neither is assumed without a primer entry.
- **Subscripts and superscripts:** \(\bar\alpha_t\) is "alpha bar at step \(t\)", not an exponent. \(\epsilon_\theta\) is "epsilon produced by the network with parameters \(\theta\)". Say such names aloud once.

### Notation rules

- Define a symbol once and keep its meaning on the whole page. Do not reuse \(i\) for both an index and an imaginary unit on the same page unless you clearly separate the contexts.
- Do not introduce a symbol, operator, or distribution before its primer entry or definition. If it appears, its meaning appears with it.
- Use the same symbol in the equation, the prose, the diagram, the worked example, and the code variable names where practical.
- Use `\operatorname` or roman text for named functions and labels, for example \(\operatorname{softmax}\), not italic product of variables.
- Use `aligned` for multi-line derivations. Align on the relation symbol. Show every non-trivial intermediate line, even when two terms are about to cancel.
- Number equations only when the prose refers to them, for example "Equation (2) says...".
- Do not use `*` for multiplication in typeset math. Use `\cdot` or juxtaposition.
- Distinguish vectors, matrices, and scalars consistently, for example bold lowercase for vectors and bold uppercase for matrices. Explain the convention once. When in doubt, state shapes explicitly.
- Fractions in inline math should be simple. Move complicated fractions to display math.
- Use exact values and decimals consistently. When rounding, say how much you rounded.
- Put punctuation inside the math when a sentence ends with an inline expression, for example `\(x_0.\)`, so a period does not wrap onto a line by itself on mobile.
- Check every derivation by substituting numbers at each side when possible.

### Math topic specific patterns

- Show the same idea as a formula, a graph or diagram, and a table of values that update together.
- Let the reader change one parameter at a time and see how the graph, the numbers, and the formula change.
- For visual proofs, animate or step through the rearrangement, and keep the total area or count visible so the invariant is obvious.
- Include a numeric sanity check, for example "the derivative is negative here, and the function does go down as \(x\) increases".
- Make the general case follow from a small case such as \(n=2\) or \(n=3\).
- Add one "Why this shape" sentence for each piece of a formula, for example why a square root preserves scale or why a minus sign moves downhill.
- When an equation is used in code, show the mapping between symbols and variables, and point to the line where it happens.
- Name the history of the key idea when it helps: who introduced the object, which obstacle it removed, and what changed when it became practical. Keep it short here; the full story belongs in the history section.
- When a concept has several equivalent forms, for example noise prediction, clean data estimation, and score estimation, show why they are equivalent and which one the code uses.

---

## 6. Code snippets

Include code whenever it makes the concept more concrete. For programming, algorithms, and AI topics, this is almost always. For pure math topics, include a short snippet that computes or checks the result unless the user asks for no code.

Code is the second language of the page. Treat code explanations with the same care as math explanations. A software engineer should finish the page with stronger intuition for both the mathematics and the programs that implement it.

### Code primers: build code intuition first

Every page with code includes a "Before you begin: Code primer" section (Primer B), or folds the same material into the math primer when the code is tiny. The primer must cover every programming or machine learning idea that a later snippet assumes. A reader who can write basic Python should be able to read the snippets without guessing what a library call does.

Typical primer entries, chosen to match the page:

- **Arrays, shapes, and views.** A tensor or array as a nested list with a shape. Reading a shape like `(256, 1)` as 256 rows with one number each. Shape rules for elementwise operations and broadcasting.
- **Indexing, slicing, and loops.** Reading `x[i]`, `x[:, None]`, and `range(start, stop, step)`. When a loop is clearer than a vectorized expression, and when vectorized code is the point.
- **Functions, parameters, and predictions.** A model as a function with tunable parameters: `prediction = model(x)`. What a loss function returns and why it is a single number.
- **Vectorization and reductions.** `(a * b).sum()`, `(error ** 2).mean()`, and how a batch mean estimates an expectation or a Monte Carlo average.
- **Randomness and seeds.** Why `torch.randn` or `np.random.default_rng(seed)` gives different numbers each run unless seeded, and why seeds make examples reproducible.
- **Automatic differentiation.** What `loss.backward()` does, what `.grad` stores, and why the update subtracts the gradient. Show a one parameter example before any neural network.
- **The training loop pattern.** `zero_grad`, forward pass, loss, `backward`, optimizer `step`. Explain each call in one line and show a tiny runnable loop with exact output.
- **Sampling and inference.** What a `for` loop over steps does, why `@torch.no_grad()` or `torch.no_grad()` is used during sampling, and why a sampler makes many network calls.
- **Library calls used on the page.** For example `torch.randn_like`, `.sqrt()`, `torch.full`, `.item()`, `.detach()`, `torch.cumprod`, `torch.linspace`, `nn.Sequential`, `nn.SiLU`, `Adam`, `zero_grad`, `backward`, `step`. Unpack each one at first use or in the primer: inputs, output, shape, and purpose.
- **Reading output.** Why a printed loss from one random batch jumps around, why floating point numbers differ in the last digits, and how to read a tensor's shape.

For each primer entry:

1. Show the software concept in plain words and its math bridge. Example: "An array with shape `(3,)` is a vector with 3 entries. Elementwise multiplication is \(a\odot b\)."
2. Give a tiny runnable snippet, its exact output, and the shape at each step.
3. Explain every new function or operator in the snippet.
4. State where the idea appears later on the page.

Include one code anatomy example in the primer: a small program with a shape flow line above it, a numbered walkthrough, and a "what changed" line. The reader should see the pattern once in slow motion before meeting larger diffusion snippets.

### Required treatment for every snippet

Each snippet, including primer examples, must include:

1. **Background and purpose:** where this code sits in the pipeline, what problem it solves, and why someone would write it. One or two sentences before the code.
2. **Goal:** one sentence saying what this particular snippet will show or compute.
3. **Illustration:** a shape flow, data flow line, small table, or diagram that shows inputs, intermediate values, shapes, and outputs. For multi-step tensor code this is required. Example: `x0 (256, 1) -> add eps -> x_t (256, 1) -> model -> eps_hat (256, 1) -> MSE -> loss (scalar)`.
4. **The code:** complete enough to copy and run, with readable names, small deterministic inputs, imports, shape comments, and comments that explain why. If it is an excerpt from a longer linked file, say so and keep it runnable on its own or clearly mark the missing definitions.
5. **Walkthrough:** numbered notes mapping lines or blocks to the equation, definition, or diagram above. Use the same variable names as the math where practical. Unpack every library call the first time it appears.
6. **Output:** the exact printed output or return value. Verify it by running the code. Label the environment (Python and library versions, CPU) when a result could vary.
7. **Why it works:** the key line or idea that makes it correct, connected back to the equation or method.
8. **Try changing this:** one or two concrete edits and what the reader should expect. Prefer edits that break an assumption as well as edits that improve a result.
9. **Cost or caveat:** time and memory complexity when relevant, training iterations or network calls when relevant, and a note that the code is a teaching version and not production ready.
10. **Production bridge (when useful):** what would change in a real system, for example batching, a library optimizer, mixed precision, a pretrained model, or a better sampler. Do not let the bridge overshadow the readable teaching version.

### Code illustrations

Code illustrations are not decoration. They show what the program is doing to data.

- **Shape flow strip:** a horizontal or wrapped sequence of boxes such as `x0 (256, 1) -> x_t (256, 1) -> model -> eps_hat (256, 1) -> loss ()`. Use it above every multi-step snippet.
- **Data flow diagram:** draw arrows between variables and operations for a loop or pipeline. Number the arrows so they match the walkthrough.
- **State table:** for iterative algorithms, show one row per iteration with the key variables, a loss or count, and a shape when it changes.
- **Small tensor picture:** for a 2D latent grid, draw the grid and mark rows, columns, channels, and patches.
- **Annotated code:** short inline comments tied to numbered steps in the walkthrough. Use one numbering system, not two.

### Code quality rules

- Snippets in the page must come from code that was actually executed. Do not hand type predicted output.
- Use deterministic inputs. If randomness is needed, set and explain a seed. Print the seed if it matters.
- Avoid clever one-liners when a loop makes the steps visible. Use vectorized code when the vectorized form is the concept, and then explain the shape rule.
- Comments explain intent and assumptions, not syntax. "Add the weighted inputs" is useful. "Increment i" is noise.
- Show shapes and types for arrays and tensors, for example "after this line `x` has shape `(3, 2)`". Add shape assertions such as `assert x.shape == (256, 1)` when they help the reader check their understanding.
- Name variables after the math where practical, for example `alpha_bars`, `x_t`, `eps_hat`. Do not rename a formula's symbol without a reason.
- Explain every library call at first use: what goes in, what comes out, and why the line exists. A line such as `optimizer.zero_grad()` is part of the lesson.
- Separate setup, computation, and printing so the important lines are easy to find.
- Escape HTML special characters (`<`, `>`, `&`) inside `<pre><code>` blocks. Do not let code samples break the markup.
- A "Copy" button is welcome. If included, test it and make sure it copies the exact snippet.
- If a floating point result appears, explain rounding and compare with a tolerance instead of claiming exact equality.
- Put the full runnable file in the topic folder when the page shows excerpts. Link it next to the snippet and make sure the file runs from a clean checkout.

---

## 7. Historical context, current landscape, and future

Every substantial page places its idea in time. A reader should leave knowing what problem the idea solved, why it appeared when it did, what people use today, and what is still open. This is required for topics in Mathematics, AI, and Computer Science, and it matters most for fast moving AI topics.

### Three layers

1. **History and background (the settled record).**
   - Trace the idea to the problem that motivated it, not only to a list of names. Example: diffusion models came from nonequilibrium thermodynamics (2015), became practical after noise prediction and architecture improvements (2020), and then reached text-to-image at scale through latent compression (2022).
   - Name the predecessors and the limitation each one had. Explain which specific change made the new idea work: an objective, an architecture, more data, more compute, or a sampling trick.
   - Give dates and cite primary papers or authoritative histories. Note concurrent or independent invention when relevant. Do not invent a lone genius story or overstate who was first.
   - Keep it selective: 5 to 10 milestones that explain the present, not every paper ever written.
   - Add short "Origin" or "Historical note" sentences beside key ideas in the main lesson, then tell the full story in this section.

2. **Current landscape (a dated snapshot).**
   - State the snapshot date in the section and near the top of the page: "As of December 2026..." The date is part of the claim.
   - Separate established ideas, used across many systems and papers, from named products or models. Name a few representative systems only when they clarify a trend, and give each a source and date.
   - Distinguish open weights from closed APIs, research prototypes from shipped products, and vendor reported numbers from independent evaluation. Attribute vendor claims: "the company reports...".
   - Explain practical constraints: cost, latency, hardware, data, licensing, safety, failure modes, and evaluation. Include what has not been solved.
   - For fast changing AI facts, run a web search and verify before writing. Prefer official model cards, papers, and documentation from the last 6 to 12 months plus primary papers. Do not rely on memory for "state of the art".
   - Do not present a product ranking as permanent truth. Say which trend the example illustrates.
   - If the page is more than about six months old, check whether the current snapshot still holds when the topic is fast moving. If not, update it or change the date and note what changed.

3. **What comes next (open directions, clearly labeled).**
   - Present research directions as active bets, not certainties. Use language such as "researchers are working on", "early results suggest", "a likely near term trend is", and "open questions remain".
   - Ground each direction in evidence: a paper, a system, a benchmark, or a visible engineering bottleneck. Explain why it matters and what would have to be true for it to succeed.
   - Separate near term engineering trends (fewer sampling steps, better serving, quantization, unified architectures) from open research questions (long video consistency, evaluation, controllability, grounding, safety, new modalities).
   - Never promise timelines, sentience, general intelligence, or the replacement of an entire field. No hype.
   - Close with what the reader can learn or build next to take part, for example a paper to read, an experiment to run, or an open source project to explore.

### Suggested format

- A compact timeline for history. Use a list or simple vertical rail with 5 to 10 dated entries, one or two sentences each, and links to the primary source.
- A "Current snapshot" block with the date clearly shown. Use three short groups: what is established, what representative systems look like, and what limits remain.
- A "Where it is heading" block with 3 to 5 active directions. Each direction names the bottleneck, the approach, the evidence, and the uncertainty.
- A "Sources and dates" list. Every current claim must be traceable to a linked source with a publication or access date.

### Rules for accuracy about the present and future

- Never write "currently the best" without a dated benchmark, a source, and the metric. Prefer "a widely used open model", "a representative system", or "in vendor reported results".
- Vendor blogs are primary sources for what a company launched and claims. They are not independent evidence that a model is better. Say who is making the claim.
- A survey is a map, not a final verdict. Use surveys for landscape and open problems, and primary papers for specific technical claims.
- Label forecasts as forecasts. Do not mix them into factual paragraphs.
- Use direct quotations sparingly and link the original.

### Example: diffusion models

A diffusion lesson can say that the core idea appeared in Sohl-Dickstein et al. (2015), that score-based models and DDPM made it competitive in 2019 to 2020, that latent diffusion and classifier-free guidance brought it to text-to-image products in 2022, and that diffusion Transformers with rectified flow became a dominant design in 2024. For a December 2026 snapshot, it can describe open models that combine generation and editing, unified image, video, and audio systems, diffusion language models, and the turn toward few step generation, while attributing vendor claims and linking each source. Future directions can include few step distillation, unified multimodal models, long video consistency, and safety and evaluation. The lesson must make clear which of these are shipped capabilities, which are research prototypes, and which are forecasts.

---

## 8. Interactive visualizations

Interactivity exists to make thinking visible. The reader should be able to form a hypothesis, change one thing, and see whether the hypothesis holds.

### Every page needs

- At least one **core interactive** tied to the central idea. It should still teach something if all styling is removed.
- A clear **initial state** that already shows the main insight. Do not open on an empty or meaningless canvas.
- **Visible state**, not only final answers. For example, show the current guess, the error, the update arrows, and the previous step.
- **Controls** with labels, units, sensible ranges, displayed current values, and a **Reset** button.
- **Live readouts** that connect numbers to the visual. Round display values, but keep full precision in calculations.
- **"Try this" prompts** with concrete settings, for example "Set the learning rate to 1.5 and press Step five times. What happens to the loss?"
- A **prediction moment** before a reveal when possible: ask the reader to guess, then let them press a button or step forward.
- A **text alternative**: a short paragraph or table that conveys what the interactive shows, so the page still teaches without pointer interaction.

### Interaction patterns that work well

- **Step controls plus Play and Pause.** Essential for algorithms, iterative methods, training loops, and proofs by rearrangement. The reader must be able to stop at any step.
- **One parameter at a time.** Sliders or direct inputs for the few values that matter most. Too many controls create confusion.
- **Linked views.** A formula, graph, table, and diagram that update together. Highlight the same quantity with the same color or symbol in every view.
- **Direct manipulation.** Drag a point on a graph, draw a vector, drag a node in a graph, or click matrix cells to edit them. Include keyboard alternatives for dragging.
- **Predict then reveal.** Hide the result behind a button after the reader commits to a guess.
- **Compare cases.** Side by side views with the same data, for example two learning rates, sorted versus unsorted input, or with and without attention.
- **Challenge mode.** A small task with automatic checking, for example "Find a learning rate that reaches a loss below 0.1 in 20 steps." Keep it optional and low stakes.

### Diagrams and motion

- Prefer clear labels over legends that force the reader to look away.
- Keep colors consistent across all views on the page.
- Layouts must not jump when values update. Reserve space for numbers and labels.
- Keep transitions short and calm. UI transitions should be under 300 ms. Long explanatory animations must have Pause, Step, and Restart controls.
- Never loop distracting motion. Never autoplay anything that makes reading harder.
- For time based demos, use `requestAnimationFrame` for drawing and `deltaTime` so speed does not depend on the monitor refresh rate. Stop the loop when paused or when the demo is offscreen.
- For deterministic demos, use a seeded random generator so every reader sees the same starting point. Add a "New random example" button if exploration benefits from fresh data.
- Show units (pixels, seconds, iterations, degrees) on controls and readouts.

---

## 9. Subject specific guidance

### Mathematics

- Anchor every abstract idea in at least one of: a graph, a geometric picture, a table of values, a physical analogy with stated limits, or a tiny numeric case.
- For function behavior, plot the function and its derivative or difference side by side and connect the sign of the derivative to whether the function rises or falls.
- For linear algebra, show vectors and matrices as actions on space or on small lists of numbers. Use 2D examples first. Show shapes explicitly.
- For probability, enumerate a small sample space by hand before introducing formulas. Show a simulation that converges as the number of trials grows, and explain why it need not match exactly.
- For proofs, state the claim, the assumptions, the strategy, and each logical step. A picture can suggest a proof, but the text must carry the argument.
- Include a "does this match the numbers?" check for every formula.
- Add the story of the tool when useful: who introduced the notation or theorem, which problem it solved, and where it is used now. For example, Bayes' rule appears in reverse diffusion, and the Gaussian integral appears in the KL divergence.
- Use code to make abstract operations concrete: a dot product as `(a * b).sum()`, a gradient as `.grad`, an expectation as a batch mean.

### Artificial Intelligence and Machine Learning

- Start with the smallest model that shows the idea: one neuron, one feature, three data points, or a vocabulary of five tokens. A reader should be able to compute one forward pass by hand before seeing a library call.
- Make the learning loop explicit whenever the topic involves training: data, prediction, loss, gradient, update, repeat. Show which part changes and which part stays fixed.
- Show data shapes at every stage. State what one row, one column, and one number mean.
- Explain probabilities as scores that are normalized and nonnegative. Show how a softmax or sigmoid turns raw scores into probabilities, starting with two or three numbers.
- Distinguish clearly between a toy teaching model and a real system. For example, a one-layer network on 12 points is not a large language model. Say what is shared and what is different.
- Never describe models as thinking, wanting, knowing, or being confused. Say "the model outputs", "the loss is high", or "the training data contains". Avoid anthropomorphism unless you are explicitly criticizing it.
- Separate correlation from causation. Point out what the data does and does not justify.
- For language models, show tokens, not vague "words". Use a tiny vocabulary and show probability distributions over actual candidate tokens. Explain that next token prediction is the training objective, not a claim of understanding.
- For neural networks, show forward pass, loss, and backward pass separately before combining them. Derive the simple gradient by hand, then verify it numerically.
- Use seeded randomness for initialization and data. Explain that real training uses much more data and compute.
- Do not include live API calls, API keys, or large downloads. Build self-contained demos with small embedded data or generated data.
- If the topic depends on current model names, benchmarks, or library APIs, verify the facts with current sources and state the version or date. Core teaching should not depend on facts that change monthly.
- Teach the training loop twice: once as a plain language recipe and once as annotated code. Explain autograd, optimizer state, gradient accumulation, and evaluation mode in the code primer before they appear in a snippet.
- When a topic has several equivalent parameterizations, for example predicting noise, clean data, velocity, or score, show the conversions and say which one the code uses.
- For modern AI topics, include a dated "current landscape" block with representative systems, practical constraints (compute, data, latency, licensing, safety), and a clearly labeled future directions block. Distinguish benchmark claims by vendors from independent evaluations.
- Do not update core explanations to chase every new model. Add current examples as examples, and keep the first principles path stable when the field changes.

### Computer Science

- Make state visible at every step. Pair a diagram of the data structure with a trace table of variables, pointers, and comparison counts.
- Provide Step, Play, Pause, and Reset for any algorithm animation. Let the reader type a small custom input with validation and sensible limits.
- Show invariants explicitly: "Before each iteration, everything left of index `i` is sorted." Point to where the invariant holds in the visual.
- Explain time and memory complexity by counting operations for small inputs first, then generalizing. For example, count comparisons for \(n=4, 8, 16\) and show the growth.
- Cover best, average, and worst cases when they differ, and name the input that causes each case.
- Include an edge case panel or examples: empty input, one item, duplicates, already sorted data, and invalid input where relevant.
- For recursion, show the call stack and the recursion tree together. For dynamic programming, show the table filling order and where each cell comes from.
- For systems topics, draw the moving parts and message flow. Let the reader inject a failure or change one constraint.
- The code on the page and the visualized algorithm should be the same logic. If the demo is simplified for display, say how.
- Give the historical reason behind a design when it explains the design: why binary search needs sorted input, why hash tables trade memory for speed, why a language has a particular memory model. Then state how the idea is used in current systems and which alternatives exist today.
- For every code snippet, show the shape or state of the data structure before and after the key line, not only the final result.

---

## 10. Visual design

The page should feel like a calm, well designed textbook with a working lab inside it. It should not look like a generic startup landing page.

### Typography and spacing

- Use a system font stack for body text or one readable web font with a reliable fallback. Use a monospace stack for code, controls that show numbers, and trace tables.
- Body text: 17 to 19 px on desktop, 16 to 17 px on mobile, line height 1.6 to 1.75.
- Prose column width: roughly 65 to 75 characters. Diagrams, code blocks, and interactive labs may be wider than the prose column and can break out of it.
- Generous spacing between sections. Use white space to separate ideas instead of decorative boxes.
- Headings should state the idea of the section, not generic labels like "Introduction" or "Details" when a specific title is possible.
- Code: 14 to 15 px, line height 1.5, horizontal scroll for long lines, never wrap code in a way that changes meaning.

### Color and contrast

- Define colors as CSS custom properties at the top of the stylesheet.
- Use one primary accent color and a small set of semantic colors. Keep their meaning stable on the page. For example: blue for input data, orange for parameters or weights, green for correct output, red for error or loss.
- Text contrast must meet WCAG AA: at least 4.5:1 for normal text and 3:1 for large text and meaningful graphics.
- Do not use color alone to carry meaning. Add labels, shapes, line styles, or patterns.
- Support `prefers-color-scheme` if a dark theme is included. Dark mode must be tested for contrast, including inside canvases and SVG. A theme toggle is optional.

### Layout

- Mobile first or fully responsive. Test at 360 px, 768 px, and 1280 px widths at minimum.
- No horizontal page scrolling. Tables and code blocks may scroll inside their own containers.
- Stack controls above or below the visual on narrow screens. Never shrink a chart until its labels overlap.
- Use cards only to group related controls or examples. Do not wrap every paragraph in a card. Do not nest cards.
- Use modest border radius (about 8 to 14 px) and subtle borders or shadows.
- Make buttons and interactive controls look clickable. Use real `<button>`, `<input>`, `<select>`, and `<label>` elements.
- Touch targets should be at least 44 by 44 px.
- Sticky table of contents is welcome on long pages. It must not cover content on mobile.

### Avoid these looks and habits

- Purple to blue gradient heroes, gradient text, glassmorphism, neon glows, and heavy drop shadows
- Giant hero sections that push the first idea below the fold
- Emojis used as icons or section markers
- Decorative grids, icon rows, or stat blocks with little meaning
- Confetti, bouncing elements, or animation that does not teach
- Generic stock illustrations or robot mascots
- Walls of identical cards
- Dense dashboards with dozens of controls
- Text inside a canvas that becomes unreadable on small screens or at high zoom

Use simple inline SVG icons only when they clarify a control.

---

## 11. Technical requirements

### File and folder conventions

- Store each visualization at `visualizations/<kebab-case-slug>/index.html`.
- Use a short, descriptive slug, for example `visualizations/gradient-descent/index.html` or `visualizations/binary-search/index.html`.
- Keep optional assets such as images, vendored libraries, or large code samples inside that topic's folder.
- If a `visualizations/index.html` catalog exists, add the new page to it. Do not create a catalog unless the user asks for one or a series needs it.
- Do not create or modify files outside the requested scope.

### Build model

- Each page must work by opening `index.html` directly from disk in a modern browser. No build step, no bundler, no dev server requirement, and no package install for the default case.
- Default to a single self contained HTML file with inline `<style>` and `<script>`. Split CSS or JavaScript into sibling files only when it clearly improves readability or the file becomes unwieldy. If split, use relative paths and classic scripts, not ES modules, so `file://` keeps working.
- Use vanilla HTML, CSS, and JavaScript. Do not add React, Tailwind, D3, or other frameworks unless the user asks or the visualization truly needs them. Most concept demos do not.
- Load MathJax or KaTeX from a pinned CDN version when using a math renderer. Put optional web fonts behind a fallback stack. The page must remain readable if a CDN fails: labels and prose use system fonts, and raw TeX should not turn into an unreadable wall.
- If the user needs offline use, vendor all dependencies locally inside the topic folder and say so.
- Do not make network requests for data, analytics, fonts beyond the optional font, images, or APIs unless the concept requires it. Never include API keys, tokens, or tracking scripts.

### HTML, CSS, and JavaScript

- Start with `<!DOCTYPE html>`, `<html lang="en">`, and a `<head>` containing a descriptive `<title>`, viewport meta tag, and a one sentence meta description.
- Use semantic landmarks: `<header>`, `<main>`, `<section>`, `<nav>` for the table of contents, and `<footer>` if useful.
- Every form control needs a real `<label for="...">` or an accessible name. Every button must have `type="button"` unless it submits a form.
- Use unique IDs. Avoid inline event handlers such as `onclick="..."`; attach listeners in script.
- Wrap script code in an IIFE or use a `defer` script with a local scope. Use `const` and `let`. Do not leak globals.
- Read inputs safely. Never pass user typed text to `innerHTML`, `eval`, or `new Function`. Use `textContent` and validate numeric inputs, including `NaN` and out of range values.
- Guard against invalid states in interactive demos: empty inputs, zero steps, sliders at endpoints, division by zero, and ties. Show a helpful message instead of breaking.
- Prefer SVG for crisp diagrams with modest element counts (roughly under 2,000 nodes) and Canvas for dense plots, particles, or many animated elements. For Canvas, scale for `window.devicePixelRatio` and redraw on resize so it stays sharp.
- Do not rely on hover alone. All information must be reachable with click, tap, or keyboard.
- Use CSS transitions only where they help understanding. Respect `prefers-reduced-motion: reduce` by disabling nonessential motion.
- Keyboard support: all controls reachable by Tab, visible focus outline, sensible order, and Space or Enter works on custom controls.
- Make sure initial state is deterministic. Reset restores both the visual and all readouts, including random seeds if a fixed seed is used for the initial state.
- Keep console output clean: no errors, no warnings, no leftover debug logs.

### Accessibility checklist for every page

- Sufficient color contrast and no color only encoding
- Real labels for all inputs
- Keyboard operation for every interactive feature
- Visible focus styles
- Canvas and SVG diagrams have an adjacent text summary or accessible name and description
- `prefers-reduced-motion` handled
- Page works at 200 percent zoom
- Headings are in logical order, with one `<h1>`

---

## 12. Workflow for a new visualization

Follow this order for every request.

1. **Frame the lesson.** Write down in one or two sentences: the one concept, the reader's takeaway, the 3 to 6 sub-ideas, the math tools the reader will need, the code patterns the reader will need, the core equations, the core interactive, the code example, and the historical and current context the reader needs. If the request is broad or ambiguous in a way that changes what should be built, ask one focused question. Otherwise make a reasonable choice and proceed.
2. **Check the facts, the math, and the present.** Verify definitions, every derivation step, numeric examples, and library behavior by running code. For history, check primary papers or authoritative sources. For fast changing AI facts, search current sources, record publication or access dates, and separate vendor claims from independent evidence. Do the derivations and tests before writing them.
3. **Outline the page.** List the math primer entries, code primer entries, main section headings, the interaction or lab in each section, every equation with its seven anatomy layers, every snippet with its shape flow, and the history, current snapshot, and future directions. Remove anything that does not serve the central question or the reader's context.
4. **Write the primers and content first, then the styling.** Ensure the plain HTML version in reading order already teaches the idea, including the primer examples, derivations, walkthroughs, and history section. If scripts failed, the page should still contain the explanation.
5. **Build the page.** Follow the technical and design rules in this file. Create `visualizations/<slug>/index.html`. Add any full runnable Python files beside it.
6. **Test every snippet, including primer examples.** Save or assemble the exact snippets shown on the page and run them. Compare output with what the page claims, including primer outputs and alternative edits such as removing a noise term. Check shape assertions. For interactive JS logic that mirrors a snippet, test the same inputs in the browser.
7. **Open the page in a real browser.** Use the browser tooling available in the environment. Check:
   - Every math expression renders and nothing shows raw `\(` or `\[` unless intended. Also check that inline punctuation stays with its math on narrow screens.
   - Every control in the math primer labs and the main labs changes the right values and visuals
   - Reset, Play, Pause, Step, and random example buttons work
   - Invalid inputs show helpful messages and do not freeze the page
   - No console errors or warnings
   - Desktop, tablet, and 360 px mobile widths have no overlap, clipping, or horizontal page scroll
   - Keyboard navigation reaches every control
   - A screenshot of the initial state, at least one changed state, and the primer labs looks correct
8. **Check every current claim and link.** Open or fetch every source for history and current claims. Confirm dates, authorship, and that a vendor claim is attributed to the vendor. Check that product names and statements are not older than the snapshot date without a note.
9. **Run the final quality gate.** Use the checklist in Section 14. Scan for em dashes, check every link, confirm file paths, and re-read the primers, intro, and recap for plain language and broken prerequisites.
10. **Deliver.** Give the file path, a short summary of what the page teaches, the primer labs, the main interaction, the history and current snapshot date, and how to open it. Mention anything that could not be tested. Do not paste the whole HTML into chat.

### When revising an existing visualization

- Read the existing page and preserve its design system and structure unless the user asks for a redesign.
- Make the smallest coherent change that satisfies the request.
- Re-run the affected tests plus the full checklist. Check that new controls do not conflict with existing IDs, state, or keyboard handling.
- Do not silently remove existing content. If something becomes wrong, correct it and note the change.

### When the user asks a question only

If the user asks a conceptual question or requests a review without asking to create or edit a file, answer directly and do not create files.

---

## 13. Things that often go wrong

Watch for these failure modes while writing:

- **The skipped step.** The author understands the jump, so it feels obvious. A beginner does not. Expand the step into two or three sentences and justify the move.
- **The unexplained symbol.** A formula uses \(W\), \(x\), \(t\), or \(\alpha\) that was never defined. Every symbol gets a meaning at first use.
- **The fake interaction.** Sliders change parameters and the graph changes, but the reader learns nothing they could not see from a static plot. Add a prediction prompt, a comparison, or a feature that makes the effect visible.
- **The toy that misleads.** A demo is so simplified that it teaches a wrong mechanism. State what is simplified. Make sure the simplified version preserves the causal structure of the real idea.
- **The library black box.** The page calls a function that performs the whole concept and never shows the inside. Build the inside first in five to fifteen lines, then mention the library.
- **The equation dump.** Several formulas appear in a row without plain language between them. Insert a sentence that says what changed and why after each formula.
- **The code dump.** A long program is pasted with no map from equations to lines. Cut it down and annotate the core.
- **The textbook fog.** Formal definitions come before any concrete example. Lead with a case the reader can picture, then name the idea.
- **The duplication.** The interactive shows one value, the worked example uses a different one, and the code prints a third. Use the same example across all three whenever possible.
- **The unverified number.** A simulation output is guessed. Run it and copy the actual output, or explain why it is an illustration.
- **The runaway page.** Scope grows to cover every related idea. Return to the central question and cut or split. Primers, history, and current context are not runaway scope. Unrelated tangents are.
- **The decoration trap.** Gradients, icons, animations, and cards make the page look busy while the teaching stays thin. Spend effort on clear explanations and useful interactions first.
- **The missing prerequisite.** A formula uses an expectation, gradient, norm, conditional probability, or product notation that the page never taught. Add it to the primer and link back to the entry.
- **The naked equation.** An equation gives symbols and an "In words" line, then moves on without background, why this shape, how it is used, or limits. Apply the seven layers in Section 5.
- **The unlabeled formula dump.** Three equations arrive in a row with no plain sentence between them. Add a sentence before and after each one that says what changed and why.
- **The "after simplifying" jump.** A derivation hides the step the beginner needs. Expand it, or put the full algebra in an optional derivation block directly below.
- **The shapeless snippet.** Code manipulates tensors without showing shapes, batch axes, or what one row means. Add a shape flow strip and shape comments.
- **The unexplained library call.** A snippet uses `zero_grad`, `backward`, `detach`, `no_grad`, `randn_like`, or `@` without saying what it does. Unpack it in the primer or at first use.
- **The primer that is a textbook.** The primer surveys everything about a field, including tools the page never uses. Cut it to the tools this page needs, each with a tiny example and a link back.
- **The primer orphan.** A primer entry is never referenced again, or a tool is used later without a primer entry. Link every entry to where it is used and every use back to its entry.
- **The history that is only a list of names.** Dates and paper titles without the problem each idea solved or the limitation it removed. Tell the causal story.
- **The undated present.** A page says "currently", "state of the art", "now", or "recently" with no date and no source. Add the snapshot date and cite each claim.
- **The vendor claim as fact.** A company blog says a model is fastest or best, and the page repeats it without attribution. Write "the company reports" and treat it as a product claim.
- **The hype forecast.** A future section promises that a method will replace everything or gives a timeline for general intelligence. Replace it with a bottleneck, an active direction, evidence, and uncertainty.

---

## 14. Definition of done checklist

A visualization is ready only when every applicable item is true.

**Teaching and prerequisites**

- [ ] The page teaches one focused concept and states the takeaway in the header.
- [ ] The header lists honest prerequisites and an honest time estimate, including the primers.
- [ ] The opening gives a concrete question or situation, with a short origin note where useful.
- [ ] A naive attempt or first guess is tested before the precise idea is presented.
- [ ] The page has a Math primer (Primer A) that covers every mathematical tool used later. A reader who knows basic algebra can follow it without outside material.
- [ ] Every primer entry gives plain words, notation with symbols defined, a tiny numeric example, why it matters, where it is used, an illustration or mini lab where useful, and a link from the main text.
- [ ] At least one primer lab makes the keystone math idea explorable when the topic is quantitative.
- [ ] The page has a Code primer (Primer B) whenever it contains more than trivial code. Every programming or machine learning pattern used in the snippets is introduced there or earlier.
- [ ] The code primer includes a runnable anatomy example with a shape flow, a walkthrough, and exact output.
- [ ] Every important equation has the seven layers: background, symbols and notation unpacked, "In words", why this shape, a step by step derivation, how it is used and why it matters, and a numeric check with limits.
- [ ] No derivation hides a needed step behind "after simplifying" unless the missing algebra appears in an optional derivation block.
- [ ] Compact notation such as sums, products, expectations, norms, gradients, distributions, and elementwise products is unpacked before or when it is used.
- [ ] The core idea is explained in plain words, a visual, an equation, a worked example, and code.
- [ ] The worked example uses real numbers and shows intermediate steps, and the code later reuses the same example where possible.
- [ ] Every code snippet has background and purpose, a goal, a shape or data flow illustration, readable runnable code, a numbered walkthrough, exact verified output, "why it works", a "try changing this" prompt, and a cost or caveat.
- [ ] Every library call and non-obvious syntax in a snippet is unpacked at first use or in the code primer.
- [ ] Code snippets show shapes, batch axes, and what one row or number means.
- [ ] The snippets on the page match executed files. Longer programs are linked in the topic folder and run from a clean checkout.
- [ ] Common misconceptions and the limits of the idea are covered.
- [ ] The recap stands on its own and fits in 5 to 8 bullets.
- [ ] Self check questions have explanatory answers, and at least one extension problem asks the reader to modify or rerun code.

**History, current landscape, and future**

- [ ] A dedicated section explains where the idea came from, which problem it solved, and which limitation each predecessor had.
- [ ] The history is a causal story with 5 to 10 dated milestones and links to primary sources, not a list of names or a lone genius myth.
- [ ] Short origin notes appear next to key ideas in the main lesson.
- [ ] The current snapshot states its date, for example "As of December 2026".
- [ ] Current claims name representative systems to illustrate trends, with sources and dates. Rankings are not presented as permanent truth.
- [ ] Vendor claims are attributed to the vendor and separated from independent evidence. Open weights, closed APIs, prototypes, and shipped products are distinguished.
- [ ] Practical constraints such as cost, latency, hardware, data, licensing, safety, failure modes, and evaluation are stated.
- [ ] Future directions are labeled as active bets, each with a bottleneck, approach, evidence, and uncertainty. No timelines or hype are promised.
- [ ] Every history and current claim link was opened or fetched, and dates, authors, and URLs were checked.
- [ ] The current snapshot is fresh for the topic. If the page is older than about six months for a fast moving AI topic, it is refreshed or marked as a dated snapshot.

**Interaction**

- [ ] At least one core interaction makes the central idea testable.
- [ ] Initial state is meaningful and deterministic.
- [ ] Controls are labeled with units, ranges, and current values.
- [ ] Reset restores the full initial state.
- [ ] Step or Play controls exist for any multi-step process.
- [ ] Invalid inputs and edge cases are handled without breaking the page.
- [ ] A text summary or table explains what the interactive shows without pointer use.
- [ ] Keyboard users can operate every control, and focus is visible.
- [ ] Reduced motion is respected.

**Technical**

- [ ] The page opens directly from `index.html` with no build step.
- [ ] No console errors or warnings appear in the browser.
- [ ] Every interactive control and button was clicked or operated during testing.
- [ ] The same test inputs produced matching results in the page, the code snippet, and the worked example.
- [ ] Layout works at 360 px, 768 px, and 1280 px widths with no overlap or page horizontal scroll.
- [ ] Canvas drawings are sharp on high density displays and redraw correctly on resize.
- [ ] All IDs are unique and all inputs have labels.
- [ ] No untrusted text is passed to `innerHTML` or similar sinks.
- [ ] No tracking, API keys, or unrequested network requests exist.
- [ ] If a CDN is used, the page still teaches its core content when the CDN is blocked.
- [ ] Primer lab canvases resize sharply, reset fully, and have text summaries like the main labs.

**Style and language**

- [ ] No em dashes appear anywhere in the page, its code, its comments, or its metadata.
- [ ] No hype words, filler introductions, or unexplained jargon remain.
- [ ] Acronyms and symbols are defined at first use.
- [ ] Color has consistent meaning and is never the only signal.
- [ ] Contrast, typography, spacing, and responsive behavior meet Section 10.
- [ ] The page looks like a calm textbook lab, not a generic startup landing page.
- [ ] Visible text, alt text, labels, and the page `<title>` are free of spelling errors.
- [ ] Inline math keeps trailing punctuation with the expression on narrow screens.

**Delivery**

- [ ] The file lives at `visualizations/<slug>/index.html`.
- [ ] The page metadata names Raushan Kumar as author, and the footer shows the copyright notice and a link to the non-commercial license.
- [ ] The root `LICENSE` file is intact, and new source files carry the copyright header or are clearly covered by it.
- [ ] The final message gives the path, how to open the page, what it teaches, the primer labs and main interaction, the history and current snapshot date, and any testing caveat.

---

## 15. Quick scan commands

Run these before delivery.

Check for em dashes, en dashes, and their HTML entities. The shell expands the escapes into the actual Unicode characters before `rg` searches:

```bash
rg -n $'[\u2013\u2014]|&mdash;|&ndash;' visualizations/
```

Check for leftover debug output in page scripts:

```bash
rg -n "console\.log|debugger" visualizations/
```

`console.log` is allowed only if it is part of a deliberately displayed example inside a code sample, not in the page's own runtime script.

Check that the page file exists and is valid enough to open:

```bash
ls -la visualizations/<slug>/index.html
```

Then open it:

```bash
open visualizations/<slug>/index.html
```

Automated checks do not replace opening the page in a browser and using every control.
