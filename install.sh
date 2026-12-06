#!/usr/bin/env bash
set -euo pipefail

THEME="plasma-cuttlefish"
RESTORE=false

while [[ $# -gt 0 ]]; do
  case "$1" in
    --theme)
      THEME="$2"
      shift 2
      ;;
    --restore)
      RESTORE=true
      shift
      ;;
    *)
      echo "Unknown option: $1" >&2
      exit 1
      ;;
  esac
done

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TARGET_DIR="${HOME}/.gemini/antigravity/builtin/skills/native_swarm"
TARGET_LOGO="${TARGET_DIR}/logo.svg"
BACKUP_LOGO="${TARGET_DIR}/logo.svg.bak"

if [[ ! -d "$TARGET_DIR" ]]; then
  echo "Antigravity native_swarm directory not found at: $TARGET_DIR" >&2
  exit 1
fi

if [[ "$RESTORE" == true ]]; then
  if [[ ! -f "$BACKUP_LOGO" ]]; then
    echo "No backup found at: $BACKUP_LOGO" >&2
    exit 1
  fi
  cp -f "$BACKUP_LOGO" "$TARGET_LOGO"
  echo "Restored original /swarm icon from $BACKUP_LOGO"
  exit 0
fi

THEME_LOGO="${SCRIPT_DIR}/themes/${THEME}/logo.svg"
if [[ ! -f "$THEME_LOGO" ]]; then
  echo "Theme '${THEME}' not found at: $THEME_LOGO" >&2
  exit 1
fi

if [[ -f "$TARGET_LOGO" && ! -f "$BACKUP_LOGO" ]]; then
  cp -f "$TARGET_LOGO" "$BACKUP_LOGO"
  echo "Backed up original icon to $BACKUP_LOGO"
fi

cp -f "$THEME_LOGO" "$TARGET_LOGO"
echo "Installed '${THEME}' /swarm icon to $TARGET_LOGO"
