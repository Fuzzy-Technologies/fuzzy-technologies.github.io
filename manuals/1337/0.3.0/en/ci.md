---
layout: handbook-1337
lang: en
title: "Retain a review in CI · Fuzzy Technologies"
permalink: /manuals/1337/0.3.0/en/ci/
---

# Retain a review in CI

A build that receives a saved assessment can verify the workspace and export it without contacting the original system. Install the same Community version that created the workspace. Give the job a writable output directory.

```sh
python -m fuzzy1337 workspace open first-review --json
python -m fuzzy1337 report export first-review --format junit --output review.junit.xml --json
```

Check both exit codes. The export receipt records the model revision, format, digest and whether the file was published. Keep this receipt with the complete workspace and the JUnit file. Configure the CI platform's test-report viewer to read that file.

Successful export means that the report was written. Separately decide how your build should treat finding dispositions. An empty snapshot has zero JUnit cases. [Report formats and their meaning](/manuals/1337/0.3.0/en/reports/) · [Transfer a workspace](/manuals/1337/0.3.0/en/workspaces/)
