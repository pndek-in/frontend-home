# pndek.in

URL shortener web app, built with [React Router](https://reactrouter.com) in framework mode.

Requires Node.js 22.22 or newer.

## Development

Put the environment variables in `.env`, then:

```sh
npm install
npm run dev
```

The app runs on http://localhost:8081 and reloads on file changes.

## Deployment

```sh
npm run build
npm start
```

`npm start` reads its configuration from the environment. Use `npm run startlocal` to load `.env` instead.

Deploy these together, and start the server from the project root:

- `build/client/` and `build/server/`
- `public/` (the server reads translations from `public/locales`)
- `package.json` and the installed `node_modules`

If you serve the app from a domain other than `pndek.in`, add it to `allowedActionOrigins` in `react-router.config.ts`, or form submissions will be rejected.
