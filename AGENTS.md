<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- Public registrations insert only via the `submit_registration` SECURITY DEFINER DB function (called from the browser; honeypot + unique phone/plate indexes); anon has no table access. Why: works on Netlify/Vercel without the service key, data stays private.
- Validation lives in `src/lib/registration-schema.ts`, shared by form, admin edit and server. Why: one source of truth.
- Admin role is granted by a trigger on every new auth user; public sign-up is disabled. Why: only the owner creates manager accounts.
- Audit of edits/deletes is done by DB triggers into `registration_audit`. Why: traceability can't be bypassed by the client.
- The logo is a real file in public/ (not a Lovable CDN pointer) because the app is also hosted on Vercel, where /__l5e asset URLs don't resolve.
- netlify.toml sets NITRO_PRESET=netlify for self-hosting on Netlify; Lovable's own build ignores it. Why: default output targets Cloudflare Workers, which Netlify can't deploy.
- Render the live registration clock after hydration and format it in Africa/Dakar. Why: avoid hydration mismatches and keep the same local time on every visitor's device.
- Enforce the census deadline in both public DB functions and mirror it in the shared browser deadline module. Why: stale forms and direct RPC calls must not bypass closure, while existing admin edits remain available.
