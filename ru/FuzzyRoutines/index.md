---
layout: default
lang: ru
title: FuzzyRoutines — нечёткие вычисления на Python
description: FuzzyRoutines — открытая Python-библиотека для нечётких множеств, лингвистических шкал, дефаззификации и вывода Мамдани и Сугено.
keywords: FuzzyRoutines, Python, нечёткая логика, нечёткие множества, функции принадлежности, лингвистические шкалы, дефаззификация, Мамдани, Сугено, открытый код
permalink: /ru/FuzzyRoutines/
alternate_en: /FuzzyRoutines/
alternate_ru: /ru/FuzzyRoutines/
---

<header class="site-header">
  <h1 class="site-title"><a href="/ru/FuzzyRoutines/">🧮 FuzzyRoutines</a></h1>
  <div class="site-actions">
    <nav class="language-switch" aria-label="Язык">
      <a href="/FuzzyRoutines/" lang="en">EN</a>
      <span class="active" aria-current="page">RU</span>
    </nav>
    <a class="brand-button" href="/ru/" aria-label="Назад на Fuzzy Technologies">
      {% include brand-logo.html %}
    </a>
  </div>
</header>

<section>
  <p class="eyebrow">Открытый код · Python · Нечёткая математика</p>
  <p class="hero-lead"><strong>FuzzyRoutines</strong> — компактная Python-библиотека для явных и проверяемых нечётких вычислений.</p>
  <p>Функции принадлежности, нечёткие множества, лингвистические шкалы и вывод Мамдани и Сугено подходят для исследований, обучения, экспертных систем и инженерных прототипов.</p>
  <div class="hero-actions">
    <a class="button-neon" href="https://github.com/Fuzzy-Technologies/FuzzyRoutines">GitHub</a>
    <a class="button-neon" href="https://pypi.org/project/fuzzyroutines/2.2.339/">PyPI</a>
  </div>
</section>

## Основные возможности

<div class="direction-grid">
  <section class="direction-card">
    <h3>Функции принадлежности</h3>
    <p>Гиперболическая, колоколообразная, параболическая, треугольная, экспоненциальная, сигмоидальная, функция желательности и трапециевидная функция с явными параметрами.</p>
  </section>
  <section class="direction-card">
    <h3>Нечёткие множества и дефаззификация</h3>
    <p>Нечёткое множество объединяет функцию принадлежности с интервалом носителя и позволяет получить численный результат дефаззификации.</p>
  </section>
  <section class="direction-card">
    <h3>Лингвистические шкалы</h3>
    <p>Можно создавать упорядоченные нечёткие шкалы или использовать готовую универсальную шкалу Min–Low–Med–High–Max для интерпретации нормированных значений.</p>
  </section>
  <section class="direction-card">
    <h3>Нечёткий вывод по правилам</h3>
    <p>С помощью нечётких операторов можно составлять правила для вывода Мамдани или Сугено и проверять степень срабатывания каждого правила.</p>
  </section>
</div>

## Установка и первый пример

Установите стабильный выпуск из PyPI.

```bash
python -m pip install fuzzyroutines==2.2.339
```

Создайте небольшую лингвистическую шкалу и классифицируйте температуру:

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

Чтобы посмотреть примеры из репозитория, клонируйте исходники выпуска.

```bash
git clone --branch v2.2.339 --single-branch https://github.com/Fuzzy-Technologies/FuzzyRoutines.git
```

## Состояние проекта

Стабильный выпуск FuzzyRoutines `2.2.339` поддерживает CPython 3.13 и 3.14. Пакет распространяется под лицензией Apache-2.0 и устанавливается без внешних зависимостей. Существующие скалярные вызовы и исторические импорты сохраняют совместимость.

В серии 2.2 появились переносимые проекты в JSON и YAML, несколько именованных выходов, аудит правил с поиском контрпримеров на выборке и необязательные пакетные вычисления NumPy для поддерживаемых моделей Сугено. Из командной строки можно запускать проекты и сохранять графики правил в SVG.

## Ссылки проекта

- [Исходный код и примеры использования](https://github.com/Fuzzy-Technologies/FuzzyRoutines)
- [Заметки к выпуску FuzzyRoutines 2.2.339](https://github.com/Fuzzy-Technologies/FuzzyRoutines/releases/tag/v2.2.339)
- [FuzzyRoutines 2.2.339 в PyPI](https://pypi.org/project/fuzzyroutines/2.2.339/)
- [Документация и справочник API](/FuzzyRoutines/api/latest/ru/)
- [Тесты](https://github.com/Fuzzy-Technologies/FuzzyRoutines/tree/master/tests)
- [Лицензия Apache-2.0](https://github.com/Fuzzy-Technologies/FuzzyRoutines/blob/master/LICENSE)

{% include site-footer.html %}
