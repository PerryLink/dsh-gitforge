<div align="center">

# dsh-forge-git

**Conector unificado de GitLab y Gitee para DSH: soporte de CA empresarial personalizada, truncado acotado de diffs, autenticación `dsh-keyseam` y protección de solo lectura en 3 capas**

> Diseñado para Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-gitlab-bot`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · **Español** · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## Aspectos destacados

- **Puente unificado de solo lectura para GitLab y Gitee**: Cubre búsqueda de repositorios, listado de MR/PR, lectura de diffs, incidencias, pipelines CI y archivos remotos.
- **Soporte empresarial autohospedado y CA personalizada**: Usa `fetch` nativo con lista blanca `allowedHosts` y CA PEM personalizada, bloqueando por defecto destinos SSRF no autorizados.
- **Solo lectura en 3 capas por defecto**: Inicia con `readOnly: true` exponiendo solo 6 herramientas de solo lectura; en modo escritura, `gitforge_post_review` y `gitforge_update_issue` requieren `ctx.approval` Fail-Closed.
- **Diffs acotados y autenticación sin texto plano**: `gitforge_get_mr_diff` limita la salida a `maxDiffBytes` (`8192` bytes) para `dsh-auto-review`, y los tokens se inyectan en el host vía `dsh-keyseam` (`perrylinkSecret`).

## Inicio rápido

Instala el complemento en tu perfil de DSH:

```bash
dsh plugin --profile <name> add dsh-forge-git
```

Comienza de inmediato en modo de solo lectura con `gitforge_search_repos`, `gitforge_list_mrs` y `gitforge_get_mr_diff`.

## Herramientas integradas

| Herramienta | Por defecto (`readOnly: true`) | Propósito |
| --- | --- | --- |
| `gitforge_search_repos` | Expuesta (solo lectura) | Buscar repositorios en instancias configuradas de GitLab y Gitee. |
| `gitforge_list_mrs` | Expuesta (solo lectura) | Listar Merge Requests / Pull Requests de un repositorio. |
| `gitforge_get_mr_diff` | Expuesta (solo lectura) | Obtener diffs acotados (`<= maxDiffBytes`) compatibles con `dsh-auto-review`. |
| `gitforge_list_issues` | Expuesta (solo lectura) | Listar incidencias de un repositorio. |
| `gitforge_get_pipeline` | Expuesta (solo lectura) | Inspeccionar el estado de pipelines CI/CD y metadatos de trabajos. |
| `gitforge_get_file` | Expuesta (solo lectura) | Leer un archivo remoto en una referencia específica. |
| `gitforge_post_review` | Oculta (modo escritura + aprobación) | Publicar un comentario de revisión tras `ctx.approval` Fail-Closed. |
| `gitforge_update_issue` | Oculta (modo escritura + aprobación) | Actualizar estado, etiquetas o comentarios de una incidencia tras `ctx.approval`. |

## Configuración

| Clave | Tipo | Predeterminado | Descripción |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | Habilita o deshabilita el conector unificado de GitLab y Gitee. |
| `readOnly` | `boolean` | `true` | Protección de solo lectura en 3 capas; expone solo las 6 herramientas de solo lectura cuando es `true`. |
| `maxDiffBytes` | `number` | `8192` | Presupuesto máximo en bytes para diffs de MR/PR devueltos al modelo. |
| `perPage` | `number` | `20` | Tamaño de página predeterminado para listados de repositorios, MR/PR e incidencias. |
| `allowedHosts` | `string[]` | `[]` | Lista blanca opcional de hosts GitLab/Gitee (incluidas instancias empresariales); los objetivos SSRF privados permanecen bloqueados salvo permiso explícito. |

Consulta [docs/configuration.md](docs/configuration.md) para más detalles.

## Ecosistema y límites de seguridad

- **Aislamiento de credenciales y guardia SSRF**: Los tokens se resuelven en el host mediante `dsh-keyseam` (`perrylinkSecret`) sin exponerse en prompts o registros, con protección SSRF en salidas.
- **Escrituras Fail-Closed**: Cualquier aprobación rechazada o no disponible cancela la publicación de comentarios o edición de incidencias; se integra con `dsh-issues` y `dsh-auto-review`.

## Desarrollo y licencia

```bash
pnpm run check
```

Ejecuta typecheck, compilación, pruebas unitarias, compuertas `G1–G8` y verificación sincronizada de README en 11 idiomas. Consulta [docs/MARKET-en.md](docs/MARKET-en.md) y [LICENSE](LICENSE).
