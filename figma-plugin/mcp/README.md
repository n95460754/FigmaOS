# FigmaOS via Figma MCP (no computer needed)

The Starter plan allows only 20 Figma MCP calls per month, so the plugin is split
into 10 self-contained batches. Each file in `batches/` is passed unchanged as the
`code` of one `use_figma` call on the FigmaOS file, in numeric order:

| # | Batch | Builds |
|---|---|---|
| 01 | library-docs | removes desktop pieces, fixes/tidies components, Design System board, Animations/Flows/Responsive page |
| 02 | onboarding | Start, 5-frame boot animation, Welcome, setup + auto 'Getting ready' checklist |
| 03 | home-control-center | Lock, Home, Folder, Search, Home (Light), Control Center, Notifications |
| 04–07 | apps-1…4 | 27 app screens |
| 08 | settings | 7 Settings screens |
| 09 | cover-switcher | App Switcher, Cover, section layout |
| 10 | prototype-links | applies all ~377 prototype links + flow starting points |

Batches 02–09 store their prototype links in a hidden node; batch 10 wires them.
Re-running a batch replaces its own screens (no duplicates).

Rebuild after editing `src/`:

```bash
npm i terser@5.31.0          # once, anywhere; then point TERSER at it
TERSER=/path/to/node_modules/terser node mcp/make-batches.js
node test/run-batches.js     # runs all batches in order against the strict mock
```
