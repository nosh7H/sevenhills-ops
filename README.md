# Seven Hills Ops

The 7H internal management site: weekly lookout, task board, timeline, money, creators, recruiting and activity.
Hosted free on **GitHub Pages**, data and logins in **Supabase**, creator numbers pulled daily by a **GitHub Action**.

```
index.html  styles.css  app.js     the website
manifest.webmanifest  sw.js        lets staff install it on their phone
config.js                          your Supabase URL + public key (step 3)
assets/                            7H marks
supabase/schema.sql                tables, security, live updates (step 2)
supabase/seed.sql                  roadmap, budget, creators to start with (step 2)
scripts/update-stats.mjs           pulls Twitch, YouTube and TikTok numbers
scripts/weekly-discord.mjs         posts the weekly lookout to Discord
.github/workflows/stats.yml        runs the stats script every hour / every morning
.github/workflows/weekly.yml       runs the Discord post every Monday 9am
```

---

## 1. Make the Supabase project (5 min)

1. Go to **supabase.com** → sign in → **New project**.
2. Name: `sevenhills-ops`. Make a strong database password and save it in your password manager. Region: **East US (North Virginia)**. Plan: Free.
3. Wait about 2 minutes for it to finish setting up.

## 2. Build the database

1. Left sidebar → **SQL Editor** → **New query**.
2. Open `supabase/schema.sql`, copy everything, paste, click **Run**. You should see "Success. No rows returned".
3. New query again → paste all of `supabase/seed.sql` → **Run**. This loads the 93 roadmap tasks, the budget, break-even settings and the 6 creators.

## 3. Turn on invite-only logins

1. **Authentication → Sign In / Providers → Email**: keep Email on. Turn **off** "Allow new users to sign up". Turn **off** "Confirm email" (invites already confirm the email).
2. **Authentication → URL Configuration**:
   - Site URL: `https://YOUR-GITHUB-NAME.github.io/sevenhills-ops/`
   - Redirect URLs: add the same address.
3. **Project Settings → API**: copy the **Project URL** and the **anon public** key into `config.js`.
   (The anon key is meant to be public. The database only lets invited staff read or write.)

## 4. Put it on GitHub Pages

1. github.com → **New repository** → name `sevenhills-ops` → Private or Public → Create.
2. Upload every file in this folder (keep the folders). Or from a terminal:
   ```
   git init && git add . && git commit -m "Seven Hills Ops"
   git branch -M main
   git remote add origin https://github.com/YOUR-GITHUB-NAME/sevenhills-ops.git
   git push -u origin main
   ```
3. Repo → **Settings → Pages** → Source: *Deploy from a branch* → Branch `main`, folder `/ (root)` → Save.
   After a minute it's live at `https://YOUR-GITHUB-NAME.github.io/sevenhills-ops/`.
   (GitHub Pages on a **private** repo needs GitHub Pro. On the free plan make the repo public: the code is public but nothing in the database is, because only invited staff can sign in.)

## 5. Invite the team

Supabase → **Authentication → Users → Add user → Send invitation**, one per staff email.
Each person gets an email, clicks it, sets a password on the site, and picks their name once (each name can only be taken once).

**Make yourself Founder (once):** after you've signed in and picked your name, run this in the Supabase SQL Editor:
```sql
update profiles set role = 'Founder' where name = 'Nosh';
```
Everyone starts as Staff. From then on you can make people Admin from the Settings tab; nobody else can change roles or site settings.
After that they sign in with email + password. "Forgot password" on the sign-in page sends a reset link.

To remove someone: Authentication → Users → delete them.

## 6. Automatic creator numbers

The daily job saves Twitch followers + average viewers and YouTube subscribers for every creator who has a username filled in.

**Twitch app (free):**
1. dev.twitch.tv → Log in with Twitch → **Your Console → Applications → Register Your Application**.
2. Name `SevenHillsOps`, OAuth Redirect URL `http://localhost`, Category *Analytics Tool*, Client type *Confidential* → Create.
3. **Manage** → copy the **Client ID**, click **New Secret** → copy the **Client Secret**.

**YouTube key (optional, free):**
console.cloud.google.com → new project → **APIs & Services → Library → YouTube Data API v3 → Enable** → **Credentials → Create credentials → API key**.

**Add the secrets to GitHub:** repo → **Settings → Secrets and variables → Actions → New repository secret**:

| Name | Value |
|---|---|
| `SUPABASE_URL` | Project URL from step 3 |
| `SUPABASE_SERVICE_KEY` | Supabase → Project Settings → API → **service_role** key (secret, never put this in config.js) |
| `TWITCH_CLIENT_ID` | from Twitch |
| `TWITCH_CLIENT_SECRET` | from Twitch |
| `YOUTUBE_API_KEY` | from Google (optional) |

