#!/bin/sh
# Schreibt alle deine mit Stern markierten GitHub-Repos nach wissen/stars.md.
# Voraussetzung: GitHub-CLI (gh) installiert und mit "gh auth login" angemeldet. Nur lesend.
set -e
OUT="$(cd "$(dirname "$0")" && pwd)/stars.md"
{
  echo "# Meine GitHub-Sterne"
  echo
  echo "Stand: $(date +%Y-%m-%d). Erzeugt mit wissen/stars.sh."
  echo
  gh api user/starred --paginate --jq '.[] | "- [\(.full_name)](\(.html_url)) ★\(.stargazers_count) · \(.language // "-") · \(.description // "")"'
} > "$OUT"
echo "Fertig: $(grep -c '^- \[' "$OUT") Repos in $OUT"
