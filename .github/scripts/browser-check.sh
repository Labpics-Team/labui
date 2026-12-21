#!/usr/bin/env bash
set -euo pipefail
exec 2>&1

root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/../.." && pwd -P)"
cd "$root"
if [ "$#" -ne 0 ] && { [ "$#" -ne 2 ] || [ "$1" != --icons-consumer ]; }; then
  echo '::error::Expected no arguments or --icons-consumer <checkout>.' >&2
  exit 2
fi
if [ "$#" -ne 0 ]; then
  node --input-type=module -e 'import { assertActionsRunner } from "./apps/docs/tests/icons-packed.mjs"; assertActionsRunner();'
fi

# Вывод проверяемого кода не должен исполнять команды GitHub Actions.
resume_token="$(od -An -N32 -tx1 /dev/urandom | tr -d ' \n')"
[[ "$resume_token" =~ ^[0-9a-f]{64}$ ]]
trap 'printf "::%s::\n" "$resume_token"' EXIT
printf '::stop-commands::%s\n' "$resume_token"

repo=(git -c "safe.directory=$root")
# Root guidance and docs/ Markdown are not part of either browser input.
repository_prose=(':(top,exclude)AGENTS.md' ':(top,exclude,glob)docs/**/*.md')
browser_inputs_unchanged() {
  local base=$1
  shift
  [[ "$base" =~ ^[a-f0-9]{40}$ && "$base" != "${GITHUB_SHA:-}" &&
     "${GITHUB_SHA:-}" == "$("${repo[@]}" rev-parse HEAD)" ]] &&
    "${repo[@]}" merge-base --is-ancestor "$base" HEAD &&
    "${repo[@]}" diff --quiet --no-renames "$base" HEAD -- . "$@"
}

if [[ "$#" -ne 0 && "${GITHUB_ACTIONS:-}" == true && "${GITHUB_EVENT_NAME:-}" == merge_group ]] &&
   browser_inputs_unchanged "${E2E_BASE:-}" "${repository_prose[@]}"; then
  echo 'Installed Icons browser not run: only repository prose changed.'
  exit 0
fi

if [[ "${E2E_SMOKE:-}" == 1 && "${GITHUB_ACTIONS:-}" == true ]]; then
  [[ "${E2E_BASE:-}" =~ ^[a-f0-9]{40}$ ]] || { echo 'Missing browser test base commit.'; exit 1; }
  # A merge group can include earlier PRs between this checkout and its base.
  if ! "${repo[@]}" cat-file -e "$E2E_BASE^{tree}" 2>/dev/null; then
    "${repo[@]}" fetch --no-tags --no-recurse-submodules --depth=1 origin "$E2E_BASE"
  fi
  # Xcode's UI test target is independent of Web; keep changes outside it visible.
  if [[ "$#" -eq 0 ]] && {
    browser_inputs_unchanged "$E2E_BASE" "${repository_prose[@]}" \
      ':(top,exclude,literal).github/workflows/native-compose.yml' ||
    browser_inputs_unchanged "$E2E_BASE" \
      ':(top,exclude,glob)native/compose/consumer/iosApp/Tests/**';
  }; then
    echo 'No web or package inputs changed.'
    exit 0
  fi
  export E2E_CHANGED_SPECS="${RUNNER_TEMP:?Missing browser runner temporary directory}/labui-browser-specs"
  "${repo[@]}" diff --name-only --no-renames --diff-filter=d -z "$E2E_BASE" HEAD -- \
    'apps/docs/tests/*.spec.ts' > "$E2E_CHANGED_SPECS"
fi

corepack enable
pnpm install --frozen-lockfile
if [ "$#" -eq 0 ]; then
  # SSR packs the workspace packages. Playwright builds the docs site before serving it.
  pnpm --filter './packages/**' build
  pnpm --filter @labpics/ui-docs exec playwright install chromium webkit firefox
  pnpm --filter @labpics/ui-docs test:framework-ssr
  node apps/docs/tests/machine-contract.mjs
  node apps/docs/tests/overlay-contract.mjs
  node apps/docs/tests/alert-dialog-contract.mjs
  node apps/docs/tests/slot-media-contract.mjs
  pnpm --filter @labpics/ui-colors fx:render
  # Firefox requires a home owned by its effective user. Actions mounts /github/home
  # with the host's UID, which can differ from the pinned container's UID.
  browser_home="${HOME:-}"
  if [ ! -d "$browser_home" ] || [ ! -O "$browser_home" ]; then
    browser_home="$(getent passwd "$(id -u)" | cut -d: -f6)"
  fi
  if [ ! -d "$browser_home" ] || [ ! -O "$browser_home" ] || [ ! -w "$browser_home" ]; then
    echo '::error::The browser runtime needs a writable home owned by its user.' >&2
    exit 1
  fi
  # The runner treats stdout as text and discards local reports. Keep one actionable failure log.
  HOME="$browser_home" pnpm test:e2e --reporter=dot --trace=off
else
  icons_root="$(cd -- "$2" && pwd -P)"
  output="$(mktemp -d "$RUNNER_TEMP/labui-icons.XXXXXX")"
  mkdir -p "$output/icons" "$output/ui-core" "$output/ui-materials" "$output/ui-tokens" "$output/ui-shadow"
  cd "$icons_root"
  pnpm install --frozen-lockfile
  pnpm pack --pack-destination "$output/icons"
  cd "$root"
  pnpm --filter @labpics/ui-core... --filter @labpics/ui-materials --filter @labpics/ui-tokens build
  pnpm --dir packages/core pack --pack-destination "$output/ui-core"
  pnpm --dir packages/materials pack --pack-destination "$output/ui-materials"
  pnpm --dir packages/tokens pack --pack-destination "$output/ui-tokens"
  pnpm --dir packages/shadow pack --pack-destination "$output/ui-shadow"
  LABUI_ICONS_GIT_DIAGNOSTICS="$output" node apps/docs/tests/prepare-icons-inputs.mjs \
    --icons-source "$icons_root" --ui-source "$root" --ui-commit "$UI_SOURCE_COMMIT" \
    --icons-tarball "$output"/icons/*.tgz \
    --ui-core-tarball "$output"/ui-core/*.tgz \
    --ui-materials-tarball "$output"/ui-materials/*.tgz \
    --ui-tokens-tarball "$output"/ui-tokens/*.tgz \
    --ui-shadow-tarball "$output"/ui-shadow/*.tgz --out "$output/inputs"
  status=0
  node apps/docs/tests/icons-packed.mjs \
    --icons-tarball "$output"/icons/*.tgz \
    --ui-core-tarball "$output"/ui-core/*.tgz \
    --ui-materials-tarball "$output"/ui-materials/*.tgz \
    --ui-tokens-tarball "$output"/ui-tokens/*.tgz \
    --ui-shadow-tarball "$output"/ui-shadow/*.tgz \
    --subject "$output/inputs/subject.json" --out "$output/result" || status=$?
  node apps/docs/tests/prepare-icons-inputs.mjs --summarize "$output" --consumer-exit-code "$status" || {
    if [ "$status" -eq 0 ]; then status=1; fi
  }
  exit "$status"
fi
