<div align="center">

# dsh-forge-git

**DSH 向け GitLab / Gitee 統合コードホスティングコネクタ：企業独自 CA 証明書対応、有界 Diff 切り詰め、`dsh-keyseam` 認証、3 層読み取り専用保護**

> Digital Staff Hub (DSH) `0.3.x / 0.4.x` 対応 · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-gitlab-bot`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · **日本語** · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## 主な特長

- **GitLab & Gitee 統合読み取り専用ブリッジ**：リポジトリ検索、MR/PR 一覧、Diff 取得、Issue 参照、CI パイプライン確認、リモートファイル読み取りを一つのツール群で提供。
- **セルフホスト企業環境と独自 CA 対応**：ネイティブ `fetch` に `allowedHosts` 許可リストと独自 CA PEM を組み合わせ、未許可の SSRF 内部宛先を既定で遮断。
- **3 層デフォルト読み取り専用**：既定の `readOnly: true` では読み取り専用 6 ツールのみ公開。書き込みモードでも `gitforge_post_review` と `gitforge_update_issue` に Fail-Closed `ctx.approval` が必須。
- **有界 Diff と平文ゼロ認証**：`gitforge_get_mr_diff` は `maxDiffBytes`（`8192` バイト）上限で `dsh-auto-review` に適合し、トークンは `dsh-keyseam`（`perrylinkSecret`）がホスト側で注入。

## クイックスタート

DSH プロファイルにプラグインを追加します。

```bash
dsh plugin --profile <name> add dsh-forge-git
```

インストール後すぐに、読み取り専用モードで `gitforge_search_repos`、`gitforge_list_mrs`、`gitforge_get_mr_diff` を利用できます。

## 組み込みツール

| ツール | 既定（`readOnly: true`） | 用途 |
| --- | --- | --- |
| `gitforge_search_repos` | 公開（読み取り専用） | 設定済み GitLab / Gitee インスタンス全体でリポジトリを検索。 |
| `gitforge_list_mrs` | 公開（読み取り専用） | リポジトリの Merge Request / Pull Request を一覧表示。 |
| `gitforge_get_mr_diff` | 公開（読み取り専用） | `maxDiffBytes` 以内の MR/PR Diff を取得（`dsh-auto-review` 互換）。 |
| `gitforge_list_issues` | 公開（読み取り専用） | リポジトリの Issue 一覧を取得。 |
| `gitforge_get_pipeline` | 公開（読み取り専用） | CI/CD パイプライン状態とジョブメタデータを確認。 |
| `gitforge_get_file` | 公開（読み取り専用） | 指定リファレンスのリモートファイルを読み取り専用で取得。 |
| `gitforge_post_review` | 非表示（書き込みモード + 承認） | Fail-Closed `ctx.approval` 後にコードレビューコメントを投稿。 |
| `gitforge_update_issue` | 非表示（書き込みモード + 承認） | Fail-Closed `ctx.approval` 後に Issue の状態・ラベル・コメントを更新。 |

## 設定

| キー | 型 | 既定値 | 説明 |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | `dsh-forge-git` コネクタの有効／無効を切り替えます。 |
| `readOnly` | `boolean` | `true` | 3 層読み取り専用スイッチ。`true` の場合は読み取り専用 6 ツールのみ公開。 |
| `maxDiffBytes` | `number` | `8192` | モデルに返す MR/PR Diff の最大バイト上限。 |
| `perPage` | `number` | `20` | リポジトリ・MR/PR・Issue 一覧取得の既定ページ件数。 |
| `allowedHosts` | `string[]` | `[]` | 許可する GitLab/Gitee ホスト名リスト（企業独自インスタンス含む）。明示許可のない内部／SSRF 先は遮断。 |

詳細は [docs/configuration.md](docs/configuration.md) を参照してください。

## エコシステムとセキュリティ境界

- **認証情報分離と SSRF ガード**：トークンは `dsh-keyseam`（`perrylinkSecret`）でホスト側解決され、プロンプトやログに一切出力されず、外向き通信に SSRF 防御を適用します。
- **Fail-Closed 書き込み**：承認が拒否または利用不可の場合は即座に中止し、`dsh-issues` や `dsh-auto-review` と安全に連携します。

## 開発とライセンス

```bash
pnpm run check
```

型チェック、ビルド、単体テスト、`G1–G8` ゲート、11 言語 README 同期チェックを実行します。詳細は [docs/MARKET-en.md](docs/MARKET-en.md) および [LICENSE](LICENSE) を参照してください。
