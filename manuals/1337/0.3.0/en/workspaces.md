---
layout: handbook-1337
lang: en
title: "Open and transfer a workspace · Fuzzy Technologies"
permalink: /manuals/1337/0.3.0/en/workspaces/
---

# Open and transfer a workspace

A workspace is a directory. Keep its `workspace.json`, saved model and evidence together. To hand a review to a colleague, close any writer, copy the complete directory and open the copy on the receiving machine with Community 0.3.0 installed.

```sh
python -m fuzzy1337 workspace open first-review --json
```

Check the workspace ID, model revision, object counts and number of verified evidence records. For the empty [quickstart](/manuals/1337/0.3.0/en/quickstart/) workspace, expect revision 0 and zero evidence records. An existing assessment will report its own counts. If verification fails, retain the original bundle and the error before trying another copy.

Use a separate output filename when [exporting a report](/manuals/1337/0.3.0/en/reports/). A report can be sent on its own for reading. A colleague who needs to verify evidence or re-export another format needs the workspace as well. See the [workspace SDK](/1337/api/0.3.0/en/api/fuzzy1337.workspace/) for programmatic access.
