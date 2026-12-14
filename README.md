# Clash Verge 公开配置（脱敏版）

换电脑时用来快速复用 **Clash Verge Rev 的分流规则和应用设置**。仓库里只有规则、脚本模板和设置项，**没有任何订阅链接、订阅地址、节点、服务器、IP 或账户信息**。

订阅仍需你自己在 Clash Verge 里导入，本仓库不提供、也不记录它。

## 仓库内容

| 路径 | 内容 | 同步目标（相对数据目录） |
| --- | --- | --- |
| `settings/verge.yaml` | 应用设置：语言/主题、TUN、开机自启、系统代理、本地端口、延迟测试列表 | `verge.yaml` |
| `settings/dns_config.yaml` | DNS、fake-ip、nameserver 设置（仅公共 DNS） | `dns_config.yaml` |
| `settings/config.yaml` | mihomo 运行时基础配置模板，一般无需同步（由应用自动生成） | `config.yaml` |
| `profiles/merge-loyalsoldier.yaml` | **核心分流规则**：rule-providers + rules 白名单模式 | `profiles/merge-loyalsoldier.yaml` |
| `profiles/script-manual-select.js` | 关闭节点自动切换：把自动选组改造成手动 select，不硬编码节点名 | `profiles/script-manual-select.js` |
| `profiles/*-template.yaml` / `script-default.js` | 空扩展模板（merge/script/rules/proxies/groups），按需取用 | `profiles/` |
| `sync-manifest.json` | **给 Agent 读的同步清单**：文件映射、占位符解析、绑定规则、校验规则 | — |
| `AGENTS.md` | Agent 入口说明 | — |

数据目录：macOS 为 `~/Library/Application Support/io.github.clash-verge-rev.clash-verge-rev`；Windows / Linux 路径见 `sync-manifest.json` 的 `dataDir`。

## 明确不包含的内容

以下内容既不在仓库里，也**禁止**从本机反向提交进来（`.gitignore` 已做防呆）：

- `profiles.yaml` —— 含订阅 URL、token、订阅名、流量与到期信息
- 远程订阅正文（`profiles/` 下 12 位随机名的 `.yaml`）—— 含全部节点与服务器
- `clash-verge.yaml` —— 应用生成的运行时完整配置
- `ruleset/`、`*.mmdb`、`*.dat` —— 规则集与 GeoIP 缓存（体积大，由 rule-providers 自动从公共 CDN 拉取）
- `logs/`、`service-logs/`、`cache.db`、`window_state.json`、`_backup_*/`、`singleton-instance.*`

出现的 IP 只有两类：`127.0.0.1` 等本地回环地址，以及 `8.8.8.8`、`223.6.6.6` 等公共 DNS。

## 占位符 `{{PROXY_GROUP}}`

不同订阅的主代理策略组名不一样，因此 `profiles/merge-loyalsoldier.yaml` 里所有指向代理组的规则都写成 `{{PROXY_GROUP}}`：

```yaml
- "RULE-SET,google,{{PROXY_GROUP}}"
- "MATCH,{{PROXY_GROUP}}"
```

同步时把它替换成你当前订阅里承载代理流量的策略组名（一般是订阅配置 `proxy-groups` 的第一个组）。**替换只发生在本机，替换后的值绝不写回本仓库。**

## 换电脑手动复用

1. 安装并启动一次 Clash Verge Rev，让它生成数据目录。
2. 在 Clash Verge 里正常导入订阅（订阅链接自行保管）。
3. 克隆本仓库。
4. 把 `settings/` 与 `profiles/` 下需要的文件复制到数据目录对应位置。
5. 替换 `{{PROXY_GROUP}}` 为当前订阅的主代理策略组名。
6. 在 `profiles.yaml` 的 `items` 里为新增文件各建一条记录（`uid`/`type`/`name: null`/`file`/`updated`），并把当前订阅 `option.merge` 指向规则文件的 uid、`option.script` 指向脚本的 uid。**注意 option 里存的是 uid，不是文件名。**
7. 在 Clash Verge 中重载配置，等待规则集从 CDN 拉取完成。

## 让 Agent 全自动同步

`sync-manifest.json` 是给 Agent 直接解析的机器可读清单，包含：数据目录、文件映射与动作、占位符解析步骤、`profiles.yaml` 的 item/option 绑定规则、禁止同步清单、敏感信息正则与 IP 白名单、以及 preflight → apply → postflight 工作流和回滚方式。

给 Agent 一句话即可：

> 读取 `sync-manifest.json`，按其 `workflow` 把配置同步到本机 Clash Verge Rev，并在每一步执行 `verification`；不要询问订阅链接，也不要把本机订阅信息写回仓库。

同步流程会自动备份、解析策略组名、创建 items、更新 option、做泄漏检测，失败则回滚。

## 脱敏自查

推送或同步前后，都建议扫一遍：

```bash
# 订阅链接 / token
grep -RniE 'subscribe|/api/v1/client|token=|OwO=' .
# 节点与服务器字段
grep -RniE '^\s*(server|uuid|cipher|password|alterId|skip-cert-verify)\s*:' .
# 公网 IP（排除回环与公共 DNS 后应为空）
grep -RnoE '\b([0-9]{1,3}\.){3}[0-9]{1,3}\b' .
# 未替换的占位符（本机配置里应为 0 处）
grep -Rn '{{PROXY_GROUP}}' ~/Library/Application\ Support/io.github.clash-verge-rev.clash-verge-rev/
```

另外确认仓库里没有订阅服务商名、节点名（地区旗帜 / 线路 / 倍率字样）、流量用量或账户有效期信息。

## 规则说明

采用 [Loyalsoldier/clash-rules](https://github.com/Loyalsoldier/clash-rules) 的**白名单模式**：命中直连/拒绝规则集走 `DIRECT`/`REJECT`，其余流量一律走代理。规则集通过 `rule-providers` 每日从 jsDelivr 公共 CDN 更新，不随仓库分发。额外加了 B 站域名强制直连，避免出口变动触发风控导致登录态失效；并显式声明开发与代码托管工具（GitHub/GitLab/npm/pypi/docker/Stack Overflow/Rust/Go 等）走代理，确保 `git push`、`git clone`、`npm install`、`pip install`、`docker pull` 等常用指令不被规则集更新误伤或误走直连。

`script-manual-select.js` 用于关掉订阅自带的自动测速切换：它遍历 `proxy-groups`，把 `url-test`/`fallback`/`load-balance` 组改成 `select` 并保留原节点列表，不含任何硬编码节点信息。

## 致谢与许可

- 规则集：[Loyalsoldier/clash-rules](https://github.com/Loyalsoldier/clash-rules)
- 客户端：[Clash Verge Rev](https://github.com/clash-verge-rev/clash-verge-rev)

本仓库仅收录自建的规则编排与应用设置，可自由复用与修改。
