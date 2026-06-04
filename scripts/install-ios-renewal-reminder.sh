#!/usr/bin/env bash
# Installs a LaunchAgent that shows a weekly macOS notification (Friday 11:00).
set -euo pipefail

PROJECT_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
TEMPLATE="$PROJECT_ROOT/scripts/com.tensquaresoftware.sparkay.ios-renewal-reminder.plist.template"
PLIST_LABEL="com.tensquaresoftware.sparkay.ios-renewal-reminder"
PLIST_DEST="$HOME/Library/LaunchAgents/${PLIST_LABEL}.plist"
LOG_DIR="$HOME/Library/Logs/Sparkay"

chmod +x "$PROJECT_ROOT/scripts/ios-device-renewal-reminder.sh"

mkdir -p "$LOG_DIR"

sed -e "s|@PROJECT_ROOT@|$PROJECT_ROOT|g" \
  -e "s|@HOME@|$HOME|g" \
  "$TEMPLATE" > "$PLIST_DEST"

launchctl bootout "gui/$(id -u)/$PLIST_LABEL" 2>/dev/null || true
launchctl bootstrap "gui/$(id -u)" "$PLIST_DEST"

echo "Installed weekly reminder: Friday 11:00"
echo "Plist: $PLIST_DEST"
echo "Test now: npm run ios:reminder"
