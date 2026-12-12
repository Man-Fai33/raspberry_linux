# Changelog

## 2026-12-12

### Security

- Shop server `1.0.1`: MongoDB username, password, and connection string now come from environment variables (`MONGODB_URI`, or `MONGODB_USER` / `MONGODB_PASSWORD` plus optional host, port, and database). Added `react/shopmanagement_system/server/.env.example` with placeholders. `.gitignore` files ignore `.env` and keep `.env.example` tracked.
- Shop server JWT signing key now comes from `JWT_SECRET`. The process exits at startup with an error if that variable is missing. The placeholder is in `.env.example`. `protect.js` still signs and verifies with `config.KEY`.
- Shop server dependencies updated so `npm audit` reports no known vulnerabilities. Direct upgrades include `mongoose` `9.13.4` (the MongoDB driver fix is only in driver `7.8+`, which Mongoose 8 does not use), `express` `4.22.3`, `body-parser` `1.20.9`, `jsonwebtoken` `9.0.3`, `morgan` `1.12.1`, `@faker-js/faker` `10.6.0`, and `uuid` `11.1.1`. Blog delete uses `deleteOne()` because Mongoose 9 no longer provides `Document#remove()`.
- Shop frontend `0.1.1`: `react-router` and `react-router-dom` `7.18.7`. Lockfile overrides pin patched releases of `websocket-driver` `0.8.3`, `node-forge` `1.4.4`, and `http-proxy-middleware` `2.0.12`, plus other transitive packages that Create React App pins below a patched version (`resolve-url-loader` `5.0.0` so PostCSS 8 is used). Critical count went from 9 to 0. High count went from 37 to 6.
- Vue app `0.0.1`: `vue` `3.5.47`, `vite` `6.4.6`, `@vitejs/plugin-vue` `5.2.4`, and `vue-tsc` `3.4.1`. `npm audit` reports no known vulnerabilities (high count was 9). Removed two unused locals in `vue/vue-app/src/components/api/api.tsx` so `vue-tsc` (`noUnusedLocals`) still builds.

### Remaining

- `react-scripts` `5.0.1` has no patched release. These highs stay because the only fixes are breaking majors that this toolchain cannot load:
  - `svgo` `1.3.2` via `@svgr/webpack` `5.5.0` (patched line is `svgo` `2.8.4+`; the webpack loader requires `svgo` 1)
  - `webpack-dev-middleware` `5.3.4` (fix is `7.4.6+`)
  - `webpack-dev-server` `4.15.2` (latest 4.x and 5.2.7 are still affected; fix is 6.x)
- Create React App still reports moderate issues in Jest, ESLint, `glob` 7 / 10, and related build tools. `npm audit fix --force` only offers `react-scripts@0.0.0`, which is not a real package.
