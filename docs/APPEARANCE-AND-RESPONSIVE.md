# Appearance and responsive layouts

The administrator menu and settings sidebar link to `/dashboard/settings/appearance`.
Choose Light, Dark (charcoal), Navy, or Sand, then apply. This is a browser preference,
stored as `app-theme` in localStorage, rather than an organization-wide database setting.
It persists across routes and reloads and synchronizes between tabs on the same origin.
The existing header toggle still switches between light and dark.

`lib/theme.ts` defines the allowed values and the before-paint initialization script.
Invalid saved values follow the OS color scheme. Blocked browser storage does not prevent
changing the appearance in the current page. `ThemeProvider` applies both `data-theme` and
the existing Tailwind `dark` class for Dark and Navy, including public pages, the mobile
portal, and the independent license console.

The neutral palette in `app/globals.css` is shared through Tailwind's `slate` and `surface`
tokens. Use `bg-surface` for cards and panels; literal `text-white` remains white for
colored buttons. QR codes intentionally retain a white background in every theme.
Use corresponding `dark:text-*` / `dark:bg-*` variants for status colors.

## Verification on 2026-10-15

- All 35 page routes were opened in the browser at 320, 390, 768, 1024 and 1440 CSS pixels.
  Geometry checks inspected document width and visible overflow, excluding deliberately
  scrollable table content and the closed off-canvas sidebar. QR poster overflow found
  at 320 px was fixed and rechecked.
- Main layouts, headers, tables, form grids and navigation were inspected. The landing
  header now collapses its desktop navigation earlier; the dashboard title truncates
  while actions remain reachable. Profile and financial dialogs scroll within the viewport.
  Mobile support uses the header action so the duplicate floating button does not cover forms.
- All four themes were applied through the actual UI on the appearance page, dashboard,
  personnel form, requests and mobile portal. Reload persistence and the administrator
  menu entry were checked. Selected-day and regular-day calendar colors were inspected
  on a 320 px viewport. Theme tests also check 4.5:1 neutral text/background pairs.
- `npm test` includes isolated request, licensing and theme regression checks.

These checks cover browser viewports, not physical iOS/Android devices or every interactive
state. Theme preferences are intentionally local to each browser. Central licensing hosting
and environment requirements are documented in `LICENSE-MANAGEMENT.md`.
