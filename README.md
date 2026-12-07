# Unsaid

A small site for messages that are hard to say out loud, each paired with a song. Public messages appear in From someone. Unlisted messages are reachable only by their link. Visitors have no account.

## Stack

- TanStack Start on Netlify
- Neon Postgres with Drizzle
- better-auth, Google provider, owner allowlist
- ThumbmarkJS as a secondary fingerprint signal
- Cloudflare Turnstile on submit and report

## Run locally

1. Copy `.env.example` to `.env`.
2. Run `pnpm install`.
3. Start local Postgres: `pnpm db:up`. This uses `compose.yaml` and listens on `localhost:5432`.
4. For a deployed environment, replace `DATABASE_URL` with the pooled Neon connection string instead.
5. Create a Google OAuth client with redirect URI `http://localhost:3000/api/auth/callback/google`.
6. Get Turnstile keys, or keep the test keys from `.env.example`.
7. Generate secrets for `BETTER_AUTH_SECRET` and `ACTOR_PEPPER`.
8. Run:

```bash
pnpm db:migrate
pnpm db:seed
pnpm dev
```

Stop the database with `pnpm db:down`. The seeded six messages become Public Submissions.

## Owner dashboard

Open `/admin`. Sign in with Google as `OWNER_EMAIL` (`fahmilukis@gmail.com` by default). Any other Google account is rejected by the database hook and by every dashboard server function.

The dashboard can hide or unhide a Submission, ban or unban an Actor (banning hides their existing Public Submissions), and resolve or dismiss Reports. Resolved reports older than twelve months are purged when the dashboard loads.

## Routes

- `/share` writes a Submission through `POST /api/submit`.
- `/m/$slug` renders a message and its report form.
- `/from-someone` reads Public Submissions.
- `/admin` is the moderated queue.
- `/login` is Google sign-in for the Owner.
- `/privacy` explains the cookie, fingerprint signal, Turnstile, and retention.
- `/api/auth/$` is the better-auth handler.
- `/api/report` accepts one report per Actor per Submission.

## Database

```bash
pnpm db:up            # start local Postgres from compose.yaml
pnpm db:down          # stop the container
pnpm db:generate      # generate forward SQL from src/db/schema.ts
pnpm db:migrate:up    # apply pending migrations (alias: pnpm db:migrate)
pnpm db:migrate:down  # roll back the latest migration
pnpm db:seed          # insert the demo Public Submissions
```

Drizzle Kit generates forward migrations only. Each generated migration needs a hand-written `.down.sql` next to it before `db:migrate:down` can use it. The runner applies the latest down file and removes its journal row. It refuses non-local databases unless you pass `--force`. For production, prefer a Neon branch restore or a compensating forward migration over a down migration.

## Deploy on Netlify

Netlify is an official TanStack Start partner and the app uses `@netlify/vite-plugin-tanstack-start`. Set every variable from `.env.example` in the Netlify environment, with `BETTER_AUTH_URL` set to the production origin. Add the production Google redirect URI: `https://your-domain/api/auth/callback/google`. Run the migration against the production database before the first deploy.

# Getting Started

To run this application:

```bash
pnpm install
pnpm dev
```

# Building For Production

To build this application for production:

```bash
pnpm build
```

## Styling

This project uses [Tailwind CSS](https://tailwindcss.com/) for styling.

### Removing Tailwind CSS

If you prefer not to use Tailwind CSS:

1. Remove the demo pages in `src/routes/demo/`
2. Replace the Tailwind import in `src/styles.css` with your own styles
3. Remove `tailwindcss()` from the plugins array in `vite.config.ts`
4. Remove `@tailwindcss/vite` and `tailwindcss` from `package.json`

## Linting & Formatting

This project uses [Biome](https://biomejs.dev/) for linting and formatting. The following scripts are available:


```bash
pnpm lint
pnpm format
pnpm check
```



## Routing

This project uses [TanStack Router](https://tanstack.com/router) with file-based routing. Routes are managed as files in `src/routes`.

### Adding A Route

To add a new route to your application just add a new file in the `./src/routes` directory.

TanStack will automatically generate the content of the route file for you.

Now that you have two routes you can use a `Link` component to navigate between them.

### Adding Links

To use SPA (Single Page Application) navigation you will need to import the `Link` component from `@tanstack/react-router`.

```tsx
import { Link } from "@tanstack/react-router";
```

Then anywhere in your JSX you can use it like so:

```tsx
<Link to="/about">About</Link>
```

This will create a link that will navigate to the `/about` route.

More information on the `Link` component can be found in the [Link documentation](https://tanstack.com/router/v1/docs/framework/react/api/router/linkComponent).

### Using A Layout

In the File Based Routing setup the layout is located in `src/routes/__root.tsx`. Anything you add to the root route will appear in all the routes. The route content will appear in the JSX where you render `{children}` in the `shellComponent`.

Here is an example layout that includes a header:

```tsx
import { HeadContent, Scripts, createRootRoute } from '@tanstack/react-router'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'My App' },
    ],
  }),
  shellComponent: ({ children }) => (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        <header>
          <nav>
            <Link to="/">Home</Link>
            <Link to="/about">About</Link>
          </nav>
        </header>
        {children}
        <Scripts />
      </body>
    </html>
  ),
})
```

More information on layouts can be found in the [Layouts documentation](https://tanstack.com/router/latest/docs/framework/react/guide/routing-concepts#layouts).

## Server Functions

TanStack Start provides server functions that allow you to write server-side code that seamlessly integrates with your client components.

```tsx
import { createServerFn } from '@tanstack/react-start'

const getServerTime = createServerFn({
  method: 'GET',
}).handler(async () => {
  return new Date().toISOString()
})

// Use in a component
function MyComponent() {
  const [time, setTime] = useState('')
  
  useEffect(() => {
    getServerTime().then(setTime)
  }, [])
  
  return <div>Server time: {time}</div>
}
```

## API Routes

You can create API routes by using the `server` property in your route definitions:

```tsx
import { createFileRoute } from '@tanstack/react-router'
import { json } from '@tanstack/react-start'

export const Route = createFileRoute('/api/hello')({
  server: {
    handlers: {
      GET: () => json({ message: 'Hello, World!' }),
    },
  },
})
```

## Data Fetching

There are multiple ways to fetch data in your application. You can use TanStack Query to fetch data from a server. But you can also use the `loader` functionality built into TanStack Router to load the data for a route before it's rendered.

For example:

```tsx
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/people')({
  loader: async () => {
    const response = await fetch('https://swapi.dev/api/people')
    return response.json()
  },
  component: PeopleComponent,
})

function PeopleComponent() {
  const data = Route.useLoaderData()
  return (
    <ul>
      {data.results.map((person) => (
        <li key={person.name}>{person.name}</li>
      ))}
    </ul>
  )
}
```

Loaders simplify your data fetching logic dramatically. Check out more information in the [Loader documentation](https://tanstack.com/router/latest/docs/framework/react/guide/data-loading#loader-parameters).



# Learn More

You can learn more about all of the offerings from TanStack in the [TanStack documentation](https://tanstack.com).

For TanStack Start specific documentation, visit [TanStack Start](https://tanstack.com/start).
