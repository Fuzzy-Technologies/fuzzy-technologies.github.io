---
layout: default
permalink: /ru/TKSBrokerAPI-Overview/
lang: ru
alternate_en: /TKSBrokerAPI-Overview/
alternate_ru: /ru/TKSBrokerAPI-Overview/
title: TKSBrokerAPI
description: CLI и библиотека Python для REST API Т-Инвестиций. Получение котировок и данных портфеля, автоматизация торговли на брокерском счёте и в песочнице.
---

<header class="site-header">
  <h1 class="site-title"><a href="/ru/TKSBrokerAPI-Overview/">⚙️ TKSBrokerAPI</a></h1>
  <div class="site-actions">
    <nav class="language-switch" aria-label="Язык">
      <a href="/TKSBrokerAPI-Overview/" lang="en">EN</a>
      <span class="active" aria-current="page">RU</span>
    </nav>
    <a class="brand-button" href="/ru/" aria-label="Назад на Fuzzy Technologies">
      {% include brand-logo.html %}
    </a>
  </div>
</header>

*By [Fuzzy Technologies](/ru/)*<br>
<a href="/ru/TKSBrokerAPI-Overview/">
  <img src="/static/images/TKSBrokerAPI-Logo-neon.png" alt="TKSBrokerAPI Logo">
</a><br>
<a href="https://web.telegram.org/k/#@FuzzyMarketAnalytics"><i>Новости платформы публикуются в Telegram-канале Fuzzy Market Analytics.</i></a><br><br>

⚙️ **TKSBrokerAPI** — платформа с открытым исходным кодом для сбора биржевых данных и автоматизации торговли через REST API Т-Инвестиций. Версия 2.0 поддерживает Python 3.14 и 3.15 и работает как с брокерским счётом, так и с песочницей.

Она решает типичные задачи трейдеров, аналитиков и разработчиков: подключение к брокеру, запрос информации по портфелю, котировкам и операциям, отправка торговых команд — всё в одном инструменте.

TKSBrokerAPI легко встраивается в CI/CD, автоматизированные сценарии и конвейеры обработки данных. Платформа подойдёт как для локальной аналитики, так и для полноценных бэктестов и торговых роботов.

Все сигнальные и торговые сценарии [FMA](/ru/FMA/) также работают на базе платформы TKSBrokerAPI.


### 📦 Как установить TKSBrokerAPI 2.0

