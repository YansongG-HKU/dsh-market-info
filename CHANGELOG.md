# Changelog

All notable changes to `dsh-market-info` are documented here.
Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/); versions follow [SemVer](https://semver.org/).

## [1.10.9] — 2027-01-01

- 对齐 DeepSeek Harness 0.4.0-rc.2（Desktop）：`engines.dsh` 由 `^0.3.0-rc.2` 升到 `^0.4.0-rc.2`，package.json 与运行时版本常量同步到 1.10.9；0.4.0-rc.2 桌面运行时该插件行 active（rows>0、fiberPhase=active），本地回归 29/29 通过。
- 新增原创 `icon.svg`（36×36 透明底三根蜡烛图）并导出 `./icon`、列入 `files`；新增 locale/en.json、locale/zh.json 提供 `meta`，并加入 `./locale/*.json` 导出与 `files`。
- 同步远端许可证变更：LICENSE、README 与 package.json 的 license 更新为 MITNC-1.0（`SEE LICENSE IN LICENSE`）。

## [1.10.8] — 2026-12-15

- 对齐 DeepSeek Harness 0.3.0-rc.2（Desktop）：`engines.dsh` 由 `^0.3.0-rc.1` 升到 `^0.3.0-rc.2`，`SERVICE_VERSION`（lib/service.mjs）与 package.json 同步到 1.10.8（手写 client.js 无版本常量、本版未改）；0.3.0-rc.1 → 0.3.0-rc.2 的唯一升级项是自动电脑操作从可选组合包移入内置插件设置（cua-bundle-retired），本插件未使用该组合包或相关配置，其余公开扩展点无变化；0.3.0-rc.2 桌面运行时该插件行 active，本地回归 29/29 通过。

## [1.10.7] — 2026-12-13

- 对齐 DeepSeek Harness 0.3.0-rc.1（Desktop，React 19 Client）：`engines.dsh` 收紧为 `^0.3.0-rc.1`，运行时常量与 README 兼容性说明同步到本版；Host/Client 公开扩展点在 0.2.2-rc.5 → 0.3.0-rc.1 之间没有本插件依赖的破坏性变化，本地回归 29/29 通过。

## [1.10.6] — 2026-12-02

- 新增 `.github/workflows/release-gate.yml` 与 `scripts/verify-release.mjs`：tag 推送时校验 package.json / 运行时常量 / CHANGELOG 三处版本一致。
- 新增 `npm run verify:release` 本地入口；无行为变更。
## [1.10.5] — 2026-12-02

- 新增 SERVICE_VERSION 运行时常量（与 package.json 同步），供生命周期引擎做版本漂移检测；行为不变，测试全绿。

## [1.10.4] — 2026-11-19

- Align with DeepSeek Harness 0.2.2-rc.5: `engines.dsh` raised to `>=0.2.2-rc.5`; the client slot contract and the host tools / systemPrompt / webServer interfaces are unchanged. 29/29 tests pass; the README compatibility line now names 0.2.2-rc.5.

## [1.10.3] — 2026-11-15

- Align with DeepSeek Harness 0.2.2-rc.3: `engines.dsh` raised to `>=0.2.2-rc.3`; the client slot contract and the host tools / systemPrompt / webServer interfaces are unchanged. 29/29 tests pass.

## [1.10.2] — 2026-11-12

- 行情和历史缓存按设置隔离，旧请求不回填新缓存，旧熔断在配置变更后重置。同一配置和时间窗口的历史请求共享一次抓取。[Issue #6](https://github.com/YansongG-HKU/dsh-market-info/issues/6)

## [1.10.1] — 2026-11-10

- Concurrent news refreshes share the same upstream fetch under the same settings, with filtering applied per caller. Settings updates and feed imports invalidate the cached data and prevent older refreshes from replacing it. A loopback RSS test verifies one upstream request for eight concurrent callers. See [#5](https://github.com/YansongG-HKU/dsh-market-info/issues/5).

## [1.10.0] — 2026-11-08

### Added — 资金面四联（只读视图，新序列 1 条）

四条序列（单位统一亿元）组合成总览页的「资金面四联」卡片：

| 序列 | 点数 | 2026-11-06 最新值 |
| --- | --- | --- |
| flow.market-net 主力净流入 | 120 | **−524.97 亿元** |
| flow.market-turnover 全市场成交额 | 120 | **16,577.94 亿元** |
| flow.northbound-turnover 北向成交额 | 120 | **2,625.93 亿元** |
| flow.southbound-net 南向净买入 | 120 | **24.15 亿元** |

- 新增 `flow.market-turnover`：沪综指 + 深成指日线 `f57`（元）之和，与 `market-net` 同源同日。
- 序列 **11 → 12 条**，有历史 **10 → 11 条**；仍是 `?rebuild=1` 一次重建 11 条，零本地聚合。
- 新增请求：回填 +2（两条指数 kline），稳态每天 +2（20 小时节流）。合计回填 6 次请求、稳态 ≤6 次/天。

### 对齐规则（不做无依据拼接）

- **严格取交集**：只保留四条序列都存在的交易日，实测 117 个共同交易日（2026-05-14 → 11-06），丢弃 6 个不齐日期，**不插值、不填充**。
- 每条序列的「最新值」独立于交集报告：一条序列晚一天不会让整板上移。
- 不参与四联的序列显式列出原因（`funding.margin` 不同源起点、`options.pcr` 无历史、`volatility.vix` 美股日历、利率/BDI 量纲不同）。

### Tests

`series-smoke` 8 → **10**：交集对齐（丢弃非共同日期、不插值）、无数据时的错误文案。
合计 **114 项**（sources 31 + series 10 + plugin 11 + smoke 62）全绿。

### 验收

- 重启 DSH 后总览页出现「资金面四联」，四块指标各带最新日期与迷你曲线。
- 首次打开会触发 `series()` 回填，其中 `market-turnover` 需一次 2 请求补齐 120 天。
## [1.9.0] — 2026-11-08

### 探测 — 行业资金流日频历史

可用端点：`push2his.eastmoney.com/api/qt/stock/fflow/daykline/get?secid=90.BK####`
板块资金流日线，120 个交易日（2026-05-14 → 11-06）。逐字段核实（`f51..f65`）：

| 字段 | 含义 | 校验 |
| --- | --- | --- |
| f51 | 日期 | — |
| f52 | 主力净流入（元） | 与面板「视频媒体 主力净流入 −8,239 万」完全一致 ✅ |
| f53–f56 | 小单 / 中单 / 大单 / 超大单净流入 | `f52 == f55 + f56` 且 `f53 + f54 == −f52` ✅ |
| f57–f61 | 各档净占比 | 与金额同步 |
| f63 | 涨跌幅 | 6.25% 与面板一致 ✅ |

### 交叉验证 — 行业合计不能代表全市场（结论：不接入）

| 口径 | 2026-11-06 主力净流入 |
| --- | --- |
| 100 个行业板块加总 | **+61.81 亿元** |
| 全 A 5,218 只个股 `f62` 合计（56 页） | **−524.95 亿元** |
| 沪综指 + 深成指 两条 fflow | **−524.97 亿元** |

行业合计与全市场**方向相反、差 586.76 亿元** → 东财行业板块并非全市场划分。
因此**行业资金流合计不纳入序列**：交叉验证不通过，且每日聚合需要 100 次板块请求，与轻量化冲突。

### Added — 交叉验证的副产品：全市场主力净流入（已验证）

同一组数据顺带证明：**沪综指（`1.000001`）+ 深成指（`0.399001`）的 fflow 之和 ≈ 全 A 个股合计**
（−524.97 vs −524.95，误差 0.02 亿元 / 0.004%）。于是用 **2 次请求**就能得到验证过的全市场口径。

- 新序列 `flow.market-net` 全市场主力净流入（亿元），回填 120 天，实测最新 **−524.97 亿元**。
- 稳态每天最多 2 次请求（20 小时节流），零本地聚合。

### 序列格局：10 → 11，有历史 9 → 10

| 序列 | 点数 | 单位 |
| --- | --- | --- |
| flow.market-net | 120 | 亿元 |
| flow.northbound-turnover | 120 | 亿元 |
| flow.southbound-net | 120 | 亿元 |
| volatility.vix | 120 | — |
| funding.margin | 90 | 亿元 |
| rates × 3 | 各 60 | %/bp |
| money.gc001 | 60 | % |
| shipping.bdi | 60 | — |
| options.pcr | 0 | —（仍 forward-only） |

### Tests

`series-smoke` 7 → **8**（新增：flow 系列单位统一为亿元、三条跨境/全市场序列齐备）。
合计 **112 项**（sources 31 + series 8 + plugin 11 + smoke 62）全绿。

### 风险

- `f62` 的「主力」= 超大单 + 大单，是东财口径而非交易所官方口径；与其他数据商的「主力」定义可能有差异。
- 全市场口径由两条指数序列相加，若上游调整指数成分或新增北交所口径，需用 `全 A 个股合计` 复核（本轮已建立该复核方法）。
- 行业维度若有强需求，可做「行业快照 adapter」（已有 `sector`）或单行业深度跟踪，而不是全行业合计。
## [1.8.0] — 2026-11-08

### 逐字段核实 — 北向资金 `RPT_MUTUAL_DEAL_HISTORY`

500 行样本、6 个通道（`MUTUAL_TYPE`）逐条打印，结论：

| 通道 | 行数 | `DEAL_AMT` 非空 | `NET_DEAL_AMT` 非空 | `BUY_AMT` 非空 |
| --- | --- | --- | --- | --- |
| 001 / 003 / 005（北向） | 83–84 | **全部** | **0 行** | **0 行** |
| 002 / 004 / 006（南向） | 83 | 全部 | **全部** | **全部** |

北向的 `FUND_INFLOW`、`NET_DEAL_AMT`、`QUOTA_BALANCE`、`ACCUM_DEAL_AMT`、`BUY_AMT`、`SELL_AMT`、
`HOLD_MARKET_CAP` **全部为 null**——这是官方已停止披露北向资金净买入，不是接口故障。
因此**北向净买入不接入**（没有数据就不编）。

### 三组交叉验证（决定接什么）

1. `005.DEAL_AMT` = `001` + `003`：128,368.26 + 134,225.04 = **262,593.30** ✅ → 005 = 北向合计。
2. `006.NET_DEAL_AMT` = `002` + `004`：3,907.65 + (−1,492.74) = **2,414.91** ✅
   且 `006.BUY_AMT` = 29,551.77 + 15,162.98 = **44,714.75** ✅ → 006 = 南向合计。
3. 南向 `NET_DEAL_AMT == BUY_AMT − SELL_AMT`：30 行抽检 **0 处不符** ✅

历史深度：**134 个交易日**（2026-04-16 → 2026-11-06），远超 60 天门槛。
单位：金额字段为**百万元**（128,368.26 → 1,283.68 亿元沪股通日成交额；005 合计 2,625.93 亿元）。

### Added — 两条新序列（用合计行，避免重复计）

- `flow.northbound-turnover` 北向成交额：`005.DEAL_AMT / 100`（亿元），实测最新 **2,625.93 亿元**
- `flow.southbound-net` 南向净买入：`006.NET_DEAL_AMT / 100`（亿元），实测最新 **24.15 亿元**

稳态更新 6 小时节流、每次 1 个小请求；`?rebuild=1` 时一次性拉 800 行重建两条。

### 序列格局：8 → 10，其中 9 条有历史

| 序列 | 点数 | 单位 | 回填来源 |
| --- | --- | --- | --- |
| flow.northbound-turnover | 120 | 亿元 | RPT_MUTUAL_DEAL_HISTORY（005） |
| flow.southbound-net | 120 | 亿元 | RPT_MUTUAL_DEAL_HISTORY（006） |
| volatility.vix | 120 | — | CBOE CSV |
| funding.margin | 90 | 亿元 | RPTA_RZRQ_LSHJ |
| rates × 3 | 各 60 | %/bp | RPTA_WEB_TREASURYYIELD |
| money.gc001 | 60 | % | 东财回购日 K |
| shipping.bdi | 60 | — | 东财日 K |
| options.pcr | 0 | — | 无公开历史 |

### Tests

`series-smoke` 6 → **7**（序列目录一致性：≥10 条、id 唯一、两条跨境序列存在）。
合计 **111 项**（sources 31 + series 7 + plugin 11 + smoke 62）全绿。

### 风险

- 北向成交额是**成交额**，不是净流入；两者不可互换解读。
- 南向净买入依赖百万元→亿元换算，上游若改单位需复核 `BUY−SELL` 恒等式。
- 回填请求约 200KB 级别，仅在首启或 `?rebuild=1` 时发生。
## [1.7.0] — 2026-11-08

### Added — 两融余额进入可回填序列

先核字段，再接数据。`RPTA_RZRQ_LSHJ`（东财两融历史汇总）实测字段：

| 字段 | 含义 | 实测值 |
| --- | --- | --- |
| `RZYE` | 融资余额（元） | 2,278,522,972,916（2.279 万亿） |
| `RQYE` | 融券余额（元） | 28,810,704,474（288 亿） |
| `RZYEZB` | 融资余额占流通市值比 | 2.496% |
| `RZJME` | 融资净买入（元） | 67.0 亿 |
| `LTSZ` | 流通市值（元） | 91.27 万亿 |

序列取 `(RZYE + RQYE) / 1e8`，单位亿元。回填 **90 个交易日**，最新值 **23,073.34 亿元**（2.307 万亿），
与「2.279 万亿融资 + 288 亿融券」自洽。

稳态更新：序列末点超过 6 小时才补一次单行查询（底层本来就是日频），不构成常规请求负担。

### 当前序列（8 条，7 条有历史）

| 序列 | 点数 | 回填来源 |
| --- | --- | --- |
| volatility.vix | 120 | CBOE 公开 CSV |
| funding.margin | **90** | 东财两融历史报表 |
| rates.cn-10y / us-10y2y / cn-us-10y | 各 60 | 东财国债收益率报表 |
| money.gc001 | 60 | 东财回购日 K |
| shipping.bdi | 60 | 东财日 K |
| options.pcr | 0 | 无公开历史（仅当日值） |

### 设计一致性

仍然是「本地只缓存、随时可重建」：`GET /api/series?rebuild=1` 会清空并重新回填 7 条序列，
换机零迁移。没有任何本地聚合逻辑。
## [1.6.0] — 2026-11-08

### 架构 — 时间序列改为「可重建缓存」，不做本地聚合

按「轻量 + 可迁移」的要求重新定了一次性：**本机不积累历史，只在需要时从公开历史接口回填**，
`series.json` 因此是**可丢弃缓存**，不是数据资产。

- 新增 `GET /api/series?rebuild=1`：清空本地缓存并重新回填。
  换电脑/换目录后跑一次即可恢复全部曲线，零迁移成本。
- 回填只在该序列为空时触发（`< 2` 个点），稳态零成本。

### Added — VIX 120 天历史（公开 CSV 回填）

CBOE 公开的 `VIX_History.csv`（9,312 行、1990 年至今、约 460KB）取最近 120 个收盘价，
直接构成 `volatility.vix` 序列。一次请求、无本地计算、无需累积。

> 坑：CBOE 的日期是 `MM/DD/YYYY`，`Date.parse('11/06/2026T00:00:00Z')` 返回 NaN，
> 必须直接 `Date.parse('11/06/2026')`。第一次回填拿到 0 个点就是因为这个。

### 当前序列（7 条，6 条有历史）

| 序列 | 点数 | 来源 | 可回填 |
| --- | --- | --- | --- |
| volatility.vix | 120 | CBOE 公开 CSV | ✅ |
| rates.cn-10y | 60 | 东财国债收益率报表 | ✅ |
| rates.us-10y2y | 60 | 同上 | ✅ |
| rates.cn-us-10y | 60 | 同上 | ✅ |
| money.gc001 | 60 | 东财回购日 K | ✅ |
| shipping.bdi | 60 | 东财日 K | ✅ |
| options.pcr | 0 | 无公开历史源 | ❌ 仅当日值 |

### 未采纳

**本地聚合 PCR**：按你的要求不做。它会让本机变成「数据仓库」，换机就断，且每天一次批量抓取
几百个合约日 K 也不轻。PCR 保留当日值，历史曲线由 VIX 这类可回填指标承担。

**两融历史**（`RPTA_RZRQ_LSHJ`，实测可用、可排序）留到下一轮：字段语义（`NEW`/`ZDF`/`LTSZ`）
还没核实，宁可先不标。
## [1.5.1] — 2026-11-08

### Changed — 三条实时网络断言改为「可跳过」

这几个测试此前会因上游抖动假失败，且失败信息看起来像功能坏了：

- `feed item reads end-to-end with its title as hint`：授权转载副本可能付费墙/改版/变慢，
  现在读不到正文就打印 `(skip: live article unavailable)` 并放过。
- `reader resolves Google News links`：Google News RSS 返回空或不可达时同样跳过，
  不再断言「必须有条目」。
- `ml_company tool resolves a company dossier`：断言改为「字段形状正确」，
  巨潮/上交所那一刻为空时打印 `(skip: no filings from upstream)` 而不是失败。

原则：**实时网络断言只验证契约（形状、类型、可解析），不验证上游今天是否给数据。**

### Added — 序列明确标注「有没有历史」

`/api/series` 的每条序列新增 `hasHistory` 与 `note`。PCR 返回
`hasHistory:false` + `"无公开历史源（东财无 PCR 报表、上交所返回 data:null），从首次运行起向前累积"`。
空折线现在读起来是「没有历史源」，不再是「功能坏了」。

### 实测

- 四套测试：sources 31 / series 6 / plugin 11 / smoke 62 = **110 项全绿**（此前 smoke 61+1、plugin 10+1）。
- 序列状态：利率×3 + 隔夜回购 + BDI 各 60 点；PCR 0 点（forward-only）。
## [1.5.0] — 2026-11-08

### Added — 隔夜资金价格纳入 60 天回填

`money.gc001` 用东财回购日 K（`push2his`，secid `1.204001`）补上 60 个点，
与利率曲线、BDI 一致。实测 `[series] backfilled ... gc001=60`。

当前时间序列状态：

| 序列 | 回填 | 点数 |
| --- | --- | --- |
| rates.cn-10y | ✅ | 60 |
| rates.us-10y2y | ✅ | 60 |
| rates.cn-us-10y | ✅ | 60 |
| money.gc001 | ✅ | 60 |
| shipping.bdi | ✅ | 60 |
| options.pcr | ❌ 无公开历史源 | 0（向前累积） |

### Changed — KPI 带按主题分组

总览顶部从一排 8 张卡改成三段，每段带小标题：

- **利率与资金面**：中国 10Y / 美国 10Y / 中美利差 / 隔夜回购（新增）
- **汇率**：美元指数 / 离岸人民币
- **情绪与运价**：期权 PCR / BDI

数值在卡内，迷你曲线在数值下方，主题标签在最上面一行——扫描路径从「一排数字」变成「先看主题再看数字」。

### 未解决 — 期权 PCR 历史

东财 `RPT_OPTION_PCR` / `RPT_QQ_PCR` / `RPT_OPTION_DAILY` / `RPT_OPTION_STATISTICS` / `RPT_OPTION_DEAL`
全部「报表配置不存在」；上交所 `COMMON_SSE_ZQPZ_YSP_QQ_HYRQ_L` 返回结构但 `data:null`。
PCR 需要按日汇总全市场合约成交额，公开接口没有现成序列，本轮只能继续向前累积。

### 验证方式说明

共享 Playwright 浏览器被另一个应用接管（本项目的已知风险），本轮改用 API + 静态检查验收：
`/api/series` 六条序列、`/api/collect?cat=money` 6 条、`/api/collect?domain=funding` 50 条、
`/api/sources` 49 源 / 20 类别 / 7 域。截图留待下一次浏览器可用时补。
## [1.4.0] — 2026-11-08

### Added — 交易所回购利率（补上资金利率这个缺口）

SHIBOR 走了几条路都不通：东财没有 `RPT_SHIBOR*` 报表，货币网 `ShiborHis` 只回曲线容器配置
（`baseCurveCfgList`，不含数值），`secid=100.SHIBOR` 返回 `data:null`。
**换了个问法**：不问「SHIBOR 是多少」，而问「钱今天什么价」——上交所/深交所质押式回购是真实成交价格，
东财按普通证券报价，稳定可取。

新增 `lib/sources/money.mjs`，适配器 `repo-rates`：

| 品种 | 实测 |
| --- | --- |
| R-001 深市 1 天 | 1.165% (-15.27%) |
| GC001 沪市 1 天 | 1.185% (-14.44%) |
| GC002 沪市 2 天 | 1.150% |
| GC007 沪市 7 天 | 1.350% |
| GC028 沪市 28 天 | 1.345% |
| R-002 深市 2 天 | 1.095% |

- 新类别 `money` 资金利率（归入 `funding` 资金与利率域）。
- 归档 T0 实时档（盘中年化利率随成交变动）。
- 纳入时间序列：`money.gc001`（隔夜资金价格）与 PCR、利差、BDI 并列。

### 未解决 — 财经日历

找到了入口 `https://emdatah5.eastmoney.com/dc/cjrl/index`（H5 财经日历），
但页面是 10KB 外壳，主 bundle `index.min.js` 只有 3.7KB 且不含数据端点，真正的 chunk 动态加载。
继续逆向的收益比太低，暂停。IPO 日历、股票回购、ETF 资金流的报表名同样全部不存在
（`RPT_NEWSTOCK_APPLY` / `RPT_IPO_INFO` / `RPT_HOLDERS_REPURCHASE` / `RPT_ETF_FUND_FLOW` 均返回「报表配置不存在」）。

### Tests

- 合计 **110 项**（sources 31 + series 6 + plugin 11 + smoke 62）。
- `smoke` 的「reader resolves Google News links」是实时网络断言，Google News 返回空时会假失败。

### 规模

适配器 48 → **49**，类别 19 → **20**，域仍是 7 个。
## [1.3.0] — 2026-11-08

### Added — 时间序列 60 天回填

新装不再只有一个点。`ensureBackfill()` 用两个公开历史接口把曲线补齐：

| 序列 | 回填来源 | 实测 |
| --- | --- | --- |
| `rates.cn-10y` | 东财中美国债收益率报表，60 行 | **60 点** |
| `rates.us-10y2y` | 同上（美国 10Y − 2Y） | **60 点** |
| `rates.cn-us-10y` | 同上（美国 10Y − 中国 10Y） | **60 点** |
| `shipping.bdi` | 东财 BDI 日 K 线（`push2his`） | **60 点** |
| `options.pcr` | 无公开历史源 | 0，只有向前累积 |

回填是**按时间戳合并**的：`backfill()` 遇到已存在的日期跳过、不覆盖，重复运行也不会产生重复点。

### Added — ml_brief 增加域汇总

`brief.domains` 与 `brief.groups`（按类别）并列：七个域各自的条数、类别分布、前 3 条标题。
实测一次 brief：价格与交易 55 / 资金与利率 22 / 发行人与披露 23 / 宏观与政策 43 / 风险与合规 28 / 实体运行 6 / 快讯与事件 23。

### Changed — 总览改成两栏看板

按成熟终端的排布习惯分栏：

- **左栏「行情与资金」**：价格与交易 / 资金与利率 / 实体运行
- **右栏「事件与叙事」**：发行人与披露 / 宏观与政策 / 风险与合规 / 快讯与事件

数字在左、叙事在右。窄屏（<980px）自动回落单栏。

### Fixed — KPI 折线被慢渲染吞掉

`drawKpis({})` 与 `api('/series')` 的 `.then` 谁后到没有保证，后到的空渲染会把已有折线抹掉。
序列缓存移到 `dashSeries`（模块级），任何一次重绘都会带上已有数据。

### Tests

- `series-smoke` 5 → **6**（回填按时间戳合并且不重复）
- `sources-smoke` 30 → **31**（brief 域汇总）
- 合计 **110 项**（31 + 6 + 11 + 62）全绿
## [1.2.0] — 2026-11-08

### Added — 派生指标的时间序列（跨进程持久化）

新 `lib/series.mjs`：一个小 JSON 文件（`dataDir/series.json`），记录几个真正值得看趋势的派生数字。

| 序列 | 单位 | 来源 |
| --- | --- | --- |
| `options.pcr` | — | 期权认沽/认购成交额比 |
| `rates.cn-us-10y` | bp | 中美 10 年期利差 |
| `rates.us-10y2y` | bp | 美国 10Y-2Y 期限利差 |
| `rates.cn-10y` | % | 中国 10 年期国债收益率 |
| `shipping.bdi` | — | 波罗的海干散货指数 |

设计取舍：
- **有上限**：每个序列最多 240 点，删除最旧点；
- **有节流**：5 分钟内同值不再追加，否则 30 秒刷新一天就能堆出上千行；
- **只从源头取**：录制不读合并后的收集结果（那份结果被类别均衡裁剪过，序列依赖的条目可能不在其中），
  而是直接 `fetchOne` 那几个源（命中缓存时几乎零成本）；
- **容错**：文件损坏就当作空库重新开始，不影响面板。

`GET /api/series` 返回五条序列；总览页的 KPI 在拿到 ≥2 个点后自动画出迷你折线。

### Added — 公司页「相关新闻」

公司档案新增一条新闻腿：从新闻面（19 个源）的缓存里按公司名匹配标题与摘要，最多 12 条。
没有额外网络请求——资讯流未加载时这条腿只报「缓存为空」，不会拖慢档案。列表页新增「相关新闻」卡片。

### Added — 模型工具按域取数

`ml_macro` 新增 `domain` 参数（`pricing / funding / issuer / macro / risk / real / wire`），
可以和 `tiers`、`category`、`region` 组合使用。

### Tests

- 新增 `test/series-smoke.mjs`：5 项（追加读取、同值节流、240 点上限、跨实例持久化、损坏文件容错）。
- 合计 **108 项**（30 + 11 + 62 + 5）全绿。
## [1.1.0] — 2026-11-08

### Added — 公司档案接入公司行动（五类，按股票代码过滤）

公司页在「财务指标 / 公告 / 研报 / 同行业」之后新增**公司行动**卡片：
分红送配、大宗交易、股东增减持、业绩预告、限售解禁，全部按该公司代码过滤。

实测科士达（002518）：40 条，5 类来源按轮转交错排列，3.1 秒出结果；
公告腿（巨潮 60 / 深交所 50）与研报腿照旧并行，互不阻塞。

### Fixed — 缓存键缺 company code（严重）

公司查询与全市场查询**共用同一个缓存键**：先刷过「全部」的公告列表后，
公司页拿到的其实是全市场数据（截图里科士达页面出现宇环数控、ST龙大、思源电气）。
`cacheKey` 现在包含 `code` 与 `orgId`，两种查询形状彻底隔离。
加了回归测试：同一适配器在 `{}` 与 `{code}` 两种参数下必须各拉一次、各用各的缓存。

### Changed — 公司行动的呈现

- 五类行动按来源**轮转交错**（纯按日期排序会让分红占满整个列表，把其余四类挤没）。
- 条目保留 `actionSource` 标签，前端显示「分红送配 / 大宗交易 / …」徽标。

### Tests

- `sources-smoke` 29 → **30**（缓存键隔离回归测试）。
- 合计 **103 项**（30 + 11 + 62）全绿。

### 未完成

- 国际资金利率（SHIBOR/DR007）：中国货币网两个端点都只返回曲线容器配置，不返回数值，放弃。
- 财经日历 / IPO 日历 / 回购 / ETF 资金流：东财这些报表名全部不存在（`报表配置不存在`），需要另找源。
- 期权 PCR 时间序列：需要跨进程持久化，本轮未做，目前仍只有当期一个点。
## [1.0.0] — 2026-11-08

### Added — 七个域，重新组织整个信息面

原来 14 个类别是平铺的，混着不同抽象层级（披露/宏观是事件源，资金流/波动率是数据维度，期货/预测是资产类型）。
1.0 引入**域**这一层，把类别归进回答金融问题的七个分组：

| 域 | 类别 | 回答什么问题 |
| --- | --- | --- |
| 价格与交易 `pricing` | 期货 / 外汇 / 利率 / 波动率 / 期权 / 预测 | 东西在什么价成交 |
| 资金与利率 `funding` | 资金流 / 债券 | 钱往哪里走 |
| 发行人与披露 `issuer` | 披露 / 公司行动 / 研报 | 公司说了什么 |
| 宏观与政策 `macro` | 宏观 / 政策 / 行业 | 大背景是什么 |
| 风险与合规 `risk` | 制裁 / 地缘 / 气候 | 什么可能出事 |
| 实体运行 `real` | 航运 | 实体世界在动什么 |
| 快讯与事件 `wire` | 快讯 | 刚刚发生了什么 |

### Added — 新增 5 个类别、9 个源（39 → 48）

- **利率** `treasury-curve`：中国 1/2/5/10 年、美国 2/5/10/30 年国债收益率，
  外加 10Y-2Y 期限利差（中/美）与中美 10 年利差。列序与东财页面图例一致，原始值放在 `payload.raw` 可核对。
- **外汇** `fx-major`：美元指数、离岸人民币、欧元/日元/英镑/澳元/瑞郎，七个品种。
- **公司行动** `dividend` 分红送配 / `lift` 限售解禁 / `blocktrade` 大宗交易 / `holder-change` 股东增减持 / `forecast` 业绩预告。
  解禁按「今天之后最近的解锁」排序（取消无日期过滤会把 2035 年的排到最前）。
- **债券** `cb-issue`：可转债发行，含债项评级、规模、转股价。
- **期权** `option-board`：ETF 期权按成交额排序，并算出**认沽/认购成交额比 PCR**。

### Added — 总览仪表盘（新页签）

面板第一个业务页签「总览」：顶部 7 个 KPI（中国 10Y、美国 10Y、中美利差、美元指数、离岸人民币、期权 PCR、BDI），
下面七张域卡片，每张 5 条最新事件并标注来源。金融化的第一步是让关键数字在第一屏。

### Changed — 界面按域捋顺

- 官方页新增**域 chip**（7 个，带源数），选域后类别 chip 自动收窄到该域下的类别。
- 未筛选时列表**按域分组**显示（域标题 + 条数），条目 badge 增加域标签。
- `tiers` / `domains` 过滤贯通：`collect({domains})`、`GET /api/collect?domain=pricing`。

### Tests

- `sources-smoke` 26 → **29**：每个源都有域、每个类别都映射到域、域过滤生效、条目带域。
- 合计 **102 项**（29 + 11 + 62）。

### 实测

| 场景 | 实测 |
| --- | --- |
| 冷启动全量（48 源，6 秒预算） | 6.0 s，28–32 源首批就绪 |
| 总览刷新 | 6009 ms，7 个域全部有数据 |
| 缓存命中 | 1–10 ms |
| 中国 10Y / 美国 10Y | 2.03% / 4.86%，中美利差 283.3bp |
| 期权 PCR | 1.081（认沽 22.17 亿 / 认购 20.50 亿，100 合约样本） |
| 美元指数 / 离岸人民币 | 102.30 (+0.70%) / 6.6738 (+0.13%) |
## [0.9.7] — 2026-11-07

### Changed — 低频源移出冷启动

- T3 源（7 个：OFAC、CFTC COT、财政部 MTS、SEC XBRL、海关、外管局、BLS）不再参与冷启动的那次组合抓取。
  `collect()` 先把 T0/T1/T2 跑完，**再**在后台起一批 T3（30 秒预算），响应里返回
  `deferred` / `deferredIds`，面板显示「N 源延后加载」。
- 延后是有条件的：**只有缓存不新鲜时才延后**。后台补上之后，下一轮收集会把它们当普通源直接读缓存，
  「全部」视图不会永远缺这 7 个。
- 显式要就要：`tiers` 里带 T3 或 `includeCold: true` 时立即抓，不延后。
- 后台批次是**主批次完成后**才发起的（先前版本一启动就并行，等于和热源抢带宽——被测试抓到）。

### Added — 延迟历史与趋势

- 每个源保留最近 40 次延迟采样（`{ms, at}`），`stats()` 暴露 `samples` 与 `series`（最近 16 次）。
- 健康度表新增**趋势**列：内联 SVG 折线，一次 9 秒抖动和一直很慢这两种情况在图上完全不同。
- 少于 3 次采样的值标 `≈`（冷启动单次采样不足以称 p50），**慢源**标记（琥珀色）只在采样 ≥3 且 p50 ≥6s 时出现。
  这条修的是「T3 源 12 小时才重采一次，一次冷启动的 9 秒会永远挂在 p50 上」的误导。

### Tests

- `sources-smoke` 23 → **26**：低频源冷启动延后且只拉一次、显式要 T3 时不延后、延迟序列与分位数。
- 合计 **99 项**（26 + 11 + 62）。

### 实测

| 场景 | 实测 |
| --- | --- |
| 冷启动首批 | 32 源（38 秒内自动补齐到 39） |
| 首屏 | 38 源 + 「1 源延后加载」 |
| 35 秒后 | 39 源，`deferred` 归零 |
| 三轮 refresh 后稳态 | p50 **1187ms**，39 源全部有趋势线 |
| 真实慢源（稳态 ≥6s） | 国家统计局 6023ms、同花顺 7×24 8014ms、Kalshi 6013ms、Manifold 7010ms、GDELT 10173ms |

## [0.9.6] — 2026-11-07

### Added — 数据源分级（按实测更新节奏）

先测后用：逐源统计「最新一条有多新、相邻条目间隔多大、抓取耗时」，再据此定档，不凭感觉。

| 档位 | TTL | 源数 | 依据 |
| --- | --- | --- | --- |
| T0 实时 | 30 s | 6 | 期货内外盘、板块、VIX、两个 7×24 快讯：实测最新条 8–14 s 前 |
| T1 快速 | 10 min | 17 | 公告、研报、资金流、天气海况、预测市场：分钟级发布或日更表 |
| T2 常规 | 3 h | 9 | 央行、宏观、BDI、NASA 事件：实测间隔 15–45 h，日更封顶 |
| T3 低频 | 12 h | 7 | 制裁名单、COT、月报、季度报表：周/月级才更新一次 |

- `lib/sources/index.mjs` 新增 `CADENCES` 与按 id 的实测档位表；**档位是 TTL 的唯一来源**，
  适配器与类别的 TTL 只作为未知源的兜底。
- 新增 `tiers` 过滤：`collect({ tiers: ['T0','T1'] })`、`GET /api/collect?tier=T0,T1`、`ml_macro { tiers: "T0,T1" }`。

### Changed — 调度与退避

- **热源优先调度**：按 T0→T3 排序抓取，避免实时源被长尾挤到窗口之外。
  实测冷启动后 6 个实时源全部有数据（此前 4 个会因内部超时变空）。
- **退避按时档分级**：T0 60 s / T1 5 min / T2 10 min / T3 15 min。
  此前一次超时会让实时源冷却 15 分钟，用户看到的就是「坏了」。
- 适配器可自带 `cadence` 字段（用于测试与新源），注册表仍可覆盖。

### Added — 界面

- 官方页新增第三行**节奏 chip**：全部节奏 / 实时 6 / 快速 17 / 常规 9 / 低频 7，可直接按档位筛。
- 设置页新增**数据源分级卡片**：四档各显示源数、有数据数、缓存时长、档位说明与该档全部源名。
- 官方源健康度表新增「档位」与「新鲜度」两列（新鲜度 = 最新一条距现在多久），去掉冗余的地区列。
- 官方页**按档位自动刷新**：最快档决定间隔（T0 在场时 30 s，上限 10 min），
  标签页隐藏时暂停，切回时立即补拉。此前官方页只在打开时拉一次，靠 pending 补刷两次就停。

### Fixed

- 档位元数据晚于首次调度到达，导致刷新间隔按兜底值计算；元数据落地后重排一次。

### Tests

- `sources-smoke` 19 → **23**：档位齐全、档位决定 TTL、`tiers` 过滤、热源优先顺序。
- 合计 **96 项**（23 + 11 + 62）。

## [0.9.5] — 2026-11-07

### Added

- **航运数据面（`lib/sources/shipping.mjs`）**：
  - `bdi` 波罗的海干散货指数（东财 `100.BDI`），干散货运价锚，映射铁矿石/煤炭/粮食海运成本。
  - `marine` 海峡海况（Open-Meteo Marine 免费）：马六甲 / 苏伊士 / 巴拿马 / 好望角 / 上海外海 / 鹿特丹外海未来 24h 浪高。
- **世界监测数据面（`lib/sources/world.mjs`）**：
  - `un-news` 联合国新闻·和平安全 RSS（冲突 / 制裁 / 人道危机，稳定且快）。
  - `gdelt` GDELT 全球事件 DOC API（补充多语种来源；该接口慢且限流，已降到 3 次/分、25 条上限、429 进退避）。
  - `eonet` NASA 自然事件（卫星/机构汇总的野火、强风暴、火山、洪水、地震）。
  - `weather` 六个主产区未来 3 天降水与气温（Open-Meteo 免费）。
- 新类别：`shipping`（航运）、`geo`（地缘）、`weather`（气候）。适配器 33 → **39**，类别 11 → **14**。
- `ml_macro` 类别扩展至 `shipping` / `geo` / `weather`。

### Performance

- 退避模式加入 `http 429`，被限流的源不再每次刷新重试。
- GDELT 返回条数压到 25，降低单次耗时与限流概率。

### Notes

- 卫星这部分接的是**卫星/机构派生的事件源**（NASA EONET），不是卫星影像。影像（Planet / Maxar / Sentinel Hub）是付费或需密钥，未接。
- 更细的港口拥堵 / AIS 船位（MarineTraffic、Kpler）均为企业级授权，未接。

### Fixed

- `test/smoke.mjs` 的关键词过滤断言比实现更严格（实现会匹配 `creator`，断言只查 title+summary），
  实时数据触发后长期隐藏的测试缺陷暴露；已让断言与 `matchesKeywords` 一致。

## [0.9.4] — 2026-11-07

### Added

- **期货数据面（`lib/sources/futures.mjs`）**：
  - `fut-cn` 国内期货：上期所 / 大商所 / 郑商所 / 中金所 / 广期所，按成交额排序，同一品种只保留一条（优先主连）。
  - `fut-global` 外盘期货：NYMEX / CBOT / ICE / BMD / TOCOM，同样按品种去重并过滤无报价月份。
- **预测市场数据面（`lib/sources/prediction.mjs`）**：
  - `polymarket`（Gamma events）、`kalshi`、`manifold`、`metaculus`（需 `METACULUS_TOKEN`）。
  - 四个源在本机网络均被墙（TCP 超时 / DNS 污染），适配器如实写入 `meta.error`，健康度页可见。
- 新类别：`futures`（期货，TTL 15s）、`prediction`（预测，TTL 10min）。适配器 27 → **33**，类别 9 → **11**。
- `ml_macro` 类别扩展至 `futures` / `prediction`。

### Performance

- **按主机并发上限 4**（`net-fast.mjs`）：冷启动时十几个适配器同时打东财/新浪，触发对端限流导致互不相关的源集体超时。
- **适配器并发从"全部一起"降到 10**：每个适配器内部还会扇出 1–6 个请求，33 个同时起跑会打满出口。
- **收集预算改为全局墙钟**：原先是每个适配器各自计时，波浪调度下 33 源 × 6s 预算会累加到 10s；现在整次收集硬上限 6s。
- **失败退避 15 分钟**：超时 / 连接被拒 / DNS 失败的主机不再每次刷新都重试；适配器把网络错误吞进 `meta.error` 的情况现在也能识别。
- 面板在有 `pending` 时自动补刷（最多 2 次，4 秒后），用户不用手动点刷新。

### Fixed

- 期货列表同一品种重复（IM2612 / IM主力合约 / IM下月连续）→ 按品种合并并优先主连。
- 外盘无报价合约占位 → 过滤无价合约。
- 空结果提示改为直接显示各源的真实失败原因，不再笼统说「可能被风控」。

## [0.9.3] — 2026-11-07

### Added

- **资金与结构数据面（`lib/sources/market-flow.mjs`）**，适配器 23 → **27**，类别 8 → **9**：
  - `hsgt` 沪深港通十大成交（沪股通 / 深股通 / 港股通沪 / 港股通深，净买入与成交额）
  - `margin` 融资融券余额榜（自动回溯最近交易日；融资余额、融资净买、买入/偿还、占流通市值）
  - `lhb` 龙虎榜（上榜原因、买卖总额与净额）
  - `sector` 行业 / 概念板块轮动（涨跌幅、主力净流入、涨跌家数、净占比；`params.type=concept` 切概念）
- 新类别 `industry`（行业，TTL 5 分钟）。
- **公司档案增加「同行业可比公司」**：由个股行业标签映射到东财行业板块，再按市值取同行，点击即可切换查询。
- `ml_macro` 的描述与类别扩展到 `industry`，覆盖资金与结构数据。

### Performance

- **修复一个让热查询也变慢的缺陷**：上一次收集超时的源仍在飞行中，下一次收集会继续排队等它，
  导致「热查询」同样 5 秒。现在 `fetchMany` 会检测 in-flight 年龄，超过 2 秒直接返回 `pending`，
  数据落地后进缓存。实测热查询 **5012ms → 0ms**。
- 启动预热改为预热**全部 27 个源**（原来只有 7 个），面板首次打开通常已命中缓存。
- 行业板块表（约 496 个板块、接口每页上限 100）改为 6 页**并行**拉取，公司首次查询 11.8s → **2.6s**。

### Fixed

- 同行业列表混入 B 股（200xxx / 900xxx），已过滤。
- 东财返回的公司名带空格（「五 粮 液」），展示前归一化。
- 面板简报条区分「加载中」与「异常」，不再把 pending 当失败。

## [0.9.2] — 2026-11-07

### Added

- **公司档案（`lib/company.mjs` + 面板「公司」页 + 模型工具 `ml_company`）**：输入公司名 / 拼音 / 代码，
  聚合一个发行人的全部可得信息。模型工具总数 7 → **8**。
  - 实体解析：东财 suggest，覆盖 A 股 / 港股 / 美股，自动排除指数、板块、债券、权证、期权。
  - 行情：腾讯 qt（价格、涨跌、PE、PB、总市值、换手、振幅、日内区间）。
  - 财务指标：同花顺指标表，24 项指标 × 25 个报告期（净利润、扣非、营收、EPS、ROE、毛利率…），面板展示最新两期。
  - 官方公告：巨潮按 `code,orgId` 精确筛选（orgId 来自巨潮全量映射表，6263 只，缓存 12h）、上交所、深交所。
  - 美股公告：SEC `data.sec.gov/submissions`，按 ticker→CIK 映射取最近 filing。
  - 卖方研报：东财研报按代码过滤，带机构 / 评级 / 行业 / 当年 EPS 与 PE 预测。
  - 跨源去重：同一份公告同时出现在巨潮与交易所时按标题归一化去重。
- 适配器增加按标的过滤：`cninfo` 支持 `symbol` + `orgId`，`szse` 支持 `stock`，`em-report` 支持 `code`
  （`sse` 原本已支持）。
- 新增 API：`/api/company`、`/api/companies`。
- 面板新增「公司」标签页：搜索框 + 候选 chips + 档案头（名称/市场/代码/报价）+ 指标卡 + 双栏（财务指标表 / 公告 + 研报）。

### Notes

- 港股按代码筛选公告暂未接入（HKEX 需要 stockId 映射），美股研报无公开源，两者在 `legs` 中会带说明文字而不是静默为空。
- SEC 要求 User-Agent 带联系人邮箱且不能是裸 URL，故 `SEC_USER_AGENT` 可覆盖默认值。

## [0.9.1] — 2026-11-07

### Added

- 新增 `lib/sources/terminals.mjs`：四家零售终端的**匿名公开页**，只读、不登录、不回放付费权限。
  - `ths-live` 同花顺 7×24 快讯（60 条 / ~650 ms）
  - `sina-live` 新浪财经 7×24（60 条 / ~150 ms，含个股关联标签）
  - `em-report` 东方财富研报摘要（60 条 / ~280 ms，机构 / 评级 / 当年 EPS 预测）
  - `ths-fundflow` 同花顺个股资金流排行（50 条 / ~270 ms，净额 / 流入流出 / 大单净额结构化）
- 新增两个类别：`flash`（快讯，TTL 2 分钟）、`research`（研报，TTL 30 分钟）。适配器总数 19 → **23**。
- `lib/net-fast.mjs` 支持 `charset` 选项，可正确解码 GBK 页面（同花顺资金流页即 GBK）。

### Performance

- 收集改为**一波并发**（所有源同时起跑），冷启从 5.0 s 降到 **3.55 s**，不再出现第二个批次。
- `collect()` 新增**跨类均衡**：先按类别轮转再切片。否则 6 个披露源会把前 400 条压成公告墙，
  宏观/政策/制裁一整类被挤出。实测 400 条分布：快讯 72 / 披露 71 / 宏观 71 / 资金流 71 / 研报 60 / 政策 35 / 制裁 18 / 波动率 2。
- 修掉一个缓存碎片缺陷：`limit` 曾进缓存键，`collect(60)` 与 `brief(120)` 会各自拉一遍全量源（brief 曾 4.4 s）；
  现在固定按 60 取、合并后切片，brief 降到 1 ms。

### Fixed

- 单源卡死曾把整次收集拖到 12 s（deadline + 4 s 兜底）；兜底收紧到 deadline + 1.2 s，并加 5 s 收集预算。
- 适配器的 `meta.error` 之前被 runner 吞掉；现在作为 `note` 上报到健康度表与探针，空结果会显示真实原因
  （缺 key / 403 / WAF）。

## [0.9.0] — 2026-11-07

### Added

- **第三套数据面：官方源适配器层**（`lib/sources/`）。按类别摄入官方披露、宏观、政策、资金流、制裁与波动率，
  与新闻面、行情面相互独立，各自缓存。
- 新增模型工具 `ml_filings`（官方披露检索）、`ml_macro`（宏观与政策发布）、`ml_brief`（分类摘要 + 新增计数）。
- 面板新增「官方」标签页：分类 / 地区筛选、全文检索、简报条（就绪源数 / 条数 / 新增 / 耗时 / 缓存命中）。
- 设置页新增「官方源健康度与延迟」：逐源成功率、p50 / p95 延迟、最近错误。
- 新 API：`/api/sources`、`/api/source-stats`、`/api/source`、`/api/collect`、`/api/brief`。
- `docs/SOURCE-CONTRACT.md`：适配器契约（新增源照此实现即可，无需改 runner）。
- `test/source-probe.mjs`：适配器真实网络探针。
- `test/sources-smoke.mjs`：19 项 runner 契约测试（缓存 / SWR / 单飞 / 超时 / 去重 / 预算 / 健康度）。

### Performance

- 新增 `lib/net-fast.mjs` keep-alive 快路径：独立连接池（64 socket / 协议）、复用 TLS、手写 gzip/br 解码、
  重定向与硬超时，官方接口不再走反爬那套头部构造与重试退避。
- 源 runner 采用 SWR：命中即返回，过期也先回旧值再后台刷新，面板不出现空白等待。
- 单飞（single-flight）：同 key 并发合并，连点刷新不放大流量。
- 收集预算（默认 4.5s）：超时源标记 `pending` 并继续在后台跑，慢源不阻塞整页。
- 启动预热：插件加载 1.5s 后预取热门源（巨潮 / 上交所 / 深交所 / SEC / Fed / CFTC / Cboe）。
- 按源节流：适配器声明 `rateLimit.perMinute`，runner 排队执行。

### Changed

- `package.json` 版本 0.8.0 → 0.9.0；`files` 增加 `test`、`docs`。
- 系统提示段更新，加入三个新工具与「官方事实面优先」的使用口径。

### Unchanged

- 既有四个工具 `ml_feed` / `ml_search` / `ml_read` / `ml_quotes` 的参数与返回结构不变；路由前缀不变。

## [0.8.0] — 2026-11-07

### Renamed

- 插件从旧名 `dsh-market-lens` 更名为 `dsh-market-info`（市场资讯）：包名、仓库名、
  `export const name`、系统提示段、日志前缀、Client 模块 id、面板 key 与侧边栏标题全部同步。
- 仓库迁移到 <https://github.com/YansongG-HKU/dsh-market-info>。

### Changed

- 面板路由前缀 `/market-lens` → `/market-info`（UI 与 API 一同变化）。
- API gate 头 `x-market-lens` → `x-market-info`。
- 默认数据目录 `~/.dsh-market-lens` / `%LOCALAPPDATA%\dsh-market-lens` → `~/.dsh-market-info` / `%LOCALAPPDATA%\dsh-market-info`。
- 数据源导出格式标识 `market-lens-feeds` → `market-info-feeds`；导出文件名同步。
- README 安装说明去掉本机绝对路径，改为通用示例。

### Added

- `.gitignore`、`LICENSE`（MIT）、本 CHANGELOG 条目与仓库元数据（repository / homepage / bugs）。

### Unchanged

- 模型侧工具名 `ml_feed` / `ml_search` / `ml_read` / `ml_quotes` 及其参数、返回结构完全不变。

## [0.7.3] — 2026-11-06

### Changed

- Declared `engines.dsh: ">=0.2.2-rc.1"`.

### Verified

- Client half only depends on the `slots` service, which 0.2.2 serves from `dsh-client-ui-renderer` with a byte-identical slot contract; host tools / system prompt / web server routes unchanged.
