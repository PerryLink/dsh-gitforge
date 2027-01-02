<div align="center">

# dsh-forge-git

**Единый коннектор GitLab и Gitee для DSH: поддержка корпоративных CA-сертификатов, ограниченная обрезка diff, аутентификация `dsh-keyseam` и 3-уровневая защита только для чтения**

> Создано для Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-gitlab-bot`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · **Русский**

</div>

## Основные возможности

- **Единый read-only мост для GitLab и Gitee**: Поиск репозиториев, списки MR/PR, просмотр diff, задачи, статусы CI-конвейеров и чтение удалённых файлов в одном наборе инструментов.
- **Поддержка корпоративных серверов и собственных CA**: Нативный `fetch` со списком разрешённых хостов `allowedHosts` и пользовательским CA PEM при блокировке неразрешённых SSRF-целей по умолчанию.
- **3-уровневый режим «только чтение» по умолчанию**: При `readOnly: true` открыты только 6 инструментов чтения; в режиме записи `gitforge_post_review` и `gitforge_update_issue` требуют Fail-Closed `ctx.approval`.
- **Ограниченные diff и аутентификация без открытого текста**: `gitforge_get_mr_diff` ограничивает вывод лимитом `maxDiffBytes` (`8192` байт) для `dsh-auto-review`, а токены подставляются на хосте через `dsh-keyseam` (`perrylinkSecret`).

## Быстрый старт

Установите плагин в ваш профиль DSH:

```bash
dsh plugin --profile <name> add dsh-forge-git
```

Сразу начинайте работу в режиме только для чтения с `gitforge_search_repos`, `gitforge_list_mrs` и `gitforge_get_mr_diff`.

## Встроенные инструменты

| Инструмент | По умолчанию (`readOnly: true`) | Назначение |
| --- | --- | --- |
| `gitforge_search_repos` | Доступен (только чтение) | Поиск репозиториев в настроенных инстансах GitLab и Gitee. |
| `gitforge_list_mrs` | Доступен (только чтение) | Список Merge Request / Pull Request репозитория. |
| `gitforge_get_mr_diff` | Доступен (только чтение) | Получение ограниченного diff (`<= maxDiffBytes`), совместимого с `dsh-auto-review`. |
| `gitforge_list_issues` | Доступен (только чтение) | Список задач репозитория. |
| `gitforge_get_pipeline` | Доступен (только чтение) | Просмотр статуса конвейера CI/CD и метаданных заданий. |
| `gitforge_get_file` | Доступен (только чтение) | Чтение удалённого файла по указанной ссылке ref. |
| `gitforge_post_review` | Скрыт (режим записи + одобрение) | Публикация комментария ревью после Fail-Closed `ctx.approval`. |
| `gitforge_update_issue` | Скрыт (режим записи + одобрение) | Обновление статуса, меток или комментариев задачи после Fail-Closed `ctx.approval`. |

## Конфигурация

| Ключ | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | Включает или отключает единый коннектор GitLab и Gitee. |
| `readOnly` | `boolean` | `true` | 3-уровневый режим только для чтения; при `true` доступны только 6 инструментов чтения. |
| `maxDiffBytes` | `number` | `8192` | Максимальный размер diff MR/PR в байтах, возвращаемого модели. |
| `perPage` | `number` | `20` | Размер страницы по умолчанию для списков репозиториев, MR/PR и задач. |
| `allowedHosts` | `string[]` | `[]` | Необязательный белый список хостов GitLab/Gitee (включая корпоративные инстансы); приватные/SSRF-адреса блокируются без явного разрешения. |

Подробности см. в [docs/configuration.md](docs/configuration.md).

## Экосистема и границы безопасности

- **Изоляция учётных данных и защита SSRF**: Токены разрешаются на стороне хоста через `dsh-keyseam` (`perrylinkSecret`) и не попадают в промпты или логи; исходящие запросы проверяются на SSRF.
- **Запись Fail-Closed**: При недоступном или отклонённом одобрении публикация ревью или изменение задачи немедленно прерываются; совместимо с `dsh-issues` и `dsh-auto-review`.

## Разработка и лицензия

```bash
pnpm run check
```

Запускает проверку типов, сборку, модульные тесты, шлюзы `G1–G8` и синхронизацию README на 11 языках. См. [docs/MARKET-en.md](docs/MARKET-en.md) и [LICENSE](LICENSE).