**Test it now:** repo → **Actions → Creator stats → Run workflow** (leave "Save today's numbers now" ticked). Open the Creators tab and the numbers appear.

### How the numbers work
- **Every hour** the job checks who on the roster is live on Twitch and saves their viewer count.
- **Every morning at 6am** it saves each creator's follower count (from Twitch's official API) and average viewers.
  Average viewers come from TwitchTracker's 30-day figure when TwitchTracker answers; otherwise from our own hourly live checks over the last 30 days.
- Growth = today's number compared with ~30 days earlier. The chart gets a new point every day.
- **Instagram, TikTok and X (free):** add each creator's handles on their profile. Every morning the job tries the free public profile page (usually works for TikTok, sometimes for Instagram; X needs a login so it never does).
  Anything it can't read appears on **Creators → Numbers check**: one row per account with buttons that open the profile and its Social Blade page, and a box to type the follower count. Takes about a minute a week for the whole roster.
  Tip: add a recurring Monday task "Numbers check" for whoever owns creators.
- In the site, adding a creator only needs their Twitch username; the TwitchTracker and Twitch links fill in from it.

Everything here is free. GitHub's free plan includes 2,000 Action minutes a month on private repos (unlimited on public). This job uses about 1 minute a run, roughly 750 a month.

## 7. Discord

**Monday lookout (every Monday 9am):** each person's tasks for the week, anything late, roadblocks and the launch countdown, posted in your staff channel.

**Instant roadblock pings:** the moment anyone marks a task Roadblock, the channel gets a message with the task, owner and what's blocking it.

1. In Discord: your staff channel → ⚙ **Edit Channel → Integrations → Webhooks → New Webhook** → name it `7H Ops` → **Copy Webhook URL**.
2. GitHub repo → Settings → Secrets → Actions → new secret `DISCORD_WEBHOOK` = that URL.
   Optional: Settings → Secrets and variables → **Variables** → `SITE_URL` = your site address (adds a link at the bottom of the post).
3. Supabase → SQL Editor → run this once, with your URL:
   ```sql
   insert into private.config (key, value) values ('discord_webhook', 'PASTE-WEBHOOK-URL')
   on conflict (key) do update set value = excluded.value;
   ```
4. Test: GitHub → Actions → **Weekly lookout to Discord → Run workflow**. Then mark any task Roadblock on the site and watch the channel.

The webhook URL is stored only in GitHub secrets and a private database table the site can't read.

## 8. Repeating tasks

Any task can repeat every week, every 2 weeks or every month (task → Details → Repeats).
Mark it Complete and the next one appears with the next due date. Repeating tasks show a ↻.
The roadmap's recurring items (Sunday exec check-ins, monthly sales review, weekly spotlights, etc.) are already set to repeat starting after launch.

## 9. Put it on your phone

Open the site on your phone and sign in once, then:
- **iPhone (Safari):** Share button → **Add to Home Screen**.
- **Android (Chrome):** ⋮ menu → **Add to Home screen** / **Install app**.

It opens full-screen with the 7H icon, like an app.

## 10. Media kits

Every creator has a **Media kit** page (Creators → Media kit, or from their panel): their numbers, 30-day growth, average viewers, growth chart, links and a short bio you write in their profile ("Media kit bio").
**Download PDF** saves a one-page PDF to send to partners. Tip: in the print window, turn on "Background graphics" if the header prints white.

## 11. Notes

The Notes tab holds links and quick notes for the whole team. Paste a link or type a note in the bar at the top, pick an area, and tick Pin to keep it at the top. Pinned items also show on everyone's Week page. The Google Sheets, brand design system, post formats, whiteboard and brand colours are pinned to start.

## 12. Money: ledger and subscriptions

The Money tab opens on the **ledger**: everything the org owes, when it's due, and what's been paid.
- **Add payment** for any bill, stipend, prize payout or subscription. Set **Repeats** (monthly, yearly, weekly) for subscriptions; when one is marked paid, the next one is added with the next due date.
- Claude Pro ($20) and Canva Pro ($18) are already in as monthly subscriptions. Open each and set the due date to your real billing day.
- Overdue items show at the top in red and, if turned on in Settings, in the Monday Discord post along with anything due in the next two weeks.

## 13. Settings (founder and admins only)

The Settings tab turns parts of the site on or off for everyone (launch budget plan, break-even calculator, launch countdown, payments in Discord, Timeline tab, media kits, Numbers check), sets the launch date, and sets each person's role (Staff, Admin, Founder). Only Founder and Admin see it. The break-even calculator starts off, since merch runs through Fourthwall with no money up front.
