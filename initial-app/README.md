# Putting shronventures.com live

This package is a complete static website: plain HTML, one stylesheet, one script, fonts, images, and one short film. It needs no database and no server code. Any web host that serves files will run it.

Allow one to two hours for the launch, most of it waiting for the domain to update. The essay subscription (Step 6) takes about another hour.

## What is in the package

```
site/                    THE WEBSITE. Upload the contents of this folder to the web root.
  index.html             Home, with the manifesto film
  programs.html          Programs
  leaders.html           For leaders: coaching, consulting, education
  founders.html          For founders and CEOs
  writing.html           Writing: lists the essays, with the subscription box
  essay-*.html           The essays
  books.html             Books
  about.html             About
  join.html              Apply / contact form
  privacy.html           Privacy notice
  404.html               Not-found page
  feed.xml               RSS feed of the essays (used for email delivery)
  favicon.ico, robots.txt, sitemap.xml
  assets/css/site.css    all styles
  assets/js/site.js      menu, film player, forms, and the settings
  assets/fonts/          the Sora typeface (self-hosted, open license)
  assets/img/            logo, photograph, book covers, film poster, share image
  assets/video/          the manifesto film (MP4, 47 seconds, about 4 MB)

source/                  What the site is built from. Needed only to add essays or change text.
  build.py               Rebuilds site/ with one command
  content/essays/        One text file per essay
  src/                   Stylesheet, script, fonts, images, film

README.md                this file
ESSAY-PLAN.md            how essays are written, published, and sent to subscribers
CONTENT-CHECKLIST.md     what Madhu still has to supply or decide
PRIVACY-APPROACH.md      notes for whoever finalizes the privacy notice
```

## Step 1. Choose a host

Any static host works. Free plans from Cloudflare Pages, Netlify, Vercel, or GitHub Pages are enough, and all of them provide HTTPS at no cost. Ordinary shared hosting with a file manager or FTP also works.

Netlify is the simplest for later updates: you can drag the `site` folder onto its dashboard to publish a new version.

## Step 2. Upload the site

1. Unzip the package.
2. Create a new site on the host.
3. Upload everything INSIDE the `site` folder, so that `index.html` sits at the top level of the web root. Do not upload the `site` folder itself as a subfolder. Do not upload the `source` folder.
4. Open the temporary address the host gives you. Confirm the home page loads with its colors, logo, photograph, and book covers, and that the film plays.

## Step 3. Connect the domain

1. In the host's settings, add the custom domain `www.shronventures.com`.
2. The host shows the DNS record to create, usually a CNAME for `www`. Create it at the company where the domain is registered.
3. Set `shronventures.com` (without www) to redirect to `https://www.shronventures.com`. Most hosts offer this when you add the domain.
4. Wait for the domain to update. This can take from a few minutes to a day.
5. Turn on HTTPS if the host has not done so automatically, and turn on "always use HTTPS".

## Step 4. Set the not-found page

If the host asks for a custom 404 page, choose `404.html`. Several hosts pick it up automatically.

## Step 5. Connect the contact form

The Apply form on `join.html` needs a form service, because a static site cannot receive submissions by itself.

1. Create a form on a service such as Formspree, Basin, or Getform, or use your host's own form handling. Set it to deliver to Madhu's mailbox.
2. The service gives you an endpoint URL. Put it in the `formEndpoint` setting (see "The settings" below).
3. Send a test message from the Apply page and confirm it arrives.

Until an endpoint is set, the form opens the visitor's own email program with the message filled in. That works, but it is less reliable.

## Step 6. Connect essay subscriptions

Visitors can subscribe on the Writing page and at the end of every essay. A newsletter service stores the addresses, asks each person to confirm, and sends the emails.

**Recommended service: Buttondown** (buttondown.com). It is built for writers, its sign-up form is plain HTML, and it can send each new essay automatically from the site's RSS feed. At the time of writing it is free up to 100 subscribers, and its paid plan, which includes automatic sending from RSS, starts at 9 US dollars a month. Check current prices before you sign up.

**Alternative: Kit** (kit.com). Its free plan covers a much larger list, but automatic sending from RSS is a paid feature. On the free plan Madhu would paste each essay into Kit and press send.

Setup, for either service:

1. Create the account in Madhu's name, with the sender name "Madhu Murty Ronanki" and a sender address on the domain, for example `essays@shronventures.com`.
2. Verify the sending domain. The service shows the DNS records to add (SPF and DKIM). This keeps the emails out of spam folders.
3. Turn on confirmed sign-up (double opt-in), so that each subscriber confirms by email.
4. Find the service's HTML sign-up form code. Copy two things from it: the form's `action` address, and the `name` of its email field.
5. Put the address in the `subscribeEndpoint` setting and the field name in `subscribeField`.
6. To send essays automatically, add the feed `https://www.shronventures.com/feed.xml` in the service's RSS-to-email settings. Choose "send each new item", and tell the service to start with essays published after today, so that the four launch essays are not all sent at once.
7. Test: subscribe with your own address on the Writing page, confirm, and check that the address appears in the service.

