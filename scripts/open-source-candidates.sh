#!/usr/bin/env bash
# Read-only discovery. Search results are candidates, not attribution or acceptance evidence.
set -euo pipefail

account=tgoliveira11
scanned=0
incomplete=0

search() {
  local title="$1" endpoint="$2" query="$3" results
  printf '\n### %s\n\n' "$title"
  if ! results=$(gh api --method GET --paginate --slurp "$endpoint" -f "q=$query" -F per_page=100); then
    printf 'Search unavailable. Verify this source separately.\n'
    incomplete=1
    return
  fi

  scanned=$((scanned + 1))
  if jq -e 'any(.[]; .incomplete_results or .total_count > 1000)' <<<"$results" >/dev/null; then
    printf 'Search returned partial results. Verify narrower date ranges.\n\n'
    incomplete=1
  fi
  jq -r '[.[].items[].html_url] | unique | if length == 0 then "No candidates returned." else .[] | "- " + . end' <<<"$results"
}

search "Authored pull requests" search/issues "is:pr is:public author:$account -user:$account"
search "Pull request reviews" search/issues "is:pr is:public reviewed-by:$account -user:$account"
search "Authored issues" search/issues "is:issue is:public author:$account -user:$account"
search "Pull request comments" search/issues "is:pr is:public commenter:$account -user:$account"
search "Issue comments" search/issues "is:issue is:public commenter:$account -user:$account"
search "Authored commits" search/commits "is:public author:$account -user:$account"

printf '\nSearches completed: %s/6. Confirm ownership, license, attribution, and status at the source before highlighting a candidate.\n' "$scanned"
exit "$incomplete"
