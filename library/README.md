# React template library

Open-source React templates for pages and components, to copy from or build on.
Each entry was checked on GitHub on 2026-11-30: the repo exists, is not archived, and has the license shown.

**Before copying code:** check the license. MIT and Apache-2.0 allow reuse with attribution.
AGPL-3.0 copyleft applies to anything you deploy. "No license" means the code is not licensed for reuse, even if it's free to view.
"Custom" means the license is not a standard one; read it in the repo.

Stack key: **shadcn** = shadcn/ui (Radix or Base UI + Tailwind), **TW** = Tailwind CSS, **Next** = Next.js.

## Components

### Copy-paste collections (shadcn ecosystem)
You add the source to your project, usually with `npx shadcn add <url>`.

| Repo | Stack | Use for | License |
|---|---|---|---|
| [shadcn-ui/ui](https://github.com/shadcn-ui/ui) | shadcn | The base set: forms, dialogs, tables, sidebar, charts, plus ready-made blocks (login, dashboard, sidebar layouts) | MIT |
| [cosscom/ui](https://github.com/cosscom/ui) | shadcn, TW | Large set of component variants (formerly Origin UI) | MIT |
| [untitleduico/react](https://github.com/untitleduico/react) | React Aria, TW | Big component and page-section set with a polished design system | MIT |
| [shadcnstudio/shadcn-studio](https://github.com/shadcnstudio/shadcn-studio) | shadcn | Component variants, blocks and a theme generator | MIT |
| [ui-layouts/uilayouts](https://github.com/ui-layouts/uilayouts) | TW, Motion | Components, effects and blocks | MIT |
| [kokonut-labs/kokonutui](https://github.com/kokonut-labs/kokonutui) | shadcn, Motion | Components for AI chat and agent UIs | MIT |
| [jakobhoeg/shadcn-chat](https://github.com/jakobhoeg/shadcn-chat) | shadcn | Chat interface components | MIT |
| [sadmann7/tablecn](https://github.com/sadmann7/tablecn) | shadcn, TanStack Table | Data tables with sorting, filtering, pagination | MIT |
| [openstatusHQ/data-table-filters](https://github.com/openstatusHQ/data-table-filters) | shadcn, TanStack Table | Data tables with faceted filters and infinite scroll | MIT |
| [tremorlabs/tremor](https://github.com/tremorlabs/tremor) | TW, Recharts | Dashboard components: charts, KPI cards, bar lists | Apache-2.0 |

### Animated and effects components
| Repo | Stack | Use for | License |
|---|---|---|---|
| [magicuidesign/magicui](https://github.com/magicuidesign/magicui) | shadcn, Motion | Animated landing page sections, marquees, number tickers, backgrounds | MIT |
| [DavidHDev/react-bits](https://github.com/DavidHDev/react-bits) | TW or CSS | Animated text, backgrounds and interactive components | Custom (MIT + Commons Clause) |
| [ibelick/motion-primitives](https://github.com/ibelick/motion-primitives) | TW, Motion | Animated building blocks: text effects, transitions, dialogs | MIT |
| [nolly-studio/cult-ui](https://github.com/nolly-studio/cult-ui) | shadcn, Motion | Animated shadcn components | MIT |

### Installable component libraries
| Repo | Stack | Use for | License |
|---|---|---|---|
| [mui/material-ui](https://github.com/mui/material-ui) | Material Design | Full component set; enterprise apps | MIT |
| [ant-design/ant-design](https://github.com/ant-design/ant-design) | Own design system | Data-heavy admin and enterprise apps | MIT |
| [mantinedev/mantine](https://github.com/mantinedev/mantine) | CSS modules | Full component set plus hooks, dates, forms, notifications | MIT |
| [chakra-ui/chakra-ui](https://github.com/chakra-ui/chakra-ui) | Own styling system | Full component set | MIT |
| [heroui-inc/heroui](https://github.com/heroui-inc/heroui) | TW | Full component set (formerly NextUI) | Apache-2.0 |
| [themesberg/flowbite-react](https://github.com/themesberg/flowbite-react) | TW | Flowbite components for React | MIT |
| [saadeghi/daisyui](https://github.com/saadeghi/daisyui) | TW plugin | Class-based components and themes; framework-agnostic | MIT |
| [chakra-ui/park-ui](https://github.com/chakra-ui/park-ui) | Ark UI, Panda CSS | Styled components on Ark UI | MIT |

### Headless primitives (behaviour and accessibility, no styling)
| Repo | Use for | License |
|---|---|---|
| [radix-ui/primitives](https://github.com/radix-ui/primitives) | Dialogs, menus, popovers, tabs; what shadcn/ui is built on | MIT |
| [adobe/react-spectrum](https://github.com/adobe/react-spectrum) | React Aria: very thorough accessible primitives | Apache-2.0 |
| [tailwindlabs/headlessui](https://github.com/tailwindlabs/headlessui) | Unstyled components made for Tailwind | MIT |
| [chakra-ui/ark](https://github.com/chakra-ui/ark) | Unstyled components (React, Vue, Solid, Svelte) | MIT |

### Single-purpose components
| Repo | Use for | License |
|---|---|---|
| [TanStack/table](https://github.com/TanStack/table) | Headless tables and data grids | MIT |
| [recharts/recharts](https://github.com/recharts/recharts) | Charts | MIT |
| [react-hook-form/react-hook-form](https://github.com/react-hook-form/react-hook-form) | Form state and validation | MIT |
| [clauderic/dnd-kit](https://github.com/clauderic/dnd-kit) | Drag and drop, sortable lists, kanban boards | MIT |
| [dip/cmdk](https://github.com/dip/cmdk) | Command palette (⌘K menu) | MIT |
| [emilkowalski/sonner](https://github.com/emilkowalski/sonner) | Toast notifications | MIT |
| [emilkowalski/vaul](https://github.com/emilkowalski/vaul) | Drawers / bottom sheets | MIT |
| [ueberdosis/tiptap](https://github.com/ueberdosis/tiptap) | Rich text editor framework | MIT |
| [udecode/plate](https://github.com/udecode/plate) | Rich text editor with shadcn UI | MIT |
| [steven-tey/novel](https://github.com/steven-tey/novel) | Notion-style editor | Apache-2.0 |
| [assistant-ui/assistant-ui](https://github.com/assistant-ui/assistant-ui) | AI chat UI components | MIT |
| [resend/react-email](https://github.com/resend/react-email) | Email templates written in React | MIT |

## Pages and app templates

### Admin dashboards
| Repo | Stack | Notes | License |
|---|---|---|---|
| [satnaing/shadcn-admin](https://github.com/satnaing/shadcn-admin) | Vite, shadcn, TanStack Router | Dashboard, tasks, users, chats, settings, auth and error pages | MIT |
| [Kiranism/next-shadcn-dashboard-starter](https://github.com/Kiranism/next-shadcn-dashboard-starter) | Next, shadcn | Tables, forms, auth, billing, kanban | MIT |
| [arhamkhnz/next-shadcn-admin-dashboard](https://github.com/arhamkhnz/next-shadcn-admin-dashboard) | Next, shadcn | Several dashboard layouts, theme presets | MIT |
| [tremorlabs/template-dashboard-oss](https://github.com/tremorlabs/template-dashboard-oss) | Next, Tremor | Analytics dashboard with charts | Apache-2.0 |
| [TailAdmin/free-react-tailwind-admin-dashboard](https://github.com/TailAdmin/free-react-tailwind-admin-dashboard) | Vite, TW | Charts, tables, forms, calendar, auth pages | MIT |
| [horizon-ui/horizon-ui-chakra](https://github.com/horizon-ui/horizon-ui-chakra) | Chakra UI | Dashboard, NFT marketplace, profile, tables | MIT |
| [creativetimofficial/material-tailwind-dashboard-react](https://github.com/creativetimofficial/material-tailwind-dashboard-react) | Vite, Material Tailwind | Dashboard, profile, tables, auth (last updated 2024) | MIT |
| [cruip/tailwind-dashboard-template](https://github.com/cruip/tailwind-dashboard-template) | Vite, TW | Mosaic Lite dashboard | No license |
| [refinedev/refine](https://github.com/refinedev/refine) | Framework | CRUD admin apps and internal tools; many example apps in `examples/` | MIT |
| [marmelab/react-admin](https://github.com/marmelab/react-admin) | Framework, MUI | Admin apps on REST/GraphQL APIs; e-commerce and CRM demos | MIT |

### Landing pages
| Repo | Stack | Notes | License |
|---|---|---|---|
| [launch-ui/launch-ui](https://github.com/launch-ui/launch-ui) | shadcn, TW | Hero, features, pricing, FAQ, CTA, footer sections | MIT |
| [leoMirandaa/shadcn-landing-page](https://github.com/leoMirandaa/shadcn-landing-page) | Vite, shadcn | Full single-page landing site (last updated 2024) | MIT |
| [cruip/open-react-template](https://github.com/cruip/open-react-template) | Next, TW | Dark landing page | No license |
| [cruip/tailwind-landing-page-template](https://github.com/cruip/tailwind-landing-page-template) | Next, TW | Light landing page | No license |
| [markmead/hyperui](https://github.com/markmead/hyperui) | TW (HTML) | Marketing and app sections; easy to port to JSX | MIT |

### SaaS starters (auth, billing, landing, app)
| Repo | Stack | Notes | License |
|---|---|---|---|
| [nextjs/saas-starter](https://github.com/nextjs/saas-starter) | Next, shadcn, Postgres, Stripe | Small and easy to read: pricing, auth, team dashboard | MIT |
| [ixartz/SaaS-Boilerplate](https://github.com/ixartz/SaaS-Boilerplate) | Next, shadcn | Multi-tenancy, roles, i18n, landing page | MIT |
| [mickasmt/next-saas-stripe-starter](https://github.com/mickasmt/next-saas-stripe-starter) | Next, shadcn, Better Auth, Stripe | Roles, organizations, admin panel, docs | MIT |
| [boxyhq/saas-starter-kit](https://github.com/boxyhq/saas-starter-kit) | Next | Enterprise SaaS: teams, SSO, audit logs | Apache-2.0 |
| [shadcn-ui/taxonomy](https://github.com/shadcn-ui/taxonomy) | Next, shadcn | Marketing pages, blog, docs, dashboard, billing | MIT |
| [vercel/platforms](https://github.com/vercel/platforms) | Next | Multi-tenant app with subdomains | No license |

### Project starters (tooling, no product pages)
| Repo | Stack | Notes | License |
|---|---|---|---|
| [ixartz/Next-js-Boilerplate](https://github.com/ixartz/Next-js-Boilerplate) | Next | Drizzle, testing, Storybook, Sentry set up | MIT |
| [Blazity/next-enterprise](https://github.com/Blazity/next-enterprise) | Next | Testing, linting, CI, infrastructure as code | MIT |
| [t3-oss/create-t3-app](https://github.com/t3-oss/create-t3-app) | Next, tRPC, Prisma/Drizzle | Typesafe full-stack scaffold (CLI) | MIT |
| [epicweb-dev/epic-stack](https://github.com/epicweb-dev/epic-stack) | React Router | Full-stack starter with auth, testing, deployment | MIT |
| [steven-tey/precedent](https://github.com/steven-tey/precedent) | Next | Components, hooks and utilities (last updated 2024) | MIT |

### AI chat apps
| Repo | Stack | Notes | License |
|---|---|---|---|
| [vercel/chatbot](https://github.com/vercel/chatbot) | Next, AI SDK, shadcn | Full chatbot: history, auth, artifacts | Apache-2.0 |

### E-commerce
| Repo | Stack | Notes | License |
|---|---|---|---|
| [yournextstore/yournextstore](https://github.com/yournextstore/yournextstore) | Next, Stripe | Storefront: product, cart, checkout pages | MIT |

### Blogs and docs sites
| Repo | Stack | Notes | License |
|---|---|---|---|
| [timlrx/tailwind-nextjs-starter-blog](https://github.com/timlrx/tailwind-nextjs-starter-blog) | Next, TW, MDX | Blog with tags, search, several layouts | MIT |
| [leerob/next-mdx-blog](https://github.com/leerob/next-mdx-blog) | Next, MDX | Minimal blog | No license |
| [fuma-nama/fumadocs](https://github.com/fuma-nama/fumadocs) | Next | Docs framework with search and sidebar | MIT |
| [shuding/nextra](https://github.com/shuding/nextra) | Next | Docs and blog sites from MDX | MIT |
| [meta/docusaurus](https://github.com/meta/docusaurus) | React | Docs sites with versioning and i18n | MIT |

### Example collections
| Repo | Notes | License |
|---|---|---|
| [vercel/examples](https://github.com/vercel/examples) | Many small apps and patterns (auth, edge, CMS, storage) | MIT |
| [vercel/next.js](https://github.com/vercel/next.js) | `examples/` has hundreds of integration starters (`npx create-next-app --example <name>`) | MIT |
| [TanStack/router](https://github.com/TanStack/router) | `examples/` for TanStack Router and Start apps | MIT |

### Production apps to study (real-world page patterns)
These are full products, not templates. Use them to see how complete pages work, not to copy wholesale.

| Repo | Good for | License |
|---|---|---|
| [calcom/cal.diy](https://github.com/calcom/cal.diy) | Scheduling, booking flows, settings pages | MIT |
| [documenso/documenso](https://github.com/documenso/documenso) | Document signing flows, team settings | AGPL-3.0 |
| [dubinc/dub.link](https://github.com/dubinc/dub.link) | Analytics dashboards, link management | AGPL-3.0 + enterprise dirs |
| [formbricks/formbricks](https://github.com/formbricks/formbricks) | Survey builder, form editors | AGPL-3.0 + enterprise dirs |

## Finding more
- [birobirobiro/awesome-shadcn-ui](https://github.com/birobirobiro/awesome-shadcn-ui): shadcn components, templates and tools
- [brillout/awesome-react-components](https://github.com/brillout/awesome-react-components): React components by category
- [enaqx/awesome-react](https://github.com/enaqx/awesome-react): React ecosystem
- [unicodeveloper/awesome-nextjs](https://github.com/unicodeveloper/awesome-nextjs): Next.js resources

Left out because archived: vercel/commerce, vercel/nextjs-subscription-payments, medusajs/nextjs-starter-medusa.
