# Travel Booking Admin Panel

Admin workspace for travel operations: bookings, tickets, refunds, transactions, routes, vehicles, seats and trips,
packages, hotels, visa processing, guide costing, customers, and a reports hub.

Built with React 19, Vite, Tailwind CSS v4, React Router 7, React Hook Form and Recharts.

## Getting started

```bash
npm install
# configure VITE_BASE_URL and VITE_IMAGE_URL in .env
npm run dev
```

| Script                 | Purpose                             |
| ---------------------- | ----------------------------------- |
| `npm run dev`          | Start the Vite dev server           |
| `npm run build`        | Production build into `dist/`       |
| `npm run preview`      | Serve the production build          |
| `npm run lint`         | ESLint (React hooks + fast refresh) |
| `npm run format`       | Format `src/` with Prettier         |
| `npm run format:check` | Verify formatting (CI)              |

## Project structure

```
src/
  App.jsx                 Providers (router, toasts, auth) + routes
  routes/                 Route table (routeConfig.js), guards, 404 page
  layout/                 App shell: Sidebar, Header, MobileBottomNavigation, navigation helpers
  components/
    ui/                   Design system (import from 'components/ui')
    crud/                 ResourceCrudPage – generic list + form + delete flow
    common/               Toast provider, route loader
  features/<Feature>/     page/, component/, hooks/, service/, utils/, constants/
  contexts/               AuthContext (session + API-driven menu)
  services/               fetch-based API client
  index.css               Design tokens, base styles, shared primitives
  App.css                 Feature BEM blocks (in the `components` cascade layer)
```

Navigation is driven by the `/admin/menu` API. A menu item appears in the sidebar, header search and phone tab
bar only when its path resolves through `getSupportedRoute` and is registered in `routes/routeConfig.js`.

## Design system

The UI follows the Life Dashboard design language: white surfaces on a `slate-50` canvas, slate typography, a single
primary accent (`primary-600 #295cab`), soft-gradient page headers, outlined form fields, and phone-first patterns
(swipeable KPI cards, card lists instead of wide tables, bottom tab bar).

Use the shared components instead of hand-rolled markup:

| Component                                      | Use for                                                           |
| ---------------------------------------------- | ----------------------------------------------------------------- |
| `PageContainer`                                | Page wrapper; owns vertical spacing                               |
| `PageHeader`, `PageHeaderMeta`, `PageBackLink` | Page hero with eyebrow, title, description, meta, actions         |
| `MetricGrid`, `MetricCard`                     | KPI rows (swipe on phones, 2 → 4 columns on desktop)              |
| `DashboardSection`, `SectionChip`              | Titled cards for charts and summaries                             |
| `AdminDataTable`                               | Server-paginated tables with search, columns, phone cards         |
| `FilterPanel`, `FilterChips`, `SearchField`    | Filter bars and segmented filters                                 |
| `FormSection`, `FormActions`, `PreviewField`   | Full-page forms and live previews                                 |
| `OutlinedField` + `outlinedControlClass`       | Inputs/selects/textareas with the label on the border             |
| `RecordDrawer`, `DrawerHero`, `DrawerSection`  | Record details in a side drawer (hero, sections, footer)          |
| `DetailsGrid`, `DetailsCard`, `DrawerTable`    | Two-column detail rows; drawer tables that become phone cards     |
| `Drawer`, `Modal`, `ConfirmDialog`             | Overlays: drawers for details, modals for forms and confirmations |
| `Button`, `Badge`, `StatusBadge`, `Alert`      | Actions, status pills, inline request errors                      |
| `Loader`, `PageLoadingState`, `EmptyState`     | Loading and empty states                                          |
| `ChartTooltip`, `chartTheme`                   | Recharts styling (grid, axis ticks, series palette)               |

Conventions:

- Colors come from Tailwind tokens (`slate-*`, `primary-*`, semantic `emerald/amber/rose`); avoid arbitrary hex classes.
- Cards use `rounded-xl border border-slate-200 bg-white shadow-sm`; page heroes use `rounded-2xl`.
- Put the primary create action in the page header, not in the table toolbar.
- Route-level forms render inside `PageContainer` with a `PageHeader` back link.
- Record details open in a `RecordDrawer` (never a modal); create/edit forms use `Modal`.
- Printable documents inside a drawer use the `invoice-document` class; the print stylesheet prints only that sheet.
