# Deploy Notchbook to Vercel

You need a GitHub account with access to the Notchbook repository, a Vercel account, and a Supabase account. You can do this setup in the dashboards.

1. **Create a production Supabase project.** In the Supabase dashboard, choose **New project** and name it `notchbook-prod`. Choose a region close to your users and store the database password in a password manager. Keep the existing development project for local runs and Vercel previews.

2. **Create the production database tables.** Open `notchbook-prod` and go to **SQL Editor → New query**. Open [`supabase/migrations`](../supabase/migrations) in the repository. Copy the entire contents of the first `.sql` file into the editor and click **Run**. Repeat for each file in filename order, starting with `20261206060000_user_library.sql`. Wait for each file to succeed before running the next. Once all migrations succeed, run this in a new query.

   ```sql
   NOTIFY pgrst, 'reload schema';
   ```

3. **Check the database security.** In the same project's SQL Editor, run the queries from [`supabase/checks/library_security.sql`](../supabase/checks/library_security.sql). Review each result set before moving on.

   - Every table in the `public` schema should show `rls_enabled = true` and `anon_has_access = false`. The four Notchbook tables are `collections`, `items`, `tags`, and `item_tags`. Their policies should list `authenticated`.
   - Both views, `library_items` and `library_tags`, should show `anon_has_access = false`.
   - Both functions, `find_library_items` and `save_library_item`, should show `anon_can_execute = false`. Their routine grants should include `authenticated` and exclude `anon` and `PUBLIC`.

