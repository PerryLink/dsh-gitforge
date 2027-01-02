<div align="center">

# dsh-forge-git

**Connecteur unifié GitLab et Gitee pour DSH : support d'AC d'entreprise personnalisée, troncature bornée des diffs, authentification `dsh-keyseam` et protection lecture seule à 3 couches**

> Conçu pour Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-gitlab-bot`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · **Français** · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## Points forts

- **Passerelle lecture seule unifiée GitLab & Gitee** : Couvre la recherche de dépôts, la liste des MR/PR, l'inspection des diffs, les tickets, les pipelines CI et la lecture de fichiers distants.
- **Auto-hébergement d'entreprise et AC personnalisée** : Utilise `fetch` natif avec liste blanche `allowedHosts` et AC PEM personnalisée, tout en bloquant par défaut les cibles SSRF non autorisées.
- **Lecture seule à 3 couches par défaut** : Démarre avec `readOnly: true` en exposant uniquement 6 outils de lecture ; en mode écriture, `gitforge_post_review` et `gitforge_update_issue` exigent `ctx.approval` Fail-Closed.
- **Diffs bornés et authentification sans texte clair** : `gitforge_get_mr_diff` plafonne la sortie à `maxDiffBytes` (`8192` octets) pour `dsh-auto-review`, et les jetons sont injectés côté hôte via `dsh-keyseam` (`perrylinkSecret`).

## Démarrage rapide

Installez le plugin dans votre profil DSH :

```bash
dsh plugin --profile <name> add dsh-forge-git
```

Démarrez immédiatement en lecture seule avec `gitforge_search_repos`, `gitforge_list_mrs` et `gitforge_get_mr_diff`.

## Outils intégrés

| Outil | Par défaut (`readOnly: true`) | Rôle |
| --- | --- | --- |
| `gitforge_search_repos` | Exposé (lecture seule) | Rechercher des dépôts sur les instances GitLab et Gitee configurées. |
| `gitforge_list_mrs` | Exposé (lecture seule) | Lister les Merge Requests / Pull Requests d'un dépôt. |
| `gitforge_get_mr_diff` | Exposé (lecture seule) | Récupérer des diffs bornés (`<= maxDiffBytes`) compatibles avec `dsh-auto-review`. |
| `gitforge_list_issues` | Exposé (lecture seule) | Lister les tickets d'un dépôt. |
| `gitforge_get_pipeline` | Exposé (lecture seule) | Inspecter l'état des pipelines CI/CD et les métadonnées des jobs. |
| `gitforge_get_file` | Exposé (lecture seule) | Lire un fichier distant à une référence précise. |
| `gitforge_post_review` | Masqué (mode écriture + approbation) | Publier un commentaire de revue après `ctx.approval` Fail-Closed. |
| `gitforge_update_issue` | Masqué (mode écriture + approbation) | Mettre à jour l'état, les étiquettes ou les commentaires d'un ticket après `ctx.approval`. |

## Configuration

| Clé | Type | Défaut | Description |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | Active ou désactive le connecteur unifié GitLab et Gitee. |
| `readOnly` | `boolean` | `true` | Lecture seule à 3 couches ; expose uniquement les 6 outils de lecture lorsque `true`. |
| `maxDiffBytes` | `number` | `8192` | Budget maximal en octets pour les diffs MR/PR renvoyés au modèle. |
| `perPage` | `number` | `20` | Taille de page par défaut pour les listes de dépôts, MR/PR et tickets. |
| `allowedHosts` | `string[]` | `[]` | Liste blanche optionnelle d'hôtes GitLab/Gitee (y compris instances auto-hébergées) ; les cibles privées/SSRF restent bloquées sans autorisation explicite. |

Voir [docs/configuration.md](docs/configuration.md) pour tous les détails.

## Écosystème et périmètre de sécurité

- **Isolation des identifiants et garde SSRF** : Les jetons sont résolus côté hôte via `dsh-keyseam` (`perrylinkSecret`) sans jamais apparaître dans les prompts ou journaux, avec protection SSRF sur les requêtes sortantes.
- **Écritures Fail-Closed** : Toute approbation indisponible ou refusée interrompt immédiatement la publication de revue ou la mise à jour de ticket ; interopère avec `dsh-issues` et `dsh-auto-review`.

## Développement et licence

```bash
pnpm run check
```

Exécute le contrôle de types, la compilation, les tests unitaires, les portes `G1–G8` et la synchronisation des README en 11 langues. Voir [docs/MARKET-en.md](docs/MARKET-en.md) et [LICENSE](LICENSE).
