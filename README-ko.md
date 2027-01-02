<div align="center">

# dsh-forge-git

**DSH용 GitLab / Gitee 통합 코드 호스팅 커넥터: 기업용 자체 CA 인증서 지원, 제한된 Diff 절단, `dsh-keyseam` 인증 및 3계층 읽기 전용 쓰기 보호**

> Digital Staff Hub (DSH) `0.3.x / 0.4.x` 지원 · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-gitlab-bot`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · **한국어** · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## 주요 기능

- **GitLab & Gitee 통합 읽기 전용 브리지**: 저장소 검색, MR/PR 목록, Diff 조회, 이슈 목록, CI 파이프라인 상태 및 원격 파일 읽기를 단일 도구 세트로 제공합니다.
- **자체 호스팅 기업 환경 및 사용자 지정 CA 지원**: 네이티브 `fetch`와 `allowedHosts` 허용 목록 및 사용자 지정 CA PEM을 지원하며, 명시되지 않은 SSRF 내부 대상을 기본 차단합니다.
- **3계층 기본 읽기 전용**: 기본값 `readOnly: true`에서 6개 읽기 전용 도구만 노출하며, 쓰기 모드에서도 `gitforge_post_review`와 `gitforge_update_issue`는 Fail-Closed `ctx.approval`이 필수입니다.
- **제한된 Diff 및 평문 없는 인증**: `gitforge_get_mr_diff`는 `maxDiffBytes`(`8192`바이트)로 출력을 제한해 `dsh-auto-review`와 호환되며, 토큰은 `dsh-keyseam`(`perrylinkSecret`)으로 호스트 측에서 주입됩니다.

## 빠른 시작

DSH 프로필에 플러그인을 설치합니다:

```bash
dsh plugin --profile <name> add dsh-forge-git
```

설치 직후 읽기 전용 모드에서 `gitforge_search_repos`, `gitforge_list_mrs`, `gitforge_get_mr_diff`를 바로 사용할 수 있습니다.

## 내장 도구

| 도구 | 기본값(`readOnly: true`) | 용도 |
| --- | --- | --- |
| `gitforge_search_repos` | 노출됨(읽기 전용) | 설정된 GitLab 및 Gitee 인스턴스에서 저장소 검색. |
| `gitforge_list_mrs` | 노출됨(읽기 전용) | 저장소의 Merge Request / Pull Request 목록 조회. |
| `gitforge_get_mr_diff` | 노출됨(읽기 전용) | `maxDiffBytes` 이내의 MR/PR Diff 조회(`dsh-auto-review` 호환). |
| `gitforge_list_issues` | 노출됨(읽기 전용) | 저장소의 이슈 목록 조회. |
| `gitforge_get_pipeline` | 노출됨(읽기 전용) | CI/CD 파이프라인 상태 및 작업 메타데이터 확인. |
| `gitforge_get_file` | 노출됨(읽기 전용) | 원격 저장소의 특정 ref 파일 읽기 전용 조회. |
| `gitforge_post_review` | 숨김(쓰기 모드 + 승인) | Fail-Closed `ctx.approval` 후 코드 리뷰 댓글 작성. |
| `gitforge_update_issue` | 숨김(쓰기 모드 + 승인) | Fail-Closed `ctx.approval` 후 이슈 상태·라벨·댓글 업데이트. |

## 설정

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | `dsh-forge-git` 통합 커넥터 활성화 여부. |
| `readOnly` | `boolean` | `true` | 3계층 읽기 전용 기본값; `true`일 때 6개 읽기 전용 도구만 노출. |
| `maxDiffBytes` | `number` | `8192` | 모델에 반환하는 MR/PR Diff 최대 바이트 예산. |
| `perPage` | `number` | `20` | 저장소, MR/PR, 이슈 목록 조회의 기본 페이지 크기. |
| `allowedHosts` | `string[]` | `[]` | 허용할 GitLab/Gitee 호스트명 목록(자체 호스팅 포함); 미허용 내부/SSRF 대상은 차단 유지. |

자세한 내용은 [docs/configuration.md](docs/configuration.md)를 참고하세요.

## 생태계 및 보안 경계

- **자격증명 격리 및 SSRF 가드**: 토큰은 `dsh-keyseam`(`perrylinkSecret`)을 통해 호스트 측에서 주입되어 프롬프트나 로그에 노출되지 않으며, 외부 요청에 SSRF 보호가 적용됩니다.
- **Fail-Closed 쓰기**: 승인이 불가하거나 거부되면 리뷰 작성이나 이슈 업데이트가 즉시 중단되며, `dsh-issues` 및 `dsh-auto-review`와 연동됩니다.

## 개발 및 라이선스

```bash
pnpm run check
```

타입 검사, 빌드, 단위 테스트, `G1–G8` 게이트 및 11개 언어 README 동기화 검사를 실행합니다. [docs/MARKET-en.md](docs/MARKET-en.md) 및 [LICENSE](LICENSE)를 참고하세요.
