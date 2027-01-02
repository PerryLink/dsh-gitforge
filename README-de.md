<div align="center">

# dsh-forge-git

**Einheitlicher GitLab- und Gitee-Connector für DSH: benutzerdefinierte Unternehmens-CA, begrenzte Diff-Kürzung, `dsh-keyseam`-Authentifizierung und 3-stufiger Schreibschutz**

> Entwickelt für Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-gitlab-bot`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · **Deutsch** · [Русский](README-ru.md)

</div>

## Highlights

- **Einheitliche Nur-Lese-Brücke für GitLab & Gitee**: Deckt Repository-Suche, MR/PR-Listen, Diff-Abruf, Issues, CI-Pipelines und Remote-Dateilesezugriff mit einem konsistenten Werkzeugsatz ab.
- **Self-Hosted Enterprise & eigene CA**: Nutzt natives `fetch` mit `allowedHosts`-Positivliste und benutzerdefinierter CA-PEM und blockiert nicht freigegebene SSRF-Ziele standardmäßig.
- **3-stufiger Nur-Lese-Standard**: Startet mit `readOnly: true` und gibt nur 6 Nur-Lese-Werkzeuge frei; im Schreibmodus erfordern `gitforge_post_review` und `gitforge_update_issue` Fail-Closed `ctx.approval`.
- **Begrenzte Diffs & klartextfreie Authentifizierung**: `gitforge_get_mr_diff` begrenzt Ausgaben auf `maxDiffBytes` (`8192` Bytes) für `dsh-auto-review`; Tokens werden hostseitig über `dsh-keyseam` (`perrylinkSecret`) injiziert.

## Schnellstart

Installiere das Plugin in deinem DSH-Profil:

```bash
dsh plugin --profile <name> add dsh-forge-git
```

Starte direkt im Nur-Lese-Modus mit `gitforge_search_repos`, `gitforge_list_mrs` und `gitforge_get_mr_diff`.

## Integrierte Werkzeuge

| Werkzeug | Standard (`readOnly: true`) | Zweck |
| --- | --- | --- |
| `gitforge_search_repos` | Freigegeben (Nur-Lese) | Repositories in konfigurierten GitLab- und Gitee-Instanzen durchsuchen. |
| `gitforge_list_mrs` | Freigegeben (Nur-Lese) | Merge Requests / Pull Requests eines Repositorys auflisten. |
| `gitforge_get_mr_diff` | Freigegeben (Nur-Lese) | Begrenzte MR/PR-Diffs (`<= maxDiffBytes`) kompatibel zu `dsh-auto-review` abrufen. |
| `gitforge_list_issues` | Freigegeben (Nur-Lese) | Issues eines Repositorys auflisten. |
| `gitforge_get_pipeline` | Freigegeben (Nur-Lese) | CI/CD-Pipeline-Status und Job-Metadaten prüfen. |
| `gitforge_get_file` | Freigegeben (Nur-Lese) | Eine Datei an einer bestimmten Ref aus dem Remote-Repository lesen. |
| `gitforge_post_review` | Ausgeblendet (Schreibmodus + Freigabe) | Review-Kommentar nach Fail-Closed `ctx.approval` veröffentlichen. |
| `gitforge_update_issue` | Ausgeblendet (Schreibmodus + Freigabe) | Issue-Status, Labels oder Kommentare nach Fail-Closed `ctx.approval` aktualisieren. |

## Konfiguration

| Schlüssel | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | Aktiviert oder deaktiviert den einheitlichen GitLab/Gitee-Connector. |
| `readOnly` | `boolean` | `true` | 3-stufiger Nur-Lese-Standard; gibt bei `true` nur die 6 Nur-Lese-Werkzeuge frei. |
| `maxDiffBytes` | `number` | `8192` | Maximales Byte-Budget für an das Modell zurückgegebene MR/PR-Diffs. |
| `perPage` | `number` | `20` | Standard-Seitengröße für Repository-, MR/PR- und Issue-Listen. |
| `allowedHosts` | `string[]` | `[]` | Optionale Positivliste erlaubter GitLab/Gitee-Hosts (inkl. Enterprise-Instanzen); private/SSRF-Ziele bleiben ohne explizite Freigabe gesperrt. |

Vollständige Details findest du in [docs/configuration.md](docs/configuration.md).

## Ökosystem & Sicherheitsgrenze

- **Zugangsdaten-Isolation & SSRF-Schutz**: Tokens werden hostseitig über `dsh-keyseam` (`perrylinkSecret`) aufgelöst und erscheinen nie in Prompts oder Logs; ausgehende Anfragen unterliegen SSRF-Schutz.
- **Fail-Closed-Schreibvorgänge**: Bei fehlender oder abgelehnter Freigabe werden Review-Posts und Issue-Updates sofort abgebrochen; kompatibel mit `dsh-issues` und `dsh-auto-review`.

## Entwicklung & Lizenz

```bash
pnpm run check
```

Führt Typecheck, Build, Unit-Tests, `G1–G8`-Gates und die 11-sprachige README-Synchronitätsprüfung aus. Siehe [docs/MARKET-en.md](docs/MARKET-en.md) und [LICENSE](LICENSE).
