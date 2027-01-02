<div align="center">

# dsh-forge-git

**Conector unificado GitLab e Gitee para DSH: suporte a CA corporativa personalizada, truncamento limitado de diffs, autenticação `dsh-keyseam` e proteção somente leitura em 3 camadas**

> Feito para Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-gitlab-bot`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · **Português** · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## Destaques

- **Ponte unificada somente leitura para GitLab e Gitee**: Cobre busca de repositórios, listagem de MR/PR, inspeção de diffs, issues, pipelines de CI e leitura de arquivos remotos.
- **Suporte corporativo self-hosted e CA personalizada**: Usa `fetch` nativo com lista de permissões `allowedHosts` e CA PEM personalizada, bloqueando alvos SSRF não autorizados por padrão.
- **Padrão somente leitura em 3 camadas**: Inicia com `readOnly: true`, expondo apenas 6 ferramentas de leitura; no modo de escrita, `gitforge_post_review` e `gitforge_update_issue` exigem `ctx.approval` Fail-Closed.
- **Diffs limitados e autenticação sem texto simples**: `gitforge_get_mr_diff` limita a saída a `maxDiffBytes` (`8192` bytes) para `dsh-auto-review`, e tokens são resolvidos no host via `dsh-keyseam` (`perrylinkSecret`).

## Início rápido

Instale o plugin no seu perfil DSH:

```bash
dsh plugin --profile <name> add dsh-forge-git
```

Comece imediatamente em modo somente leitura com `gitforge_search_repos`, `gitforge_list_mrs` e `gitforge_get_mr_diff`.

## Ferramentas integradas

| Ferramenta | Padrão (`readOnly: true`) | Finalidade |
| --- | --- | --- |
| `gitforge_search_repos` | Exposta (somente leitura) | Pesquisar repositórios nas instâncias GitLab e Gitee configuradas. |
| `gitforge_list_mrs` | Exposta (somente leitura) | Listar Merge Requests / Pull Requests de um repositório. |
| `gitforge_get_mr_diff` | Exposta (somente leitura) | Obter diffs limitados (`<= maxDiffBytes`) compatíveis com `dsh-auto-review`. |
| `gitforge_list_issues` | Exposta (somente leitura) | Listar issues de um repositório. |
| `gitforge_get_pipeline` | Exposta (somente leitura) | Inspecionar status de pipelines CI/CD e metadados de jobs. |
| `gitforge_get_file` | Exposta (somente leitura) | Ler um arquivo remoto em uma referência específica. |
| `gitforge_post_review` | Oculta (modo escrita + aprovação) | Publicar comentário de revisão após `ctx.approval` Fail-Closed. |
| `gitforge_update_issue` | Oculta (modo escrita + aprovação) | Atualizar status, rótulos ou comentários de uma issue após `ctx.approval`. |

## Configuração

| Chave | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | Ativa ou desativa o conector unificado GitLab e Gitee. |
| `readOnly` | `boolean` | `true` | Padrão somente leitura em 3 camadas; expõe apenas as 6 ferramentas somente leitura quando `true`. |
| `maxDiffBytes` | `number` | `8192` | Orçamento máximo em bytes para diffs de MR/PR retornados ao modelo. |
| `perPage` | `number` | `20` | Tamanho de página padrão para listagens de repositórios, MR/PR e issues. |
| `allowedHosts` | `string[]` | `[]` | Lista opcional de hosts GitLab/Gitee permitidos (incluindo instâncias corporativas); destinos privados/SSRF seguem bloqueados sem permissão explícita. |

Consulte [docs/configuration.md](docs/configuration.md) para detalhes completos.

## Ecossistema e fronteira de segurança

- **Isolamento de credenciais e proteção SSRF**: Tokens são resolvidos no host via `dsh-keyseam` (`perrylinkSecret`) sem exposição em prompts ou logs, com guarda SSRF na saída.
- **Escritas Fail-Closed**: Qualquer aprovação indisponível ou recusada aborta imediatamente revisões ou edições de issues; integra-se com `dsh-issues` e `dsh-auto-review`.

## Desenvolvimento e licença

```bash
pnpm run check
```

Executa typecheck, build, testes unitários, gates `G1–G8` e verificação sincronizada dos READMEs em 11 idiomas. Veja [docs/MARKET-en.md](docs/MARKET-en.md) e [LICENSE](LICENSE).
