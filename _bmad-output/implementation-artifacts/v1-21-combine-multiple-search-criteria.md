# Story V1.21 - Combine multiple search criteria

## Status

done

## Delivery

- `parseQuery` + `use-search.ts` combine free-text terms (`+`, `-`, implicit OR) with structured tag filters.
- Offline-local filtering; explicit empty state when no matches.
- Query history (V1.6) preserves context when refining criteria.
