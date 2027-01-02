<div align="center">

# dsh-forge-git

**面向 DSH 的 GitLab / Gitee 統一程式碼託管橋：企業自建 CA 憑證支援、受控 Diff 截斷、`dsh-keyseam` 認證與三層唯讀寫入保護**

> 適配 Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-gitlab-bot`

[简体中文](README.md) · [English](README-en.md) · **繁體中文** · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## 核心特性

- **GitLab 與 Gitee 統一唯讀橋接**：一套工具涵蓋儲存庫搜尋、MR/PR 清單、變更 Diff、議題查詢、CI 管線狀態與遠端檔案讀取。
- **企業自建執行個體與自訂 CA 支援**：原生 `fetch` 搭配 `allowedHosts` 白名單與自訂 CA PEM，安全接入私有 GitLab 並預設攔截未放行的 SSRF 內網位址。
- **三層預設唯讀保護**：預設 `readOnly: true` 僅暴露 6 個唯讀工具；開啟寫入模式後，`gitforge_post_review` 與 `gitforge_update_issue` 仍須經 Fail-Closed `ctx.approval` 審批。
- **受控 Diff 截斷與零明文認證**：`gitforge_get_mr_diff` 依 `maxDiffBytes`（`8192` 位元組）有界截斷並相容 `dsh-auto-review`，權杖由 `dsh-keyseam`（`perrylinkSecret`）宿主端注入。

## 快速開始

將外掛安裝到你的 DSH Profile：

```bash
dsh plugin --profile <name> add dsh-forge-git
```

安裝後即可在預設唯讀模式下使用 `gitforge_search_repos`、`gitforge_list_mrs` 與 `gitforge_get_mr_diff`。

## 內建工具

| 工具 | 預設可見性（`readOnly: true`） | 用途 |
| --- | --- | --- |
| `gitforge_search_repos` | 預設暴露（唯讀） | 在已設定的 GitLab 與 Gitee 執行個體中搜尋程式碼儲存庫。 |
| `gitforge_list_mrs` | 預設暴露（唯讀） | 列出指定儲存庫的 Merge Request / Pull Request。 |
| `gitforge_get_mr_diff` | 預設暴露（唯讀） | 取得受 `maxDiffBytes` 限制的 MR/PR Diff，相容 `dsh-auto-review`。 |
| `gitforge_list_issues` | 預設暴露（唯讀） | 列出指定儲存庫的議題清單。 |
| `gitforge_get_pipeline` | 預設暴露（唯讀） | 檢視 CI/CD 管線狀態與作業中繼資料。 |
| `gitforge_get_file` | 預設暴露（唯讀） | 依分支或提交參照唯讀讀取遠端儲存庫檔案。 |
| `gitforge_post_review` | 預設隱藏（寫入模式 + 審批） | 經 Fail-Closed `ctx.approval` 核准後發佈程式碼審查評論。 |
| `gitforge_update_issue` | 預設隱藏（寫入模式 + 審批） | 經 Fail-Closed `ctx.approval` 核准後更新議題狀態、標籤或評論。 |

## 配置說明

| 鍵 | 類型 | 預設值 | 說明 |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | 啟用或停用 `dsh-forge-git` 統一程式碼託管橋。 |
| `readOnly` | `boolean` | `true` | 三層唯讀開關；為 `true` 時僅暴露 6 個唯讀工具並隱藏寫入工具。 |
| `maxDiffBytes` | `number` | `8192` | 回傳給模型的 MR/PR Diff 最大位元組預算。 |
| `perPage` | `number` | `20` | 儲存庫、MR/PR 與議題分頁清單的預設每頁筆數。 |
| `allowedHosts` | `string[]` | `[]` | 可選的 GitLab/Gitee 主機白名單（含自建企業執行個體）；未放行的內網/SSRF 位址維持阻斷。 |

完整設定說明請見 [docs/configuration.md](docs/configuration.md)。

## 生態整合與安全邊界

- **憑證隔離與 SSRF 守衛**：存取權杖由 `dsh-keyseam`（`perrylinkSecret`）於宿主端解析注入，絕不進入提示詞或日誌，對外請求受 SSRF 規則保護。
- **Fail-Closed 寫入審批**：任何審批不可用或遭拒將立即中止遠端評論或議題更新；可與 `dsh-issues`、`dsh-auto-review` 協作。

## 開發與授權

```bash
pnpm run check
```

執行型別檢查、建置、單元測試、`G1–G8` 安全門禁及 11 語 README 同步檢核。市場介紹見 [docs/MARKET-zh.md](docs/MARKET-zh.md)，授權條款見 [LICENSE](LICENSE)。
