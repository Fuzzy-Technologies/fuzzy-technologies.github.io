---
layout: handbook-1337
lang: en
title: "Choose a report format · Fuzzy Technologies"
permalink: /manuals/1337/0.3.0/en/reports/
---

# Choose a report format

`report export` reads a saved workspace and verifies its evidence. Give each export a new filename outside the workspace. Its parent directory must already exist.

| Format | Use it for                                                |
| ------ | --------------------------------------------------------- |
| HTML   | A self-contained report a colleague can open in a browser |
| JSON   | The model and its revision for further processing         |
| SARIF  | Findings for a tool that accepts SARIF                    |
| JUnit  | Finding dispositions as test cases in a CI report         |

```sh
python -m fuzzy1337 report export first-review --format html --output review.html --json
python -m fuzzy1337 report export first-review --format json --output review.json --json
```

The `--format` option controls the file. The final `--json` flag makes the command print a machine-readable receipt. Inspect `output_published`, `model_revision` and `report_sha256` to identify the exported snapshot. An empty workspace produces an empty report. `scan_completeness: not-assessed` means the export makes no claim about coverage.

[Open the workspace](/manuals/1337/0.3.0/en/workspaces/) · [Use the result in CI](/manuals/1337/0.3.0/en/ci/) · [Python reporting reference](/1337/api/0.3.0/en/api/fuzzy1337.reporting/)
