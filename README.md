# Greek

Live at https://greek.coltonschipper.com (Cloudflare Workers static site, config in `wrangler.jsonc`).

## Deploy

Pushes to `main` go live automatically, usually within about an hour. If the build fails, the live site stays as it was, so run `npm run build` before pushing.

To deploy by hand instead (needs `npx wrangler login` with a Cloudflare account that has access to coltonschipper.com):

```sh
./deploy.sh        # clean install, build, deploy
npm run deploy     # build and deploy
```

## The 3D temple

The Parthenon behind the lessons is built in code in `src/world` (three.js). Points, ranks and sounds live in `src/game`; a lesson only has to call `reward()`, `miss()` or `triumph()`, plus `useTimedRound()` if it has a clock. The colours and marble are in `src/temple.css`. Add `?lite` to the address for the lighter version phones get.

Scans in `public/temple` come from [Poly Haven](https://polyhaven.com) and [ambientCG](https://ambientcg.com) (CC0, free to use). The water texture is from [three.js](https://github.com/mrdoob/three.js) (MIT).

---

# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `tsrs` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.
