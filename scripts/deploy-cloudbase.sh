#!/usr/bin/env bash
set -euo pipefail

mode="${1:---check}"
if [[ "$mode" != "--check" && "$mode" != "--deploy" ]]; then
  echo "用法: bash scripts/deploy-cloudbase.sh [--check|--deploy]" >&2
  exit 2
fi

repo_root="$(cd "$(dirname "$0")/.." && pwd)"
env_id="${CLOUDBASE_ENV_ID:-xinhuo-d8gxyksn2f7095c5a}"
api_base="${NEXT_PUBLIC_API_BASE:-https://${env_id}.service.tcloudbase.com/api}"

cd "$repo_root"
node -e 'const major=Number(process.versions.node.split(".")[0]); if(major<22){throw new Error("前端构建需要 Node.js 22+")}'
npm ci --prefix functions/xinhuo-api
npm run lint
NEXT_PUBLIC_API_BASE="$api_base" npm test

if [[ "$mode" == "--check" ]]; then
  echo "检查完成：未修改腾讯云。"
  exit 0
fi

if [[ -n "${TCB_BIN:-}" ]]; then
  tcb_bin="$TCB_BIN"
elif command -v tcb >/dev/null 2>&1; then
  tcb_bin="$(command -v tcb)"
elif [[ -x "/opt/homebrew/opt/node@22/lib/node_modules/@cloudbase/cli/bin/tcb" ]]; then
  tcb_bin="/opt/homebrew/opt/node@22/lib/node_modules/@cloudbase/cli/bin/tcb"
else
  echo "未找到 CloudBase CLI (tcb)，停止部署。" >&2
  exit 1
fi

(
  cd functions/xinhuo-api
  "$tcb_bin" fn deploy xinhuo-api --env-id "$env_id" --dir . --force
)
"$tcb_bin" hosting deploy out / --env-id "$env_id"
echo "部署命令已完成，请继续验证 /api/health、首页和 /interview。"
