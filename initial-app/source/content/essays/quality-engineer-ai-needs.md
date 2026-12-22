---
title: The Quality Engineer AI Needs
summary: Why testing AI systems is a new skill, and what that skill consists of.
topic: AI quality engineering
date: 2026-12-18
order: 4
color: jade
link: programs.html#ai-quality-engineer | The AI Quality Engineer program
---

For decades, software testing rested on a simple agreement. Give the system the same input and it returns the same output. A tester compared that output with the expected one.

Generative AI ends this agreement. Ask the same question twice and the answers differ. Both may be acceptable. One may be wrong, in a fluent and confident voice. Often there is no single expected result to compare against.

This does not make testing less important. It makes testing harder, and it creates a new role: the AI quality engineer.

## Why existing skills are not enough

Experienced testers bring a great deal to AI systems: suspicion, discipline, and an instinct for where things break. These remain valuable. Three habits, however, stop working.

**Pass or fail.** An AI answer is rarely simply right or wrong. Quality becomes a matter of degree, and of rates across many answers.

**The single run.** One good answer proves little. One bad answer may be an accident or a pattern. Only many runs, read carefully, show the difference.

**The fixed script.** A script checks what its author imagined. The most serious AI failures are the ones nobody imagined.

## The competencies

The AI quality engineer adds a set of skills to the tester's foundation.

**Understand how AI systems fail.** They invent facts, ignore instructions, lose track of context, and can be manipulated by the text they read. Knowing the common types of failure tells an engineer where to look.

**Build one first.** An engineer who has built even a small AI system understands its parts, and can say which part caused a wrong answer.

**Set thresholds from risk.** "The system must never do this" is a statement about cost. The engineer helps the business decide how much error is acceptable for each kind of harm, before testing begins.

**Read the data.** Logs and real conversations reveal problems that no metric shows. Reading comes before measuring.

**Design evaluations.** This means choosing what to measure, building test data that represents real use, and knowing what a test suite would and would not catch.

**Check the grader before trusting it.** AI is often used to grade AI. An automated grader is software, and like any software it must be tested before its scores are believed.

**Report numbers that can be defended.** A result such as "92 percent correct" means little without the sample size and the uncertainty around it. The engineer must be able to say how reliable the number is.

**Use AI as a partner, with care.** AI can draft test ideas and test data quickly. The engineer checks the draft, because the partner makes mistakes too.

## Why it matters now

Organizations are placing AI systems in front of customers faster than they are learning to test them. The gap is filled with demonstrations, optimism, and manual spot checks.

The people who can close this gap are still few. Most of them will not come from outside the testing profession. They will be testers and quality engineers who add these skills to what they already know.

For a practitioner, this is the clearest way to stay valuable. The old question was "does it work?" The new question is "how often does it work, how is that known, and is that good enough?" The engineer who can answer it will be needed.
