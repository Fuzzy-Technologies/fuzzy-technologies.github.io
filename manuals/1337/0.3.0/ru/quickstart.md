---
layout: handbook-1337
lang: ru
title: "Быстрый старт для Community 0.3.0 · Fuzzy Technologies"
permalink: /manuals/1337/0.3.0/ru/quickstart/
alternate_en: /manuals/1337/0.3.0/en/quickstart/
alternate_ru: /manuals/1337/0.3.0/ru/quickstart/
alternate_zh: /manuals/1337/0.3.0/zh-cn/quickstart/
---

# Быстрый старт для Community 0.3.0

Создайте рабочее пространство, откройте сохранённую модель и выгрузите первый HTML-отчёт. Нужен Python 3.11 или новее. Используйте терминал с выбранным виртуальным окружением или терминал PyCharm, где для проекта уже настроен такой интерпретатор.

```sh
python -m pip install 1337==0.3.0
python -m fuzzy1337 --version
```

Проверьте, что команда вывела `1337 0.3.0`. В каталоге, где ещё нет папки `first-review` и файла `first-review.html`, выполните команды по очереди.

```sh
python -m fuzzy1337 workspace create first-review --id first-review --name "First review" --json
python -m fuzzy1337 workspace open first-review --json
python -m fuzzy1337 report export first-review --format html --output first-review.html --json
```

Откройте **first-review.html** в браузере. У новой модели ревизия 0, находок и записей доказательств пока нет. В результате экспорта будут поле `output_published` со значением `true` и контрольная сумма SHA-256 отчёта. После установки эти команды работают без сети.

Когда коллега передаст рабочее пространство, скопируйте папку целиком. В последних двух командах укажите путь к копии, а для отчёта задайте новое имя. [Перенос рабочего пространства (EN)](/manuals/1337/0.3.0/en/workspaces/) · [Руководство по эксплуатации](/manuals/1337/0.3.0/ru/)
