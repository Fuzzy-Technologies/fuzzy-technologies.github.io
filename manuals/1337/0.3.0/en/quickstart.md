---
layout: handbook-1337
lang: en
title: "Quickstart for Community 0.3.0 · Fuzzy Technologies"
permalink: /manuals/1337/0.3.0/en/quickstart/
alternate_en: /manuals/1337/0.3.0/en/quickstart/
alternate_ru: /manuals/1337/0.3.0/ru/quickstart/
alternate_zh: /manuals/1337/0.3.0/zh-cn/quickstart/
---

# Quickstart for Community 0.3.0

Create a local workspace, reopen the saved model, and export your first HTML report. You need Python 3.11 or newer. Open a terminal with a fresh virtual environment selected, or use the terminal in a PyCharm project configured with that environment.

```sh
python -m pip install 1337==0.3.0
python -m fuzzy1337 --version
```

The version line should read `1337 0.3.0`. From a directory where the new workspace and report names are free, run:

```sh
python -m fuzzy1337 workspace create first-review --id first-review --name "First review" --json
python -m fuzzy1337 workspace open first-review --json
python -m fuzzy1337 report export first-review --format html --output first-review.html --json
```

Open **first-review.html** in a browser. The empty model is at revision 0 with zero findings and zero verified evidence records. The export receipt gives `output_published: true` and the report's SHA-256. These commands work offline after installation.

To inspect a colleague's assessment, copy their complete workspace directory. Run the last two commands with the copied path and a new filename for your report. [Transfer a workspace](/manuals/1337/0.3.0/en/workspaces/) · [Report formats](/manuals/1337/0.3.0/en/reports/) · [Operator handbook](/manuals/1337/0.3.0/en/)
