# Peters — showroom and workshop website

A static website for GitHub Pages, with Supabase as the database. Visitors browse the collection and commission a piece. You edit everything from the **Studio**.

```
index.html            the page shell
css/styles.css        colours, fonts, layout (colours are at the top)
js/                   the site (no build step)
  config.js           ← paste your Supabase keys here
  content.js          every line of page text and its starting wording
assets/seed/          your existing photos (used by the starter content)
assets/options/       the collar / closure / pocket drawings
supabase/schema.sql   database tables and security rules
supabase/seed.sql     starter content: sections, items, options, textiles, 12 pieces
```

---

## 1. Put it on GitHub Pages (works straight away in demo mode)

1. Create a new repository on GitHub (for example `peters`).
2. Upload **everything in this folder**, keeping the folders as they are.
3. In the repository: **Settings → Pages → Build and deployment → Deploy from a branch → `main` / `(root)` → Save**.
4. After a minute the site is live at `https://YOUR-USERNAME.github.io/peters/`.

Until Supabase is connected, the site runs in **demo mode**. It shows the starter content, and the Studio (`…/#/studio`) lets anyone try editing. Demo changes are saved only in that one browser.

## 2. Create the Supabase project

1. At [supabase.com](https://supabase.com), create a new project. The free plan is enough.
2. Open **SQL Editor → New query**, paste all of `supabase/schema.sql`, and press **Run**.
3. Open another new query, paste all of `supabase/seed.sql`, and press **Run**.

## 3. Connect the site

1. In Supabase: **Project Settings → API**. Copy the **Project URL** and the **anon public** key.
2. Paste them into `js/config.js` and commit:
   ```js
   export const SUPABASE_URL = 'https://abcdefgh.supabase.co';
   export const SUPABASE_ANON_KEY = 'eyJhbGciOi…';
   ```
   The anon key is meant to be public. The database rules only let it read the shop and send commission requests.

## 4. Make yourself the owner

1. In Supabase: **Authentication → Users → Add user → Create new user**. Enter your email and a strong password, and tick **Auto Confirm User**.
2. In the **SQL Editor**, run this with your email:
   ```sql
   insert into owners (user_id) select id from auth.users where email = 'you@example.com';
   ```
3. Recommended: under **Authentication → Sign In / Providers → Email**, turn off **Allow new users to sign up**. Strangers couldn't edit anything anyway, but this keeps the user list clean.
4. Visit `…/#/studio` and sign in. The footer of every page also has a small **Studio** link.

---

## Editing the site

**Words and photos on the pages.** While signed in, open any page and press **Edit text on this page** (bottom right). Every editable line gets a dotted outline. Click it, type, then press **Save changes**. Photos get a **Replace photo** button. The same text is also listed in one place under **Studio → Page text**.

**Pieces (the collection).** Go to **Studio → Pieces → Post a new piece**:
- drop in photos (the first one is the cover; use the arrows to reorder)
- drop in a portrait video too, if you have one (MP4 or MOV, up to 50 MB). It plays silently on a loop with a **Sound** button, the piece page gets a tall frame to fit it, and it plays over the cover photo in the collection. Put it first to open the page with it. The cover is always the first *photo*, never the video.
- add the name, item type, story chapters and details
- tick **Published** when it's ready; until then it's a draft only you can see
- **Featured** puts it in "Recent pieces" on the home page, and **In focus** makes it the large feature
- an empty story chapter simply doesn't appear

**Commissions.** New requests appear under **Studio → Commissions** with a "new" badge. Each request shows the customer's choices, measurements, notes and inspiration photo. You can reply by email, set a status and keep private notes.

**Shop setup** (the order form) is in **Studio → Shop setup**:
- **Sections & items**
  - *Sections* are the groups on the site: Outerwear, Children, Leather & Cases, Bags. Add as many as you like.
  - *Items* are what customers can order. Each has a starting price (leave it blank for "priced on consultation"), a photo, which measurements to ask for, and which order-form steps it uses.
- **Order form options**
  - The steps of the order form: Collar, Closure, Pockets, Lining.
  - Add new steps such as *Hardware*, *Leather colour* or *Monogram*, give each option a price and an optional drawing, then tick the step on the items that need it.
  - Two options with the same "can't combine" tag can't be chosen together (that's how patch and welt pockets work).
- **Measurements**
  - The questions asked for each kind of item: adult, child and guitar case are set up already.
- **Textile archive**
  - The quilts customers can choose from. Untick **Available** once one is used.

Shop setup changes save as soon as you leave a field.

## Good to know

- **Photo sizes.** Photos are shrunk in the browser before upload. iPhone photos chosen in Safari arrive as JPEG automatically. A HEIC file on a computer needs exporting as JPEG first.
- **Storage.** The free Supabase plan includes 1 GB of file storage, roughly 2,000 to 4,000 piece photos at the sizes used here.
- **Videos.** Videos are uploaded as they are, so make them small first: aim for under 15 MB. iPhones record in HEVC ("High Efficiency"), which Chrome on Windows and Firefox often can't play; the Studio warns you before uploading one. Set **Settings → Camera → Formats → Most Compatible** before recording, or make a web copy on your computer:
  `ffmpeg -i reel.mp4 -vf scale=720:-2 -c:v libx264 -crf 28 -preset veryfast -movflags +faststart -c:a aac -b:a 96k web.mp4`
- **Videos in the site itself.** A video can also live in `assets/pieces/<piece>/` and be listed in the piece's images, like `supabase/add-valentine-jacket.sql` does. That keeps it off your Supabase bandwidth allowance.
- **Starter content.** Starter photos live in `assets/seed/`. Anything you upload goes to Supabase Storage.
- **Placeholders.** The starter text has a few `[YOUR CITY]` / `[X] weeks` placeholders. Search for `[` on each page in edit mode.
- **Notifications.** New commissions are **not emailed to you yet**. Check the Studio, or ask for the email notification to be added next.
- **Custom domain.** To use one, set it in GitHub **Settings → Pages → Custom domain**.
