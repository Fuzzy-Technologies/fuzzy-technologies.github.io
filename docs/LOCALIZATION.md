# Public localization and terminology policy

This policy governs public website localization for Fuzzy Technologies.

## Canonical language

English is the canonical source for public product meaning, technical claims, release facts, links, and positioning.

Russian is an adaptive public edition. It must preserve the canonical meaning without translating word for word.

When canonical English copy changes, the corresponding Russian copy should be reviewed in the same pull request whenever practical.

## Public URL convention

English uses unprefixed URLs; Russian uses `/ru/`. For FMA, use `/FMA/` and `/ru/FMA/`. Instrument lists use `instruments.html` below the matching FMA directory. Navigation, article series links, templates, canonical URLs, and language alternates must follow this convention.

The legacy explicit English FMA URLs redirect to the current English URLs. Retired Chinese pages are not built; their source remains in Git history. The unprefixed `/FMA/` and `/FMA/instruments.html` now serve English; Russian links must explicitly use `/ru/FMA/`.

Use current-origin paths for internal navigation and assets, including links to organization project sites. Canonical and social metadata derive their absolute URLs from the configured production origin. See the [previous and new website URLs](DOMAIN_MIGRATION.md).

## General rules

- Write for native technical practitioners in each language.
- Translate intent and practitioner meaning rather than English sentence structure.
- Prefer established local engineering, trading, AI, and cybersecurity terminology over literal calques or invented wording.
- Keep product names, trademarks, protocol names, standard acronyms, code identifiers, commands, package names, version numbers, and repository paths unchanged where appropriate.
- Do not strengthen or weaken claims during localization.
- Product maturity, roadmap status, limitations, disclaimers, financial wording, and security claims must remain equivalent across locales.
- Internal code, API identifiers, engineering contracts, ADRs, issues, and pull-request technical text remain English unless a project explicitly defines otherwise.
- Layout and visual structure remain locale-independent unless a separate design change is requested.

## English style

Public English should read like native engineering and security product copy, not an internal architecture memo or generic marketing text.

Prefer concrete practitioner-facing wording. Keep sentences compact and avoid inflated claims.

## Russian style

Russian public copy must read as original professional Russian rather than translated English syntax.

Prefer established terminology such as:

- информационная безопасность;
- анализ защищённости;
- тестирование на проникновение / пентест;
- поверхность атаки;
- анализ достижимости;
- пути атаки;
- меры защиты;
- торговые системы;
- алгоритмическая торговля;
- количественный анализ;
- оценка риска;
- нечёткая логика;
- автоматизация;
- прикладные исследования и разработка.

Avoid generic English nouns in running Russian prose when a normal professional Russian equivalent exists.

## Cross-locale review checklist

1. English remains the canonical source and is factually current.
2. Russian preserves the same meaning without copying English syntax.
3. Product maturity, roadmap status, limitations, and disclaimers remain equivalent.
4. Security, trading, AI, and automation terminology is natural for the target audience.
5. Product names, commands, API names, versions, repository paths, and package names remain exact.
6. Links point to the current canonical project owner and destination.
7. Page titles, descriptions, keywords, and visible copy do not contradict one another.
8. No locale retains stale claims removed from canonical English.
9. No translation introduces stronger performance, financial, security, or legal claims.
10. Layout and visual structure remain unchanged unless separately requested.