Создайте отдельное окружение с Python 3.14 или 3.15. Если у вас есть скрипты для [1.6.287](https://github.com/Fuzzy-Technologies/TKSBrokerAPI/releases/tag/1.6.287), сначала изучите [руководство по переходу](/TKSBrokerAPI/docs/ru/migration.html).

```shell
python -m pip install --only-binary=tksbrokerapi "tksbrokerapi==2.0.380"
python -m tksbrokerapi --version
```

[Файлы на PyPI](https://pypi.org/project/tksbrokerapi/2.0.380/#files) · [Образ на Docker Hub](https://hub.docker.com/r/tim55667757/tksbrokerapi/tags?name=2.0.380) · [Релиз 2.0.380 на GitHub](https://github.com/Fuzzy-Technologies/TKSBrokerAPI/releases/tag/2.0.380)

Для запуска примеров скачайте и распакуйте [исходный код версии 2.0.380 (ZIP)](https://github.com/Fuzzy-Technologies/TKSBrokerAPI/archive/refs/tags/2.0.380.zip).

### 📚 Документация

- [Руководство пользователя](/TKSBrokerAPI/docs/ru/guide.html) · [Запуск демо с ИИ-агентом без токена](/TKSBrokerAPI/docs/ru/guide.html#быстрый-старт-с-ии-агентом)
- [Справочник по Python API](/TKSBrokerAPI/ru/tksbrokerapi.html)
- [История изменений](/TKSBrokerAPI/docs/ru/CHANGELOG.html)
- [Исходный код на GitHub](https://github.com/Fuzzy-Technologies/TKSBrokerAPI)

### Зачем нужна платформа ⚙️ TKSBrokerAPI

Если требуется совместить инвестиции, Python и алготрейдинг, то вам не нужно разбираться в тонкостях сетевых протоколов или документации API. TKSBrokerAPI берёт это на себя.

> Вы пишете гениальную торговую стратегию — всё остальное автоматизирует платформа.

#### 💡 Как это работает

<img src="/static/images/TKSBrokerAPI-flow.png" alt="TKSBrokerAPI Flow">

1. Вы придумываете гениальную торговую идею или алгоритм.
2. Описываете его как сценарий — пошагово, как вы бы торговали вручную.
3. Реализуете сценарий на Python, используя команды и модули TKSBrokerAPI.
4. Платформа берёт на себя подключение к брокеру, обработку данных и выполнение операций.
5. Получаете результат: аналитику, действия и отчёты.
6. ... 🔮 магия 🎩 ...
7. 💰 Профит!

#### 📊 Обогащение и анализ данных

<img src="/static/images/TKSBrokerAPI-extend-data-flow.png" alt="TKSBrokerAPI Analytics"/>

Платформа TKSBrokerAPI помогает не только в торговле, но и в подготовке первичных данных для анализа. Она получает «сырые» данные по активам — акции, облигации, фонды, фьючерсы и валюты — и предоставляет их в удобных форматах:

- 📈 CSV и XLSX — для Excel и табличных редакторов
- 📄 Markdown — для консольных отчётов
- 🧠 Pandas DataFrame — для анализа данных и алгоритмов

Как устроено обогащение данных:

1. Запрос: модуль TKSBrokerAPI получает данные с сервера брокера.
2. Обработка: добавляются расчётные метрики, статистика, агрегаты.
3. Сохранение: результат можно вывести в терминал или сохранить в файл.
4. Анализ: подключаете любимый инструмент (Excel, Jupyter, Power BI) и работаете.
5. Алгоритм: на основе анализа создаёте свою стратегию.
6. Автоматизация: реализуете её в сценарии на Python — и снова запускаете через TKSBrokerAPI.
7. ... 🔮 магия 🎩 ...
8. 💰 Профит!


### 🛠 Как использовать

Платформа работает в двух режимах:

1. **Из командной строки**  

   Чтобы получить отчёт по портфелю в песочнице, задайте токен песочницы в переменной окружения `TKS_SANDBOX_TOKEN`, а идентификатор виртуального счёта — в `TKS_ACCOUNT_ID`.

<details>
  <summary>Запрос портфеля песочницы и фрагмент отчёта</summary>

  <pre><code class="language-markdown">
$ tksbrokerapi --sandbox --overview

# 💼 Client's portfolio

* 📆 **Actual on date:** [… UTC]
* 📄 **Account ID:** […]
* 💰 **Portfolio cost:** … RUB
* 💸 **Changes:** … RUB (…%)

## 📈 Open positions
…
</code></pre>
</details>

2. **Как Python-модуль**  

   Сценарий берёт токен песочницы из переменной окружения и выводит тикер, название инструмента и размер лота.

<details>
  <summary>Пример структуры собственного трейдерского алгоритма</summary>

  <pre><code class="language-python">
from tksbrokerapi.TKSBrokerAPI import TinkoffBrokerServer


class TradeScenario(TinkoffBrokerServer):
    def Run(self, tickers):
        for ticker in tickers:
            self.ticker = ticker
            instrument = self.SearchByTicker()
            if instrument:
                print(instrument["ticker"], instrument["name"], instrument["lot"])


if __name__ == "__main__":
    trader = TradeScenario(token=None, sandbox=True)
    trader.Run(["SBER", "GAZP"])
</code></pre>
</details>

> Пример без токена — [расчёт прибыли при частичной продаже акций](/TKSBrokerAPI/docs/portfolio-exits.html#пример-на-русском) на учебных данных.

<hr/>

{% include site-footer.html %}
