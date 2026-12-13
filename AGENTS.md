# AGENTS.md

本仓库是 Clash Verge Rev 的**脱敏公开配置**：只有分流规则和应用设置，用于换机复用。

## 要同步时

**唯一事实来源是 `sync-manifest.json`**，先完整读取它，再按其 `workflow` 执行：

1. `preflight`：定位数据目录、确认订阅已导入、备份将被覆盖的文件、解析 `{{PROXY_GROUP}}`。
2. `apply`：按 `files` 复制并替换占位符，按 `profilesYamlBinding` 创建 items 并更新当前订阅的 `option`（值是 uid，不是文件名）。
3. `postflight`：按 `verification` 做泄漏检测、语法校验、提示重载配置、输出改动清单。

失败或命中敏感模式时按 `workflow.rollback` 回滚。

## 硬性约束

- 不询问、不读取、不记录订阅链接、token、订阅服务商名。
- 不把本机 `profiles.yaml`、订阅正文、`clash-verge.yaml`、`ruleset/`、日志、备份等 `neverSync.paths` 中的任何内容提交或写回本仓库。
- 占位符替换结果只写本机；仓库文件里必须始终保留 `{{PROXY_GROUP}}` 字面量。
- `option.merge` / `option.script` 等绑定值是 `items[].uid`，不是文件名。
- Unix 时间戳一律用系统 `date` 命令获取，不要自行推算。

## 给人类看的说明

见 `README.md`。