4. **Import the repository in Vercel.** Once the reviewed deployment changes are on the branch you intend to release, create a Vercel account with GitHub. Choose **Add New → Project**, select the Notchbook repository, and click **Import**. Choose **Next.js** as the framework preset, keep the repository root and default build settings, and use **Node.js 24.x**. Keep your intended release branch as the **Production Branch**, typically `main`. The preparation branch `chore/vercel-deployment` has automatic Vercel deployments disabled. [Vercel Git setup](https://vercel.com/docs/git) · [Vercel Node.js versions](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions)

5. **Set the environment variables and start the first deployment.** In the import form or **Settings → Environment Variables**, add separate values by environment. In each Supabase project's **Connect** dialog, copy its **Project URL** and **Publishable key**. Use the publishable key for browser access. Leave **Automatically expose System Environment Variables** enabled so Vercel supplies `VERCEL_ENV` and `VERCEL_BRANCH_URL`.

   | Variable                               | Production                                             | Preview                                    | Development                          |
   | -------------------------------------- | ------------------------------------------------------ | ------------------------------------------ | ------------------------------------ |
   | `NEXT_PUBLIC_SUPABASE_URL`             | Project URL from `notchbook-prod`                      | Project URL from the dev project           | Project URL from the dev project     |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Publishable key from `notchbook-prod`                  | Publishable key from the dev project       | Publishable key from the dev project |
   | `NEXT_PUBLIC_SITE_URL`                 | Your site's stable HTTPS origin, with no path or query | Leave unset to use Vercel's Git Branch URL | `http://localhost:3000`              |

   Use the HTTPS domain you intend to serve in Production. If you're using a Vercel-assigned domain and the final address differs from your initial setting, correct the Production value and click **Redeploy** before testing auth. Changes to public variables take effect on the next build. For local development, put the Development values in your ignored `.env.local`. Test user variables also belong in local test configuration. [Vercel environment variables](https://vercel.com/docs/environment-variables) · [Supabase API keys](https://supabase.com/docs/guides/getting-started/api-keys)

6. **Set Supabase Auth URLs after the first deployment.** Open **Authentication → URL Configuration** in each Supabase project. The Site URL is the base address with no path. Entries under Redirect URLs include the full callback path.

   | Supabase project            | Site URL                                                           | Redirect URLs                                                                                                                                   |
   | --------------------------- | ------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------- |
   | `notchbook-prod`            | `https://<production-domain>`, exactly the Vercel Production value | `https://<production-domain>/auth/callback/confirm` and `https://<production-domain>/auth/callback/recover`                                     |
   | Dev project                 | `http://localhost:3000`                                            | `http://localhost:3000/auth/callback/confirm` and `http://localhost:3000/auth/callback/recover`                                                 |
   | Dev project, Vercel Preview | Keep the dev Site URL above                                        | `https://<preview-branch-host>/auth/callback/confirm` and `https://<preview-branch-host>/auth/callback/recover` for each preview branch you use |

   Get the preview branch host from Vercel's **Git Branch URL** for that deployment. When testing preview auth, open that same branch URL so the browser can keep the code verifier where Supabase redirects back. If you routinely create preview branches, the dev project can use `https://<vercel-project>-git-*-<scope-slug>.vercel.app/auth/callback/confirm` and `https://<vercel-project>-git-*-<scope-slug>.vercel.app/auth/callback/recover` for standard Vercel branch hostnames. Keep the production allowlist limited to the two exact production callbacks. [Supabase redirect URL rules](https://supabase.com/docs/guides/auth/redirect-urls) · [Vercel generated URLs](https://vercel.com/docs/deployments/generated-urls)

7. **Set up Auth email.** In `notchbook-prod`, enable **Allow new users to sign up**, enable the **Email** provider, and turn on **Confirm email**. Under **Authentication → Emails**, keep the **Confirm signup** and **Reset password** link targets as `{{ .ConfirmationURL }}`. Open those links in the same browser and at the same site origin where the request started. Supabase's built-in sender only sends to members of the project's organization and currently allows two messages per hour. You can use it for an initial team-only smoke test.

   Before opening signups to the public, set up an SMTP provider and verify a sender domain with it. In Supabase, open **Authentication → Emails → SMTP Settings**, enable **Custom SMTP**, and enter your provider's host, port, username, password, and verified sender email and name. Store those settings in Supabase. Turn off link tracking in the email provider so it preserves the one-time auth URLs. Test signup and recovery with an ordinary external inbox, and review **Authentication → Rate Limits**. [Supabase custom SMTP guide](https://supabase.com/docs/guides/auth/auth-smtp) · [Supabase email templates](https://supabase.com/docs/guides/auth/auth-email-templates)

8. **Smoke test the live site.** Use the stable Production origin in a fresh browser session.

   - [ ] Sign up, confirm the email, sign out if confirmation signs you in, then log in.
   - [ ] Save one command, snippet, note, link, and skill. Reload and check that all five are still there.
   - [ ] Search for a saved item. Copy a command and paste it into a safe text field to confirm the result.
   - [ ] Favorite an item and find it in Favorites. Delete an item, click **Undo**, then reload and confirm it returned.
   - [ ] Sign out, request a password reset, open the email in the requesting browser, set a new password, and log in with it.
   - [ ] Sign out again and check that opening `/app` sends you to login.
   - [ ] On a phone, open the site, sign in, and try navigation, search, and saving an item.
   - [ ] Open `/robots.txt` and `/sitemap.xml` on the live origin. Check that the sitemap lists only the landing page and that the landing page has a working social preview image.

9. **Roll back if a release breaks.** In Vercel, open the project, then **Deployments**. Find a previous healthy Production deployment, open its **⋯** menu, choose **Instant Rollback**, and confirm. Verify the live site again. If this is your first release, there may be no prior deployment to restore. Vercel rollback switches the app deployment. Supabase schema and data stay as they were, so check compatibility with any database changes before rolling back. [Vercel Instant Rollback](https://vercel.com/docs/instant-rollback)

10. **Before launch**

    - [ ] Confirm Production has the production Supabase URL and publishable key. Dev keys belong only in Preview and Development.
    - [ ] Confirm the production Site URL and both callbacks match the live origin. Preview and localhost callbacks belong only in the dev project.
    - [ ] Confirm the RLS and anonymous-access checks passed and the live smoke tests passed.
    - [ ] Verify custom SMTP with an external inbox before public signup.
    - [ ] Remove dedicated smoke-test users and their test data from the production project. Keep yopmail accounts out of production.
