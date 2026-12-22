---
layout: default
permalink: /TKSBrokerAPI-Overview/
lang: en
title: TKSBrokerAPI
description: Python CLI and library for the T-Invest REST API. Query market data and portfolios or automate trading on brokerage and sandbox accounts.
alternate_en: /TKSBrokerAPI-Overview/
alternate_ru: /ru/TKSBrokerAPI-Overview/
---

<header class="site-header">
  <h1 class="site-title"><a href="/TKSBrokerAPI-Overview/">⚙️ TKSBrokerAPI</a></h1>
  <div class="site-actions">
    <nav class="language-switch" aria-label="Language">
      <span class="active" aria-current="page">EN</span>
      <a href="/ru/TKSBrokerAPI-Overview/" lang="ru">RU</a>
    </nav>
    <a class="brand-button" href="/" aria-label="Back to Fuzzy Technologies">
      {% include brand-logo.html %}
    </a>
  </div>
</header>

*By [Fuzzy Technologies](/)*

<a href="/TKSBrokerAPI-Overview/">
  <img src="/static/images/TKSBrokerAPI-Logo-neon.png" alt="TKSBrokerAPI Logo">
</a>

<a href="https://web.telegram.org/k/#@FuzzyMarketAnalytics"><i>Platform news is published in the Fuzzy Market Analytics Telegram channel.</i></a>

⚙️ **TKSBrokerAPI** is an open-source Python platform for collecting market data and automating trading through the T-Invest REST API. Version 2.0 supports Python 3.14 and 3.15 and connects to both brokerage and sandbox accounts.

It provides one interface for common tasks: connecting to the broker, reading portfolio and market data, retrieving operations, preparing reports and sending trading commands.

TKSBrokerAPI can be used from the command line or imported as a Python module. It also serves as an infrastructure layer for some Fuzzy Market Analytics workflows.

### 📦 Install TKSBrokerAPI 2.0

Use a fresh Python 3.14 or 3.15 environment. If you have scripts for [1.6.287](https://github.com/Fuzzy-Technologies/TKSBrokerAPI/releases/tag/1.6.287), read the [migration guide](/TKSBrokerAPI/docs/migration.html) before switching.

```shell
python -m pip install --only-binary=tksbrokerapi "tksbrokerapi==2.0.380"
python -m tksbrokerapi --version
```

[PyPI files](https://pypi.org/project/tksbrokerapi/2.0.380/#files) · [Docker image](https://hub.docker.com/r/tim55667757/tksbrokerapi/tags?name=2.0.380) · [GitHub release 2.0.380](https://github.com/Fuzzy-Technologies/TKSBrokerAPI/releases/tag/2.0.380)

To run the examples, download and unpack the [2.0.380 source archive (ZIP)](https://github.com/Fuzzy-Technologies/TKSBrokerAPI/archive/refs/tags/2.0.380.zip).

### 📚 Documentation

- [User guide](/TKSBrokerAPI/docs/guide.html) · [Try the offline demo with your AI agent](/TKSBrokerAPI/docs/guide.html#ai-agent-quickstart)
- [Python API reference](/TKSBrokerAPI/tksbrokerapi.html)
- [Release notes](/TKSBrokerAPI/CHANGELOG.html)
- [Source code on GitHub](https://github.com/Fuzzy-Technologies/TKSBrokerAPI)

### Why TKSBrokerAPI exists

When a trading or analytical system needs portfolio state, quotes, orders and market history, the useful part of the work should be the strategy itself — not repeatedly rebuilding broker integration.

> Build the strategy; let the platform handle the broker plumbing.

#### 💡 Typical workflow

<img src="/static/images/TKSBrokerAPI-flow.png" alt="TKSBrokerAPI Flow">

1. Define the trading or analytical idea.
2. Describe it as a sequence of steps.
3. Implement the scenario in Python using TKSBrokerAPI.
4. Let the platform handle broker connectivity and data processing.
5. Produce analytics, actions and reports.

#### 📊 Data collection and enrichment

<img src="/static/images/TKSBrokerAPI-extend-data-flow.png" alt="TKSBrokerAPI Analytics"/>

TKSBrokerAPI can collect raw data for shares, bonds, funds, futures and currencies and expose it in formats useful for further analysis:

- 📈 CSV and XLSX
- 📄 Markdown reports
- 🧠 Pandas DataFrame

A common pipeline is:

1. Request data from the broker.
2. Calculate derived fields, statistics and aggregates.
3. Export or display the result.
4. Analyze it in Excel, Jupyter, Power BI or Python.
5. Turn the analysis into a strategy.
6. Automate the strategy with a Python scenario.

### 🛠 Usage

The platform supports two main modes.

#### 1. Command line

For a sandbox portfolio report, set `TKS_SANDBOX_TOKEN` to your sandbox token and `TKS_ACCOUNT_ID` to the sandbox account ID.

```shell
tksbrokerapi --sandbox --overview
```

The command can produce a Markdown portfolio report with positions, orders, portfolio value and allocation statistics.

#### 2. Python module

This scenario uses the sandbox token from the environment and prints the ticker, instrument name and lot size.

```python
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
```

For an example without a token, [estimate the profit on a partial sale](/TKSBrokerAPI/docs/portfolio-exits.html) using the sample portfolio.

{% include site-footer.html %}
