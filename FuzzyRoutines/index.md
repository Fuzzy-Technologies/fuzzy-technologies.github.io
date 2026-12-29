---
layout: default
lang: en
title: FuzzyRoutines — Fuzzy computing for Python
description: FuzzyRoutines is an open-source Python library for fuzzy sets, linguistic scales, defuzzification, and Mamdani and Sugeno inference.
keywords: FuzzyRoutines, Python, fuzzy logic, fuzzy sets, membership functions, linguistic scales, defuzzification, Mamdani, Sugeno, open source
permalink: /FuzzyRoutines/
alternate_en: /FuzzyRoutines/
alternate_ru: /ru/FuzzyRoutines/
---

<header class="site-header">
  <h1 class="site-title"><a href="/FuzzyRoutines/">🧮 FuzzyRoutines</a></h1>
  <div class="site-actions">
    <nav class="language-switch" aria-label="Language">
      <span class="active" aria-current="page">EN</span>
      <a href="/ru/FuzzyRoutines/" lang="ru">RU</a>
    </nav>
    <a class="brand-button" href="/" aria-label="Back to Fuzzy Technologies">
      {% include brand-logo.html %}
    </a>
  </div>
</header>

<section>
  <p class="eyebrow">Open Source · Python · Fuzzy Mathematics</p>
  <p class="hero-lead"><strong>FuzzyRoutines</strong> is a compact Python library for explicit, inspectable fuzzy calculations.</p>
  <p>It provides membership functions, fuzzy sets, linguistic scales, and Mamdani and Sugeno inference for research, education, expert systems, and engineering prototypes.</p>
  <div class="hero-actions">
    <a class="button-neon" href="https://github.com/Fuzzy-Technologies/FuzzyRoutines">GitHub</a>
    <a class="button-neon" href="https://pypi.org/project/fuzzyroutines/2.2.339/">PyPI</a>
  </div>
</section>

## Core capabilities

<div class="direction-grid">
  <section class="direction-card">
    <h3>Membership functions</h3>
    <p>Hyperbolic, bell, parabolic, triangular, exponential, sigmoidal, desirability, and trapezoidal membership functions with explicit parameters.</p>
  </section>
  <section class="direction-card">
    <h3>Fuzzy sets and defuzzification</h3>
    <p>Fuzzy sets combine a membership function with a support interval and expose a numerical defuzzification result.</p>
  </section>
  <section class="direction-card">
    <h3>Linguistic scales</h3>
    <p>Build ordered fuzzy scales or use the predefined Min–Low–Med–High–Max universal scale to interpret normalized values.</p>
  </section>
  <section class="direction-card">
    <h3>Rule-based inference</h3>
    <p>Use fuzzy operators to compose rules, run Mamdani or Sugeno inference, and inspect rule activations.</p>
  </section>
</div>

## Install and try it

Install the stable release from PyPI.

```bash
python -m pip install fuzzyroutines==2.2.339
```

Create a small linguistic scale and classify a temperature:

```python
from fuzzyroutines import (
    ContinuousUniverse, LinguisticScale, LinguisticTerm, ScalarFuzzySet, Triangle,
)

universe = ContinuousUniverse(0, 40, True, True)
scale = LinguisticScale((
    LinguisticTerm("Comfort", ScalarFuzzySet(universe, Triangle(16, 22, 28))),
))
result = scale.Fuzzify(24)
print(result.selectedTerms[0].name)  # Comfort
```

To explore the repository examples, clone the source for this release.

```bash
git clone --branch v2.2.339 --single-branch https://github.com/Fuzzy-Technologies/FuzzyRoutines.git
```

## Project status

FuzzyRoutines `2.2.339` is the stable release for CPython 3.13 and 3.14. The Apache-2.0 package has no mandatory runtime dependencies. Existing scalar calls and historical imports remain compatible.

The 2.2 series adds portable JSON and YAML workflows, multiple named outputs, rule audits with sampled counterexamples, and optional NumPy batch evaluation for supported Sugeno models. The CLI can run projects and export rule plots as SVG.

## Project links

- [Source code and usage examples](https://github.com/Fuzzy-Technologies/FuzzyRoutines)
- [FuzzyRoutines 2.2.339 release notes](https://github.com/Fuzzy-Technologies/FuzzyRoutines/releases/tag/v2.2.339)
- [FuzzyRoutines 2.2.339 on PyPI](https://pypi.org/project/fuzzyroutines/2.2.339/)
- [Documentation and API reference](/FuzzyRoutines/api/latest/en/)
- [Tests](https://github.com/Fuzzy-Technologies/FuzzyRoutines/tree/master/tests)
- [Apache-2.0 License](https://github.com/Fuzzy-Technologies/FuzzyRoutines/blob/master/LICENSE)

{% include site-footer.html %}