Until `subscribeEndpoint` is set, subscription requests arrive through the contact form service, or by email if that is not set either. Nothing is lost, but someone must add the addresses by hand.

## The settings

There are five settings, at the top of the script file:

| Setting | Current value | What to do |
| --- | --- | --- |
| `email` | `hello@shronventures.com` | Create this mailbox, or change the address. |
| `formEndpoint` | empty | Paste the form service URL (Step 5). |
| `subscribeEndpoint` | empty | Paste the newsletter form address (Step 6). |
| `subscribeField` | `email` | Change only if the newsletter service uses another field name. |
| `linkedin` | Madhu's profile | Leave as is. |

Leave `preview` set to `false`.

**Where to change them.** Change the settings in `source/src/assets/js/site.js`, then rebuild (see "Adding an essay" for the command) and upload. If you change them only in `site/assets/js/site.js`, the next rebuild will overwrite your change.

## Step 7. Test before announcing

- [ ] Every page opens from the menu, on a phone and on a computer.
- [ ] The film on the home page plays with sound, and the "Watch the film" button starts it.
- [ ] The photograph and all three book covers show.
- [ ] The Apply form delivers a test message.
- [ ] A test subscription arrives in the newsletter service and asks for confirmation.
- [ ] The email link opens a new message to the right address.
- [ ] The three "Buy" buttons on the Books page open the right store pages.
- [ ] The LinkedIn links open Madhu's profile.
- [ ] A wrong address, such as `/nothing-here`, shows the not-found page.
- [ ] `https://www.shronventures.com/feed.xml` opens and lists the essays.
- [ ] The address bar shows the padlock (HTTPS) on every page.

## Step 8. Tell search engines

1. Add the site to Google Search Console and to Bing Webmaster Tools.
2. Submit the sitemap: `https://www.shronventures.com/sitemap.xml`.

## Adding an essay

You need Python 3.8 or later. No other software or packages are required.

1. In `source/content/essays/`, copy `_template.md` and give the copy a short name in lowercase letters and hyphens, for example `who-answers-for-the-ai.md`. The name becomes the page address: `essay-who-answers-for-the-ai.html`.
2. Fill in the settings at the top of the file (title, summary, topic, date, color, link) and write the essay below them. The template shows the format.
3. From the package folder, run:

   ```
   python3 source/build.py
   ```

   This rebuilds the whole `site` folder: the new essay page, the Writing page, the home page, the feed, and the sitemap. If a file has a mistake, the command stops and says what to fix.
4. Open `site/writing.html` on your computer and check the new essay.
5. Upload the contents of `site` to the host.
6. If RSS-to-email is on (Step 6), the newsletter service sends the essay to subscribers by itself, usually within a few hours.

The newest four essays appear as cards on the Writing page and the home page. Older essays move into a dated archive list on the Writing page automatically.

## Other changes

- **Text on a page.** The page text is inside `source/build.py`, in plain HTML. Search for the words you want to change, edit them, rebuild, and upload. For a quick fix you can also edit the file in `site/` directly, but repeat the change in `source/build.py` or the next rebuild will undo it.
- **Images.** Replace the file in `source/src/assets/img/` and keep the same name: `madhu.jpg` for the photograph, and `books/firm.jpg`, `books/trust.jpg`, `books/gatf.jpg` for the covers. Rebuild and upload.
- **The film.** Replace `source/src/assets/video/shron-manifesto.mp4` and the poster image `source/src/assets/img/manifesto-poster.jpg`, keeping the names. Keep the film under about 10 MB so it starts quickly.
- **Colors.** Set once at the top of `source/src/assets/css/site.css`.
- **Testimonials.** The About page has a testimonials section that is switched off inside an HTML comment in `source/build.py` (search for "In their words"). Add real quotes with names and roles, then remove the comment markers.
- **Analytics.** The site has none. If you add any, update the privacy notice first: it says the site uses no tracking.

## What not to change

- Do not rename the HTML files. Other pages, the feed, and the sitemap link to them.
- Do not load fonts, scripts, or video players from other websites. The site is self-contained on purpose, which keeps it fast and keeps the privacy notice true.
- Do not move the film to a video site and embed it. An embedded player adds tracking. Posting the film on LinkedIn or YouTube as well is fine.
