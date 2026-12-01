# FigmaOS Builder (Figma plugin)

Builds the complete **FigmaOS** phone operating system inside a Figma design file:
design system, components, onboarding, lock/home screens, Control Center,
Notification Center, App Switcher, 16 apps, Settings, a cover and docs, plus
~380 prototype links, plus interactive toggles, tiles, segments and buttons.

## Как да го пуснеш (3 минути)

1. Отвори **Figma Desktop** (плъгини в разработка не работят в браузъра).
2. Отвори файла **FigmaOS**.
3. Меню → **Plugins → Development → Import plugin from manifest…**
4. Избери `figma-plugin/manifest.json` от това репо.
5. **Plugins → Development → FigmaOS Builder** → изчакай 1–3 минути.
6. В края излиза съобщение `FigmaOS built ✓ … screens · … prototype links`.
   Ако има проблем, вляво на първата страница се появява рамка **Build Log**.

Пускането отново е безопасно: екраните се построяват наново, а
вече съществуващите компоненти и токени се използват повторно.

## Какво се създава

| Страница | Съдържание |
|---|---|
| ◆ FigmaOS — Experience & Prototype | 00 Cover · 01 Onboarding · 06 Home · 08 Control Center · 07 Apps · 09 Settings |
| ◆ Design System · Components · Icons | 03 Design System board · 10 Components · 11 Icons |
| ◆ Animations · Flows · Responsive | 12 Animations · 13 Prototype flow map · 14 Responsive |

Prototype flows (Present ▶): **1 · First boot**, **2 · Phone**, **3 · Personalization**, **4 · Apps**.
Gestures: drag the home indicator → Home / App Switcher, drag top-left → Notifications,
drag top-right → Control Center.

## Development

```bash
./build.sh          # concatenates src/*.js → code.js
node test/run.js    # runs code.js against a strict mock of the Figma Plugin API
```
