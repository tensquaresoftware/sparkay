# Story V1.9 - Add V1 utility settings (theme)

## Status

done

## Scope delivered

- **Theme** section on `SystemSettingsScreen` (above Primary color): **System**, **Light**, **Dark**.
- Preference persisted in `theme-preference.json`; `useColorScheme()` resolves system vs forced mode app-wide.
- Search syntax help lives on the **Help** tab (V1.28 / V1.38), not Settings — meets original intent via a better entry point.

## Implementation notes

- Store: `src/features/settings/store/theme-preference-store.ts`
- Hook: `src/hooks/use-color-scheme.ts` (and `.web.ts`)
