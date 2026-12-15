# Rewuu Feedback Forms for Canva

![Rewuu Feedback Forms for Canva](assets/featured-2400x1800.png)

A Canva app that helps designers share a [Rewuu](https://rewuu.com) feedback form with their audience, without leaving the design workflow.

Paste a Rewuu feedback form link — for example `https://rewuu.com/f/your-code` — and the app can:

- **Preview** the form in a new tab, so you can check it before you share it.
- **Add the link to your design** as a text element, ready for your audience to read or copy.

Rewuu is AI customer feedback software. Every Rewuu form has one link that can be shared in an email, a message, or on a website.

## Requirements

- Node.js `24` (the project also declares support for Node `22` and `26`)
- npm `11`
- A Canva account for local previews

## Local development

```bash
npm install
npm start
```

`npm start` serves the app bundle at `http://localhost:8080` and prints the preview link for the Canva editor. See the [Canva Apps SDK docs](https://www.canva.dev/docs/apps/) for how to preview an app from the Developer Portal.

## Build, lint, and test

```bash
npm run lint:check   # ESLint + TypeScript
npm test             # Jest
npm run build        # produces dist/app.js
```

## How it works

- `src/index.tsx` registers the Design Editor intent.
- `src/intents/design_editor/app.tsx` contains the app UI and the form-link validation.
- `normalizeRewuuFormUrl` accepts `rewuu.com/f/<code>` links only and upgrades bare domains to `https://`.
- "Preview form" opens the validated link with `requestOpenExternalUrl`.
- "Add link to design" inserts a text element using the Canva Apps SDK.

The app has no backend and requests no credentials. It only uses Canva's standard design read/write permissions and the user's clipboard input.

## Publishing

Build the bundle with `npm run build`, then upload `dist/app.js` in the Canva Developer Portal (**Inside Canva → Code upload → JavaScript bundle**) or with `canva apps upload`. The app is ready for the public listing details in the Developer Portal.

## License

MIT — see [LICENSE](LICENSE).
