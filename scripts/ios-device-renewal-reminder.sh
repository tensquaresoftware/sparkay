#!/usr/bin/env bash
# macOS notification: renew the free Apple development signature (~7 days).
set -euo pipefail

PROJECT_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
TITLE="Sparkay — renew iOS install"
SUBTITLE="Free Apple ID signing (~7 days)"
MESSAGE="Plug in your iPhone, then in Terminal:
cd ${PROJECT_ROOT}
npm run ios:device:release
Install over the app — do not delete Sparkay (keeps your data)."

osascript <<EOF
display notification "${MESSAGE}" with title "${TITLE}" subtitle "${SUBTITLE}" sound name "Submarine"
EOF

echo "Reminder sent ($(date))."
