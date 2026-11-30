---
layout: handbook-1337
lang: zh-CN
title: "Community 0.3.0 快速入门 · Fuzzy Technologies"
permalink: /manuals/1337/0.3.0/zh-cn/quickstart/
alternate_en: /manuals/1337/0.3.0/en/quickstart/
alternate_ru: /manuals/1337/0.3.0/ru/quickstart/
alternate_zh: /manuals/1337/0.3.0/zh-cn/quickstart/
---

# Community 0.3.0 快速入门

本例带你创建本地工作空间，重新打开已保存的模型，再导出第一份 HTML 报告。需要 Python 3.11 或更高版本。请在已选好虚拟环境的终端中操作，也可以使用已配置该解释器的 PyCharm 项目终端。

```sh
python -m pip install 1337==0.3.0
python -m fuzzy1337 --version
```

确认版本显示为 `1337 0.3.0`。在尚无 `first-review` 目录和 `first-review.html` 文件的位置依次执行以下命令。

```sh
python -m fuzzy1337 workspace create first-review --id first-review --name "First review" --json
python -m fuzzy1337 workspace open first-review --json
python -m fuzzy1337 report export first-review --format html --output first-review.html --json
```

用浏览器打开 **first-review.html**。新模型的修订号为 0，发现数和已验证的证据记录数均为 0。导出结果中的 `output_published` 为 `true`，并附有报告的 SHA-256 校验值。安装完成后，这些命令均可离线运行。

如果要查看同事的检查结果，请复制完整的工作空间目录。在最后两条命令中改用副本路径，并为导出的报告指定新文件名。[迁移工作空间（英文）](/manuals/1337/0.3.0/en/workspaces/) · [使用手册](/manuals/1337/0.3.0/zh-cn/)
