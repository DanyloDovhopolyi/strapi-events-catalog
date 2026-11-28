#!/usr/bin/env bash
# API smoke test against a running stack. Usage: scripts/smoke.sh [cms_url]
set -euo pipefail

CMS="${1:-http://localhost:1337}"
fail=0

check() { # name expected actual
  if [ "$2" = "$3" ]; then echo "ok   $1"; else echo "FAIL $1 (expected '$2', got '$3')"; fail=1; fi
}
status() { curl -s -o /dev/null -w '%{http_code}' "$@"; }

count=$(curl -s "$CMS/api/events/upcoming?locale=uk&limit=50" | jq '.data | length')
check "upcoming returns seeded events" "true" "$([ "$count" -gt 0 ] && echo true || echo false)"

past=$(curl -s "$CMS/api/events/upcoming?locale=uk&limit=50" | jq '[.data[].slug] | index("past-festival") // "none"')
check "upcoming excludes finished events" '"none"' "$past"

check "upcoming rejects limit above 50" "400" "$(status "$CMS/api/events/upcoming?limit=999")"
check "upcoming rejects unknown locale" "400" "$(status "$CMS/api/events/upcoming?locale=de")"

cities=$(curl -s "$CMS/api/venues/cities?locale=uk" | jq -c '.data')
check "cities are unique and sorted" '["Київ","Львів","Одеса"]' "$cities"

check "draft content needs a token" "403" "$(status "$CMS/api/events?status=draft")"
check "public role cannot write" "403" "$(status -X POST -H 'content-type: application/json' -d '{"data":{}}' "$CMS/api/events")"

cache=$(curl -s -D - -o /dev/null "$CMS/api/events/upcoming" | tr -d '\r' | grep -i '^cache-control' | cut -d' ' -f2- || true)
check "anonymous GET is cacheable" "public, max-age=60, stale-while-revalidate=300" "$cache"

exit $fail
