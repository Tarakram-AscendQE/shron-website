#!/usr/bin/env python3
# Builds the SHRON Ventures website. Run:  python3 source/build.py
# Reads essays from content/essays/ and assets from src/, and writes the finished site to ../site.
# Needs Python 3.8 or later and nothing else.
import os, shutil, sys, html, re, json, datetime, glob
from email.utils import format_datetime
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

ROOT = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(ROOT, "src")
CONTENT = os.path.join(ROOT, "content", "essays")
MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
COLORS = ["orange", "cobalt", "marigold", "jade"]


# ------------------------------------------------------------------ essays
# Each essay is one text file in content/essays/. See _template.md there.
def md_inline(t):
    t = html.escape(t, quote=False)
    t = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", t)
    t = re.sub(r"(?<![\*\w])\*(?!\s)(.+?)(?<!\s)\*(?![\*\w])", r"<em>\1</em>", t)
    t = re.sub(r"\[([^\]]+)\]\(([^)\s]+)\)", r'<a href="\2">\1</a>', t)
    return t


def md_blocks(text):
    out = []
    for block in re.split(r"\n\s*\n", text.strip()):
        lines = [l.rstrip() for l in block.strip().split("\n") if l.strip()]
        if not lines:
            continue
        if lines[0].startswith("## "):
            out.append("<h2>" + md_inline(lines[0][3:].strip()) + "</h2>")
            lines = lines[1:]
            if not lines:
                continue
        if all(l.lstrip().startswith("- ") for l in lines):
            out.append("<ul>" + "".join("<li>" + md_inline(l.lstrip()[2:].strip()) + "</li>" for l in lines) + "</ul>")
        elif all(l.lstrip().startswith(">") for l in lines):
            out.append("<blockquote><p>" + md_inline(" ".join(l.lstrip()[1:].strip() for l in lines)) + "</p></blockquote>")
        else:
            out.append("<p>" + md_inline(" ".join(l.strip() for l in lines)) + "</p>")
    return out


def load_essays():
    essays = []
    for path in sorted(glob.glob(os.path.join(CONTENT, "*.md"))):
        stem = os.path.splitext(os.path.basename(path))[0]
        if stem.startswith("_"):
            continue
        raw = open(path, encoding="utf-8").read().replace("\r\n", "\n")
        m = re.match(r"\s*---\n(.*?)\n---\n(.*)", raw, re.S)
        if not m:
            sys.exit(f"{path}: the file must start with a block of settings between two lines of ---")
        meta = {}
        for line in m.group(1).split("\n"):
            if ":" in line:
                k, v = line.split(":", 1)
                meta[k.strip().lower()] = v.strip()
        for need in ("title", "summary", "date"):
            if not meta.get(need):
                sys.exit(f"{path}: the setting '{need}' is missing")
        if not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", stem):
            sys.exit(f"{path}: name the file with lowercase letters, digits, and hyphens only, for example my-new-essay.md")
        try:
            date = datetime.date.fromisoformat(meta["date"])
        except ValueError:
            sys.exit(f"{path}: write the date as YEAR-MONTH-DAY, for example 2027-01-15")
        link = [x.strip() for x in meta.get("link", "programs.html | See the programs").split("|", 1)]
        if len(link) != 2:
            sys.exit(f"{path}: write the link as  page.html | Button text")
        blocks = md_blocks(m.group(2))
        words = len(re.sub(r"<[^>]+>", " ", " ".join(blocks)).split())
        essays.append(dict(slug="essay-" + stem, title=meta["title"], dek=meta["summary"], tag=meta.get("topic", "Essay"),
                           colour=meta.get("color", meta.get("colour", "")).lower(), date=date, order=int(meta.get("order", "0") or 0),
                           link=(link[0], link[1]), body="\n".join(blocks), words=words))
    essays.sort(key=lambda e: (-e["date"].toordinal(), e["order"], e["title"]))
    for i, e in enumerate(essays):
        if e["colour"] not in COLORS:
            e["colour"] = COLORS[i % 4]
    return essays


ESSAYS = load_essays()


def nice_date(d):
    return f"{MONTHS[d.month - 1]} {d.year}"
DOMAIN = "https://www.shronventures.com"

INK, PAPER, WHITE = "#0A0F1E", "#F5F6F8", "#FFFFFF"
ORANGE, MARIGOLD, COBALT, JADE = "#FF4D1A", "#FFC21A", "#2B4BFF", "#0FBF8F"
S_PATH = "M35 165H126A39 39 0 0 0 126 87H74A13 13 0 0 1 74 61H121V35H74A39 39 0 0 0 74 113H126A13 13 0 0 1 126 139H35Z"

NAV = [("programs.html", "Programs"), ("leaders.html", "For leaders"), ("founders.html", "For founders"),
       ("writing.html", "Writing"), ("books.html", "Books"), ("about.html", "About")]


def art(disc, s_col, point, a, b):
    """Hero artwork: the SHRON S, its point, and three shapes."""
    return f'''<svg viewBox="0 0 520 520" role="img" aria-label="The SHRON symbol: an S drawn as a climbing path, with a point ahead of it">
<circle cx="330" cy="170" r="168" fill="{disc}"/>
<circle class="art-pulse" cx="64" cy="482" r="26" fill="{a}"/>
<circle cx="476" cy="476" r="26" fill="none" stroke="{b}" stroke-width="12"/>
<g transform="translate(48,36) scale(3) translate(-35,-35)">
<path d="{S_PATH}" fill="{s_col}"/>
<circle class="art-point" cx="149.5" cy="48" r="15.5" fill="{point}"/>
</g>
</svg>'''


def portrait():
    return f'''<div class="portrait">
<svg viewBox="0 0 400 500" aria-hidden="true"><rect width="400" height="500" fill="{ORANGE}"/><circle cx="290" cy="150" r="130" fill="{MARIGOLD}"/><g transform="translate(70,150) scale(2.1) translate(-35,-35)"><path d="{S_PATH}" fill="{INK}"/><circle cx="149.5" cy="48" r="15.5" fill="{WHITE}"/></g></svg>
<img src="assets/img/madhu.jpg" alt="Madhu Murty Ronanki" onerror="this.remove()">
</div>'''


BOOKS = {
    "firm": dict(title="The Firm That Deserves to Exist", sub="Why IT Services Must Reinvent Value in the Age of AI",
                 meta="182 pages · White Falcon Publishing · 2026",
                 blurb="A services firm can look healthy long after it has started to weaken. Clients still buy. Revenue still arrives. This book tells the story of that moment. It asks what a firm must stop defending, and what it must rebuild, as AI changes what clients value.",
                 links=[("Buy from White Falcon", "https://store.whitefalconpublishing.com/products/the-firm-that-deserves-to-exist-why-it-services-must-reinvent-value-in-the-age-of-ai")]),
    "trust": dict(title="Trust at Scale", sub="How Enterprises Build, Govern, and Operationalize AI",
                  meta="380 pages · Notion Press · 2026",
                  blurb="Trust without scale is containment. Scale without trust is fragility. This is a guide for boards and executives on what an organization must become to use AI well. It covers strategy, governance, operating model, security, adoption, and measurement.",
                  links=[("Buy from Notion Press", "https://notionpress.com/in/read/trust-at-scale"), ("Amazon", "https://www.amazon.in/dp/B0HCZT9339")]),
    "gatf": dict(title="Generative AI Testing Foundations", sub="A Structured Method for Testing, Evaluating, and Governing Generative AI Systems",
                 meta="262 pages · Notion Press · 2026",
                 blurb="A generative AI system can give different answers to the same question, and some of them are confidently wrong. Traditional testing was not built for that. This book sets out a structured method: seven trust attributes, a loop from risk to evidence, and decision gates, applied to four worked examples.",
                 links=[("Buy from Notion Press", "https://notionpress.com/in/read/generative-ai-testing-foundations"), ("Kindle", "https://www.amazon.in/Generative-Testing-Foundations-Structured-Evaluating-ebook/dp/B0HH3W8H8S")]),
}


def cover(key):
    b = BOOKS[key]
    return f'''<div class="cover cover--{key}">
<div class="cover__fallback"><i></i><strong>{b["title"]}</strong><span>Madhu Murty Ronanki</span></div>
<img src="assets/img/books/{key}.jpg" alt="Cover of {b["title"]}" loading="lazy" decoding="async" onerror="this.remove()">
</div>'''


def arrow():
    return '<span class="arrow" aria-hidden="true">&rarr;</span>'


def header(active):
    current = ' aria-current="page"'
    links = "".join(
        f'<a href="{href}"{current if (href == active or (href == "writing.html" and active.startswith("essay-"))) else ""}>{label}</a>' for href, label in NAV)
    return f'''<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
<div class="wrap nav">
<a class="nav__logo" href="index.html" aria-label="SHRON Ventures, home"><img src="assets/img/logo-wordmark.svg" alt="SHRON" width="163" height="28"></a>
<button class="nav__toggle" type="button" aria-expanded="false" aria-controls="nav-links" aria-label="Menu"><span></span></button>
<nav class="nav__links" id="nav-links" aria-label="Main">{links}<a class="btn" href="join.html">Apply</a></nav>
</div>
</header>'''


FOOTER = f'''<footer class="site-footer">
<div class="wrap">
<div class="footer__grid">
<div class="footer__col stack">
<a class="footer__logo" href="index.html" aria-label="SHRON Ventures, home"><img src="assets/img/logo-primary-reversed.svg" alt="SHRON Ventures" width="210" height="60"></a>
<p class="footer__tag">Grow into it.</p>
<p class="muted" style="max-width: 36ch">Executive coaching, consulting, and professional education.</p>
</div>
<div class="footer__col">
<h2>Explore</h2>
<ul>{"".join(f'<li><a href="{h}">{l}</a></li>' for h, l in NAV)}</ul>
</div>
<div class="footer__col">
<h2>Contact</h2>
<ul>
<li><a href="join.html">Apply or get in touch</a></li>
<li><a data-email href="mailto:hello@shronventures.com">hello@shronventures.com</a></li>
<li><a data-linkedin href="https://www.linkedin.com/in/mmronanki/" rel="me noopener">LinkedIn</a></li>
<li><a href="writing.html#subscribe">Subscribe to essays</a></li>
</ul>
</div>
</div>
<div class="footer__base"><span>&copy; <span data-year>2026</span> SHRON Ventures LLP, Hyderabad, India</span><span><a href="privacy.html" style="color: inherit">Privacy notice</a></span></div>
</div>
</footer>'''

HOT = ""

SEARCH_META = {}


def page(fname, title, desc, body, preview, has_form=False, extra_head="", og_type="website"):
    canonical = DOMAIN + ("/" if fname == "index.html" else "/" + fname)
    search = ""
    hot = HOT if (preview and has_form) else ""
    noindex = '\n<meta name="robots" content="noindex">' if fname == "404.html" else ""
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>{search}{noindex}
<meta name="description" content="{html.escape(desc, quote=True)}">
<link rel="canonical" href="{canonical}">
<meta property="og:type" content="{og_type}">
<meta property="og:title" content="{html.escape(title, quote=True)}">
<meta property="og:description" content="{html.escape(desc, quote=True)}">
<meta property="og:url" content="{canonical}">
<meta property="og:image" content="{DOMAIN}/assets/img/og.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="{INK}">
<link rel="icon" href="favicon.ico" sizes="48x48">
<link rel="icon" href="assets/img/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="assets/img/apple-touch-icon.png">
<link rel="preload" href="assets/fonts/sora-700.woff2" as="font" type="font/woff2" crossorigin>
<link rel="alternate" type="application/rss+xml" title="SHRON Ventures essays" href="feed.xml">
<link rel="stylesheet" href="assets/css/site.css">{extra_head}
</head>
<body>
{header(fname)}
<main id="main">
{body}
</main>
{FOOTER}
<script src="assets/js/site.js"></script>
{hot}
</body>
</html>
'''


# ------------------------------------------------------------------ pages
def creds():
    items = ["Co-founder of TalentSprint, now part of Accenture", "Co-founder and President of TenXLabs",
             "Led Accenture's testing practice in India", "Leadership roles at Virtusa and Infor",
             "Author of three books", "Four decades in engineering and leadership"]
    return '<section class="creds" aria-label="Career record"><div class="wrap"><ul class="creds__list">' + "".join(f"<li>{i}</li>" for i in items) + "</ul></div></section>"


def skills():
    items = ["Build an AI system first", "Explain how AI systems fail", "Set risk thresholds", "Read the data",
             "Design evaluations and test data", "Check the grader", "Report numbers you can defend",
             "Use AI as a test partner", "Test retrieval"]
    return f'''<section class="band band--tight band--marigold">
<div class="wrap attrs">
<p class="eyebrow">What you practice in The AI Quality Engineer</p>
<ul class="attrs__list">{"".join(f"<li>{i}</li>" for i in items)}</ul>
</div>
</section>'''


def program_cards():
    return f'''<div class="grid grid--3">
<article class="card reveal"><span class="tag tag--marigold">For practitioners</span><h3>The AI Quality Engineer</h3><p class="muted">A hands-on program in testing generative and agentic AI systems, for experienced test and quality engineers.</p><a class="link-arrow" href="programs.html#ai-quality-engineer">See the program {arrow()}</a></article>
<article class="card reveal"><span class="tag tag--cobalt">For leaders</span><h3>Leading Quality in the Age of AI</h3><p class="muted">How to organize, staff, and measure quality when AI does more of the work.</p><a class="link-arrow" href="programs.html#leading-quality">See the program {arrow()}</a></article>
<article class="card reveal"><span class="tag tag--jade">For founders and CEOs</span><h3>The Firm That Deserves to Exist</h3><p class="muted">A working group for founders on value, pricing, and capability as AI changes services.</p><a class="link-arrow" href="programs.html#founders-program">See the program {arrow()}</a></article>
</div>'''


def essay_minutes(e):
    return max(2, round(e["words"] / 200))


def subscribe_form(uid, button="Subscribe"):
    return f"""<form class="inline-form" data-subscribe novalidate>
<label class="vh" for="sub-email-{uid}">Email address</label>
<input id="sub-email-{uid}" name="email" type="email" autocomplete="email" placeholder="Your email address" required>
<button class="btn" type="submit">{button} {arrow()}</button>
<p class="form__status" role="status" aria-live="polite" style="flex-basis: 100%"></p>
</form>"""


def essay_cards(limit=None):
    white_tag = {"cobalt": " tag--white"}
    return "".join(
        f'<a class="door door--{e["colour"]} reveal" href="{e["slug"]}.html" style="min-height: 300px"><span class="tag{white_tag.get(e["colour"], "")}">{e["tag"]}</span><h3>{e["title"]}</h3><p>{e["dek"]}</p><span class="door__go" aria-hidden="true">&rarr;</span></a>'
        for e in ESSAYS[:limit])


def essay_head(e):
    data = {"@context": "https://schema.org", "@type": "Article", "headline": e["title"], "description": e["dek"],
            "datePublished": e["date"].isoformat(), "inLanguage": "en",
            "author": {"@type": "Person", "@id": DOMAIN + "/#madhu", "name": "Madhu Murty Ronanki", "url": DOMAIN + "/about.html"},
            "publisher": {"@id": DOMAIN + "/#org"}, "mainEntityOfPage": f'{DOMAIN}/{e["slug"]}.html',
            "image": DOMAIN + "/assets/img/og.png"}
    return f'\n<meta property="article:published_time" content="{e["date"].isoformat()}">\n<script type="application/ld+json">{json.dumps(data, ensure_ascii=False)}</script>'


def essay_page(e):
    others = "".join(f'<li><a class="link-arrow" href="{o["slug"]}.html">{o["title"]} {arrow()}</a></li>' for o in [o for o in ESSAYS if o["slug"] != e["slug"]][:4])
    return f"""<article>
<section class="band hero hero--solo">
<div class="wrap">
<div class="hero__copy">
<p class="eyebrow">Essay &middot; {e["tag"]}</p>
<h1>{e["title"]}</h1>
<p class="lead lead--wide">{e["dek"]}</p>
<p class="muted">Madhu Murty Ronanki &middot; <time datetime="{e["date"].isoformat()}">{nice_date(e["date"])}</time> &middot; {essay_minutes(e)} minute read</p>
</div>
</div>
</section>
<section class="band band--white">
<div class="wrap">
<div class="prose essay">
{e["body"]}
<p class="essay__next"><a class="btn" href="{e["link"][0]}">{e["link"][1]} {arrow()}</a></p>
</div>
</div>
</section>
</article>

<section class="band band--marigold band--tight">
<div class="wrap split">
<div class="stack reveal"><p class="eyebrow">Subscribe</p><h2>Get the next essay by email.</h2></div>
<div class="stack reveal">
<p class="lead lead--wide">One email for each new essay. Nothing else. You can unsubscribe at any time.</p>
{subscribe_form("essay")}
<p style="font-size: 0.92rem">Your email is used only to send new essays. See the <a href="privacy.html" style="color: inherit">privacy notice</a>.</p>
</div>
</div>
</section>

<section class="band">
<div class="wrap split split--top">
<div class="stack"><p class="eyebrow">More essays</p><h2>Keep reading.</h2></div>
<ul class="stack">{others}<li><a class="link-arrow" href="writing.html">All writing {arrow()}</a></li></ul>
</div>
</section>"""


def film():
    return f"""<section class="band band--white" id="film">
<div class="wrap">
<div class="section-head reveal"><p class="eyebrow">The SHRON manifesto</p><h2>Nobody sends a manual.</h2><p class="lead lead--wide muted">A 47-second film on why this firm exists.</p></div>
<figure class="film reveal">
<video class="film__video" controls playsinline preload="none" poster="assets/img/manifesto-poster.jpg" width="1920" height="1080" aria-label="The SHRON Ventures manifesto, a 47-second film">
<source src="assets/video/shron-manifesto.mp4" type="video/mp4">
<a href="assets/video/shron-manifesto.mp4">Download the film (MP4, 4 MB)</a>
</video>
<button class="film__play" type="button" aria-label="Play the film, 47 seconds" hidden><span class="film__pill"><span class="film__icon" aria-hidden="true"></span><span class="film__label">Play the film</span><span class="film__len">0:47</span></span></button>
</figure>
<details class="film__words reveal">
<summary>Read the film in words</summary>
<div class="prose">
<p>Sooner or later, the job gets bigger than the one you were hired for.</p>
<p>The engineer was hired to test software, and is now asked to vouch for AI. The manager was hired to run delivery, and is now asked to lead across continents. The center was built to execute, and is now asked to own the result. The company bought the technology, and is now asked to answer for it.</p>
<p>Nobody sends a manual. The title changes: Lead, Senior Manager, Director, Chief. The capability does not come with it. It gets built. Slowly. On purpose.</p>
<p>SHRON Ventures is led by Madhu Murty Ronanki, Founder and Principal Advisor. He brings four decades in engineering and leadership. He co-founded TalentSprint and TenXLabs, and he has written three books.</p>
<p>There are three ways in. Coaching for the leader. Consulting for the organization. Education for the people who will carry it.</p>
<p><strong>Grow into it.</strong></p>
</div>
</details>
</div>
</section>"""


def ways_in():
    return f"""<section class="band">
<div class="wrap">
<div class="section-head reveal"><p class="eyebrow">Three ways in</p><h2>Choose where to start.</h2></div>
<div class="grid grid--3">
<a class="door door--marigold reveal" href="leaders.html#coaching"><span class="tag">For the leader</span><h3>Coaching</h3><p>One-to-one work with a leader whose role has grown: a wider scope, a global team, or accountability for AI.</p><span class="door__go" aria-hidden="true">&rarr;</span></a>
<a class="door door--cobalt reveal" href="leaders.html#consulting"><span class="tag tag--white">For the organization</span><h3>Consulting</h3><p>Advisory work with a leadership team on engineering, quality, and enterprise AI. I advise. I do not supply delivery teams.</p><span class="door__go" aria-hidden="true">&rarr;</span></a>
<a class="door door--jade reveal" href="programs.html"><span class="tag">For the people who will carry it</span><h3>Education</h3><p>Live cohort programs that build skill through practice. The first is The AI Quality Engineer.</p><span class="door__go" aria-hidden="true">&rarr;</span></a>
</div>
<p class="reveal" style="margin-top: 32px">Do you run a services firm? <a class="link-arrow" href="founders.html">See coaching for founders and CEOs {arrow()}</a></p>
</div>
</section>"""


def privacy():
    return f"""<section class="band hero hero--solo">
<div class="wrap">
<div class="hero__copy">
<p class="eyebrow">Privacy notice</p>
<h1>What this website collects, and why.</h1>
<p class="lead lead--wide">In short: only what you choose to send, used only to reply to you or to send what you asked for.</p>
<p class="muted">Last updated: December 2026</p>
</div>
</div>
</section>
<section class="band band--white">
<div class="wrap">
<div class="prose essay">
<h2>Who is responsible</h2>
<p>This website is run by SHRON Ventures LLP, Hyderabad, India. For any question about your personal information, write to <a data-email href="mailto:hello@shronventures.com">hello@shronventures.com</a>.</p>
<h2>What is collected</h2>
<p><strong>Messages and applications.</strong> When you use the form on the Apply page, you send your name, email address, role, organization, country and time zone, your area of interest, and your message.</p>
<p><strong>Essay subscriptions.</strong> When you subscribe to essays, you send your email address.</p>
<p><strong>Technical records.</strong> The company that hosts this website keeps standard server records, such as IP address, browser type, and the time of a visit, to keep the site secure and working.</p>
<p>This website does not use advertising cookies, tracking cookies, or analytics that identify you.</p>
<h2>How it is used</h2>
<p>Your information is used only for the purpose you gave it. That means replying to your message, considering your application or waitlist request, and arranging a program, advisory work, coaching, or a speaking engagement. If you subscribed, it also means sending you essays.</p>
<p>It is not sold. It is not used for advertising. It is not passed to other organizations for their own use.</p>
<h2>The legal basis</h2>
<p>Where the law requires a legal basis, there are two. The first is that you asked for something, and your information is needed to respond. The second is your consent, which you give when you subscribe to essays. You can withdraw consent at any time.</p>
<h2>Who else handles it</h2>
<p>A small number of service providers process information on behalf of SHRON Ventures. They are the website host, the form service that delivers your message, the newsletter service that sends essays, and the email service. They may use it only to provide that service. Some of them may store information outside your country, including in India and the United States.</p>
<h2>How long it is kept</h2>
<p>Messages and applications are kept for up to 24 months after the last contact, and then deleted. If you join a program or begin advisory work, the records needed for that work, and for tax and legal duties, are kept for as long as the law requires. Subscription emails are kept until you unsubscribe.</p>
<h2>Your choices and rights</h2>
<p>You can ask to see the information held about you, to correct it, or to delete it. You can unsubscribe from essays at any time. Depending on where you live, you may have further rights. These come from laws such as the GDPR in Europe and the United Kingdom, the Digital Personal Data Protection Act in India, and state privacy laws in the United States. They include the right to complain to your data protection authority.</p>
<p>To use any of these rights, write to <a data-email href="mailto:hello@shronventures.com">hello@shronventures.com</a>. You will receive a reply within 30 days.</p>
<h2>Children</h2>
<p>This website and its programs are for working professionals. They are not intended for anyone under 18.</p>
<h2>Changes to this notice</h2>
<p>If this notice changes, the new version will be published on this page with a new date.</p>
</div>
</div>
</section>"""


def cta_band(h, p, primary=("join.html", "Write to me"), secondary=("programs.html", "See the programs")):
    return f'''<section class="band band--ink on-dark">
<div class="wrap stack stack--lg">
<h2 style="max-width: 20ch">{h}</h2>
<p class="lead lead--wide">{p}</p>
<div class="btn-row"><a class="btn btn--orange" href="{primary[0]}">{primary[1]} {arrow()}</a><a class="btn btn--light btn--ghost" href="{secondary[0]}">{secondary[1]}</a></div>
</div>
</section>'''


def home():
    books = "".join(
        f'<a class="book-card reveal" href="books.html#{k}">{cover(k)}<div><h3>{BOOKS[k]["title"]}</h3><p class="muted">{BOOKS[k]["sub"]}</p></div></a>'
        for k in ("firm", "trust", "gatf"))
    return f'''<section class="band band--orange hero hero--long">
<div class="wrap hero__grid">
<div class="hero__copy">
<p class="eyebrow">SHRON Ventures</p>
<h1>Sooner or later, the job gets bigger than the one you were hired for.</h1>
<p class="lead">AI is expanding what engineers, leaders, and organizations must answer for. SHRON Ventures helps them build the capability to do it, through executive coaching, consulting, and professional education.</p>
<div class="btn-row"><a class="btn" href="programs.html">Explore the programs {arrow()}</a><a class="btn btn--ghost" href="#film" data-play-film>Watch the film (47 sec)</a></div>
</div>
<div class="hero__art">{art(MARIGOLD, INK, WHITE, COBALT, WHITE)}</div>
</div>
</section>
{creds()}

{film()}

{ways_in()}

<section class="band band--white">
<div class="wrap">
<div class="section-head reveal"><p class="eyebrow">Programs</p><h2>Three programs. Each one is built on practice.</h2><p class="lead lead--wide muted">Every program is live, online, and taught in English to a small group. You learn by doing the work, not by watching slides.</p></div>
{program_cards()}
<p style="margin-top: 36px"><a class="btn" href="programs.html">All programs {arrow()}</a></p>
</div>
</section>
{skills()}

<section class="band">
<div class="wrap split">
<div class="reveal">{portrait()}</div>
<div class="stack stack--lg reveal">
<p class="eyebrow">Led by Madhu Murty Ronanki</p>
<h2>I teach what I have practiced.</h2>
<div class="prose">
<p>I am the Founder and Principal Advisor of SHRON Ventures. I have worked in software engineering and leadership for four decades.</p>
<p>I led Accenture's testing practice in India and held leadership roles at Virtusa and Infor. I co-founded TalentSprint, a technology education company that is now part of Accenture, and TenXLabs, a software testing lab.</p>
<p>I have written three books. Today I coach, advise, teach, and write through my own firm.</p>
</div>
<a class="link-arrow" href="about.html">Read my story {arrow()}</a>
</div>
</div>
</section>

<section class="band band--white">
<div class="wrap">
<div class="section-head reveal"><p class="eyebrow">Books</p><h2>Three books: on value, on trust, and on proof.</h2></div>
<div class="grid grid--3">{books}</div>
</div>
</section>

<section class="band band--cobalt">
<div class="wrap split">
<div class="stack stack--lg reveal">
<p class="eyebrow">Free monthly session</p>
<h2>Bring a real problem. Leave with a next step.</h2>
</div>
<div class="stack reveal">
<p class="lead lead--wide">Once a month I hold a free, live online session for practitioners. There are no slides and nothing to buy.</p>
<a class="btn btn--light" href="join.html?interest=open-session">Get the next date {arrow()}</a>
</div>
</div>
</section>

<section class="band">
<div class="wrap">
<div class="section-head reveal"><p class="eyebrow">Writing</p><h2>Essays on strategy, advice, and the craft of quality.</h2></div>
<div class="grid grid--4">{essay_cards(4)}</div>
</div>
</section>

{cta_band("Not sure where to start? Write to me.", "Tell me about your work and what you want to change. I reply to every message myself.")}'''


def programs():
    def prog(pid, num, colour, tag, title, who, body, learn, leave, book, interest):
        return f'''<article class="panel panel--{colour} reveal" id="{pid}">
<div class="stack">
<span class="panel__num" aria-hidden="true">{num}</span>
<span class="tag{' tag--white' if colour in ('cobalt', 'ink') else ''}">{tag}</span>
<h3>{title}</h3>
<p class="panel__sub">{who}</p>
</div>
<div class="stack">
<p>{body}</p>
<p><strong>What you will learn</strong></p>
<ul class="ticks">{"".join(f"<li>{x}</li>" for x in learn)}</ul>
<p><strong>What you will leave with:</strong> {leave}</p>
<p class="note">{book} Dates and fee are announced with each cohort.</p>
<a class="btn{' btn--light' if colour in ('cobalt', 'ink') else ''}" href="join.html?interest={interest}">Join the waitlist {arrow()}</a>
</div>
</article>'''

    p1 = prog("ai-quality-engineer", "01", "marigold", "For practitioners", "The AI Quality Engineer",
              "For experienced testers, quality engineers, and test leads who now work with generative and agentic AI systems.",
              "A generative AI system can give different answers to the same question, and some of those answers are wrong. Traditional testing was not designed for such systems. This program is. In ten modules you build a small AI system, learn how such systems fail, and practice every step from test strategy to a release decision you can defend.",
              ["Build a small AI system yourself, so you know where to look when one fails",
               "How AI systems fail, and why a passing test can mislead",
               "Setting risk thresholds and writing the test strategy",
               "Reading logs and data before you measure anything",
               "Designing evaluations and test data",
               "Building automated graders, and checking them before you trust them",
               "Reporting numbers you can defend",
               "Using AI as a test partner, and checking its work",
               "Testing retrieval, and finding the real cause of a wrong answer"],
              "practiced skills across the full testing cycle for AI systems, and a field guide chapter for every module.",
              "Each module has a live workshop, a hands-on lab, and a practice task.", "ai-quality-engineer")
    p2 = prog("leading-quality", "02", "cobalt", "For leaders", "Leading Quality in the Age of AI",
              "For heads of quality, engineering managers, and leaders of technology centers.",
              "As AI writes, tests, and releases more software, a quality organization needs a new design, not a new name. In this program you create that design with peers who face the same problem.",
              ["What quality means when AI does more of the building",
               "Operating model: the roles, skills, and measures that still matter",
               "Governance that builds trust without slowing delivery",
               "How to lead people through a change that affects their work and their sense of worth"],
              "a one-page operating model for your organization and a plan for your first ninety days.",
              "Draws on my book <em>Trust at Scale</em>.", "leading-quality")
    p3 = prog("founders-program", "03", "jade", "For founders and CEOs", "The Firm That Deserves to Exist",
              "A working group for founders and CEOs of IT services and engineering firms.",
              "A business model can look successful while it is starting to fail. In this group, a small number of founders work on one question: what will clients pay us for next?",
              ["Where AI is reducing the value of what you sell, and how fast",
               "What to stop defending",
               "How to price outcomes instead of effort",
               "Which capabilities clients cannot get from a tool"],
              "a clear statement of your firm's future value and the first three actions to take.",
              "Based on my book of the same name.", "founders-program")
    return f'''<section class="band band--cobalt hero">
<div class="wrap hero__grid">
<div class="hero__copy">
<p class="eyebrow">Programs</p>
<h1>Programs built on practice, not lectures.</h1>
<p class="lead">Live online. Small groups. Taught in English. You learn by doing the work: in labs, on real cases, and on decisions from your own job.</p>
<div class="btn-row"><a class="btn btn--light" href="join.html">Join the waitlist {arrow()}</a></div>
</div>
<div class="hero__art">{art(MARIGOLD, WHITE, ORANGE, JADE, WHITE)}</div>
</div>
</section>

<section class="band">
<div class="wrap">
<div class="section-head reveal"><p class="eyebrow">How a program works</p><h2>Apply, learn, practice.</h2></div>
<div class="grid grid--3 steps">
<div class="step reveal"><h3>Apply</h3><p class="muted">Tell me about your work and what you want to change. I review every application.</p></div>
<div class="step reveal"><h3>Learn</h3><p class="muted">Join live online sessions with a small group. Each session is a workshop, not a lecture.</p></div>
<div class="step reveal"><h3>Practice</h3><p class="muted">Work through labs and tasks between sessions, and finish with skills you have used, not only heard about.</p></div>
</div>
<dl class="facts reveal">
<div><dt>Format</dt><dd>Live online</dd></div>
<div><dt>Language</dt><dd>English</dd></div>
<div><dt>Group size</dt><dd>Small cohort</dd></div>
<div><dt>Dates and fee</dt><dd>Announced with each cohort</dd></div>
</dl>
</div>
</section>

<section class="band band--white">
<div class="wrap">
<div class="section-head reveal"><p class="eyebrow">The programs</p><h2>Choose the program that fits your role.</h2></div>
{p1}
{p2}
{p3}
</div>
</section>

<section class="band band--ink on-dark">
<div class="wrap split">
<div class="stack stack--lg reveal"><p class="eyebrow">For organizations</p><h2>Run a program for your own team.</h2></div>
<div class="stack reveal">
<p class="lead lead--wide">Any program can be delivered privately and adapted to your systems and context. This suits organizations that want to develop a group of leaders or practitioners together.</p>
<a class="btn btn--orange" href="join.html?interest=private-program">Ask about a private program {arrow()}</a>
</div>
</div>
</section>

<section class="band">
<div class="wrap grid grid--2">
<div class="card reveal"><span class="tag tag--orange">Free</span><h3>Monthly open session</h3><p class="muted">Once a month I hold a free, live online session for practitioners. Bring a real problem from your work. There are no slides and nothing to buy.</p><a class="link-arrow" href="join.html?interest=open-session">Get the next date {arrow()}</a></div>
<div class="card reveal"><span class="tag tag--jade">Scholarship</span><h3>One scholarship place in every cohort</h3><p class="muted">Each cohort reserves one place for someone who cannot afford the fee. Tell me in your application.</p><a class="link-arrow" href="join.html">Apply {arrow()}</a></div>
</div>
</section>

<section class="band band--white">
<div class="wrap split split--top">
<div class="stack reveal"><p class="eyebrow">Questions</p><h2>Before you apply</h2></div>
<div class="faq reveal">
<details><summary>Who teaches the programs?</summary><p>I do. I lead every program, and some sessions have a second instructor.</p></details>
<details><summary>Are the sessions live?</summary><p>Yes. Sessions are live and online. The schedule is announced with each cohort.</p></details>
<details><summary>Which language are the programs in?</summary><p>English.</p></details>
<details><summary>Where are you based?</summary><p>I am based in Hyderabad, India. Participants can join from any country.</p></details>
<details><summary>Can my company enroll a group?</summary><p>Yes. A group can join an open cohort, or I can run a program privately for your team.</p></details>
<details><summary>How do I apply?</summary><p>Complete the form on the Apply page. Tell me about your work and which program interests you. I will reply to you directly.</p></details>
</div>
</div>
</section>

{cta_band("Be the first to know when a cohort opens.", "Join the waitlist for the program you want. I will write to you when dates and fees are confirmed.", primary=("join.html", "Join the waitlist"), secondary=("books.html", "Read the books first"))}'''


def leaders():
    return f'''<section class="band band--ink on-dark hero hero--long">
<div class="wrap hero__grid">
<div class="hero__copy">
<p class="eyebrow">For leaders</p>
<h1>You were hired to run delivery. Now you are asked to own the result.</h1>
<p class="lead">I coach and advise heads of engineering, quality, and global capability centers as their responsibility grows: wider scope, teams across continents, and accountability for AI.</p>
<div class="btn-row"><a class="btn btn--orange" href="join.html?interest=advisory">Start a conversation {arrow()}</a></div>
</div>
<div class="hero__art">{art(COBALT, WHITE, MARIGOLD, ORANGE, MARIGOLD)}</div>
</div>
</section>

<section class="band band--cobalt">
<div class="wrap">
<div class="section-head reveal"><p class="eyebrow">Questions leaders ask me</p><h2>Five questions I hear most often.</h2></div>
<ul class="questions reveal">
<li>What should quality engineering look like when AI writes much of the code?</li>
<li>Which roles should we develop, which should we phase out, and how do we treat people fairly as we do it?</li>
<li>How do we show the business evidence of quality, not just activity?</li>
<li>How do we govern the use of AI in delivery without slowing delivery down?</li>
<li>Who are our next leaders, and are they ready for a larger role?</li>
</ul>
</div>
</section>

<section class="band">
<div class="wrap">
<div class="section-head reveal"><p class="eyebrow">How I work with leaders</p><h2>Three ways in.</h2></div>
<div class="grid grid--3">
<article class="card reveal" id="coaching"><span class="card__num">01</span><h3>Coaching</h3><p class="muted">For the leader. One-to-one sessions for someone in a larger role than before: global responsibility, a bigger organization, or accountability for AI. You get a candid view, in confidence.</p><a class="link-arrow" href="join.html?interest=executive-coaching">Ask about coaching {arrow()}</a></article>
<article class="card reveal" id="consulting"><span class="card__num">02</span><h3>Consulting</h3><p class="muted">For the organization. Advisory work with you and your leadership team on engineering and quality strategy, operating model, and the governance of AI. I bring experience and an outside view. You make the decisions.</p><a class="link-arrow" href="join.html?interest=advisory">Ask about consulting {arrow()}</a></article>
<article class="card reveal" id="education"><span class="card__num">03</span><h3>Education</h3><p class="muted">For the people who will carry it. Private programs for your next leaders and engineers, built around your systems. Executive briefings on how to build, govern, and scale AI, based on my book <em>Trust at Scale</em>.</p><a class="link-arrow" href="join.html?interest=private-program">Ask about a private program {arrow()}</a></article>
</div>
</div>
</section>

<section class="band band--white">
<div class="wrap split">
<div class="stack stack--lg reveal"><p class="eyebrow">Global capability centers</p><h2>For centers moving from delivery to ownership.</h2></div>
<div class="stack reveal"><p class="lead lead--wide muted">Many global capability centers (GCCs) now own products and outcomes, not only tasks. That shift changes what a center's quality organization must be able to do. This is the transition I help GCC leaders plan.</p></div>
</div>
</section>

<section class="band band--marigold">
<div class="wrap split">
<div class="stack stack--lg reveal"><p class="eyebrow">Independent advice</p><h2>I do not sell delivery teams or tools.</h2></div>
<div class="stack reveal"><p class="lead lead--wide">I coach, advise, and teach. My recommendations do not lead to a larger contract for me. You get a candid view with nothing to sell behind it.</p><a class="link-arrow" href="about.html">About me {arrow()}</a></div>
</div>
</section>

<section class="band band--white">
<div class="wrap">
<div class="section-head reveal"><p class="eyebrow">For your teams</p><h2>Programs your people can join.</h2></div>
{program_cards()}
</div>
</section>

{cta_band("Start with one conversation.", "Tell me about your organization and what is changing.", primary=("join.html?interest=advisory", "Start a conversation"))}'''


def founders():
    return f'''<section class="band band--marigold hero">
<div class="wrap hero__grid">
<div class="hero__copy">
<p class="eyebrow">For founders and CEOs</p>
<h1>Build the firm that deserves to exist.</h1>
<p class="lead">AI is changing what clients will pay a services firm for. Strong revenue can hide that change for a while. I coach a small number of founders and CEOs each year as they decide what to build next.</p>
<div class="btn-row"><a class="btn" href="join.html?interest=coaching">Apply for coaching {arrow()}</a></div>
</div>
<div class="hero__art">{art(ORANGE, INK, WHITE, COBALT, INK)}</div>
</div>
</section>

<section class="band">
<div class="wrap">
<div class="section-head reveal"><p class="eyebrow">What we work on</p><h2>Four subjects a founder cannot delegate.</h2></div>
<div class="grid grid--4">
<article class="card reveal"><span class="card__num">01</span><h3>Value</h3><p class="muted">What clients really pay you for, and which parts of it AI is making cheaper.</p></article>
<article class="card reveal"><span class="card__num">02</span><h3>Capability</h3><p class="muted">What your firm can do that a client cannot get from a tool.</p></article>
<article class="card reveal"><span class="card__num">03</span><h3>People</h3><p class="muted">How to lead your team through change and keep their trust.</p></article>
<article class="card reveal"><span class="card__num">04</span><h3>You</h3><p class="muted">The decisions only you can make, and a confidential place to think them through.</p></article>
</div>
</div>
</section>

<section class="band band--ink on-dark">
<div class="wrap split">
<div class="stack stack--lg reveal"><p class="eyebrow">How coaching works</p><h2>A small number of founders. Full attention for each.</h2></div>
<div class="stack reveal">
<ul class="ticks">
<li>Regular one-to-one sessions, online or in person</li>
<li>A candid review of your numbers, your people, and your plans</li>
<li>Time between sessions when an urgent decision comes up</li>
</ul>
<p class="muted">I have co-founded and built firms, including TalentSprint and TenXLabs, and I have led large practices inside global companies. I will tell you what I see, including what is hard to hear.</p>
</div>
</div>
</section>

<section class="band band--white">
<div class="wrap book reveal">
{cover("firm")}
<div class="stack">
<p class="eyebrow">The book behind the coaching</p>
<h2>{BOOKS["firm"]["title"]}</h2>
<p class="h3 muted">{BOOKS["firm"]["sub"]}</p>
<p style="max-width: 58ch">{BOOKS["firm"]["blurb"]}</p>
<div class="btn-row"><a class="btn" href="{BOOKS["firm"]["links"][0][1]}" rel="noopener">Buy the book {arrow()}</a><a class="btn btn--ghost" href="programs.html#founders-program">The founders' program</a></div>
</div>
</div>
</section>

{cta_band("If this question is on your mind, we should talk.", "Tell me about your firm and the decision you face. Places are limited.", primary=("join.html?interest=coaching", "Apply for coaching"), secondary=("programs.html#founders-program", "See the founders' program"))}'''


def writing():
    older = ESSAYS[4:]
    archive = ""
    if older:
        rows = "".join(f'<li><time datetime="{e["date"].isoformat()}">{nice_date(e["date"])}</time><div><a href="{e["slug"]}.html">{e["title"]}</a><p class="muted">{e["dek"]}</p></div></li>' for e in older)
        archive = f"""

<section class="band band--white">
<div class="wrap split split--top">
<div class="stack reveal"><p class="eyebrow">Archive</p><h2>Earlier essays.</h2></div>
<ul class="archive reveal">{rows}</ul>
</div>
</section>"""
    return f"""<section class="band band--jade hero">
<div class="wrap hero__grid">
<div class="hero__copy" id="subscribe">
<p class="eyebrow">Writing</p>
<h1>Short essays. Hard questions. Plain language.</h1>
<p class="lead">I write about IT services strategy, enterprise AI, the practice of advising, and the craft of quality.</p>
{subscribe_form("writing")}
<p style="font-size: 0.92rem">One email for each new essay. Nothing else. See the <a href="privacy.html">privacy notice</a>.</p>
</div>
<div class="hero__art">{art(MARIGOLD, INK, WHITE, ORANGE, INK)}</div>
</div>
</section>

<section class="band">
<div class="wrap">
<div class="section-head reveal"><p class="eyebrow">Latest essays</p><h2>Start with any of these.</h2></div>
<div class="grid grid--2">{essay_cards(4)}</div>
</div>
</section>{archive}

<section class="band band--white">
<div class="wrap split">
<div class="stack stack--lg reveal"><p class="eyebrow">Where to read</p><h2>Every essay is free to read here.</h2></div>
<div class="stack reveal">
<p class="lead lead--wide muted">Subscribers receive each new essay by email. I also share them on LinkedIn.</p>
<div class="btn-row"><a class="btn" href="#subscribe">Subscribe by email {arrow()}</a><a class="btn btn--ghost" data-linkedin href="https://www.linkedin.com/in/mmronanki/" rel="me noopener">Follow on LinkedIn</a><a class="btn btn--ghost" href="feed.xml">RSS feed</a></div>
</div>
</div>
</section>

{cta_band("Reading is a start. Practice is better.", "If an essay raises a question for you, bring it to a program.", primary=("programs.html", "See the programs"), secondary=("join.html", "Write to me"))}"""


def books():
    def book(key):
        b = BOOKS[key]
        btns = "".join(f'<a class="btn{" btn--ghost" if i else ""}" href="{url}" rel="noopener">{label}{" " + arrow() if not i else ""}</a>' for i, (label, url) in enumerate(b["links"]))
        return f'''<article class="book reveal" id="{key}">
{cover(key)}
<div class="stack">
<h2>{b["title"]}</h2>
<p class="h3 muted">{b["sub"]}</p>
<p style="max-width: 60ch">{b["blurb"]}</p>
<p class="book__meta muted">{b["meta"]}</p>
<div class="btn-row">{btns}</div>
</div>
</article>'''
    return f'''<section class="band band--orange hero hero--solo">
<div class="wrap">
<div class="hero__copy">
<p class="eyebrow">Books</p>
<h1>Three books: on value, on trust, and on proof.</h1>
<p class="lead lead--wide">One for founders. One for boards and executives. One for the people who test AI systems.</p>
</div>
</div>
</section>

<section class="band band--white">
<div class="wrap">
{book("firm")}
{book("trust")}
{book("gatf")}
</div>
</section>

{cta_band("From the page to practice.", "The programs take these ideas into your own work, alongside others doing the same.", primary=("programs.html", "See the programs"), secondary=("join.html?interest=speaking", "Invite me to speak"))}'''


def about():
    return f'''<section class="band hero">
<div class="wrap hero__grid">
<div class="hero__copy">
<p class="eyebrow">About</p>
<h1>I have spent my career on one question: can this be trusted?</h1>
<p class="lead">First the question was about software. Then it was about teams and firms. Now it is about AI. The question is the same. The stakes are higher.</p>
</div>
<div class="hero__art">{portrait()}</div>
</div>
</section>

<section class="band band--white">
<div class="wrap split split--top">
<div class="stack reveal"><p class="eyebrow">My story</p><h2>Practitioner, founder, author.</h2></div>
<div class="prose reveal">
<p>I am Madhu Murty Ronanki. I have worked in software engineering and leadership for four decades.</p>
<p>I led Accenture's testing practice in India and held leadership roles at Virtusa and Infor. I then co-founded two companies. TalentSprint is a technology education company that is now part of Accenture. TenXLabs is a software testing lab focused on automation and performance engineering.</p>
<p>I have written three books. The first is about the future of the IT services firm. The second is about how enterprises build and govern AI. The third is about how to test generative AI systems.</p>
<p>Today I work independently through my own firm, SHRON Ventures, as its Founder and Principal Advisor. I coach, advise, teach, and write. I do not run delivery teams. That is a deliberate choice: it lets me give people my honest view.</p>
<p><a class="link-arrow" href="index.html#film">Watch the 47-second manifesto {arrow()}</a></p>
</div>
</div>
</section>

<section class="band band--cobalt">
<div class="wrap">
<div class="section-head reveal"><p class="eyebrow">What I believe</p><h2>Four convictions behind my work.</h2></div>
<div class="grid grid--2 beliefs">
<div class="reveal"><p class="belief">Trust is engineered, not declared.</p><p>It comes from evidence that someone gathered on purpose.</p></div>
<div class="reveal"><p class="belief">People are not resources to optimize.</p><p>They are the reason the work matters.</p></div>
<div class="reveal"><p class="belief">Evidence before enthusiasm.</p><p>Most of all when the technology is exciting.</p></div>
<div class="reveal"><p class="belief">Teach from experience.</p><p>I teach only what I have practiced.</p></div>
</div>
</div>
</section>

<section class="band">
<div class="wrap split split--top">
<div class="stack reveal"><p class="eyebrow">Career</p><h2>Where my experience comes from.</h2></div>
<ul class="timeline reveal">
<li><strong>SHRON Ventures</strong><span class="muted">Founder and Principal Advisor. Executive coaching, consulting, and professional education.</span></li>
<li><strong>TenXLabs</strong><span class="muted">Co-founder and President. A software testing lab focused on automation and performance engineering.</span></li>
<li><strong>TalentSprint</strong><span class="muted">Co-founder. A technology education company, now part of Accenture.</span></li>
<li><strong>Accenture</strong><span class="muted">Led the testing practice in India.</span></li>
<li><strong>Virtusa and Infor</strong><span class="muted">Leadership roles in delivery and testing.</span></li>
</ul>
</div>
</section>

<section class="band band--marigold">
<div class="wrap split split--top">
<div class="stack stack--lg reveal"><p class="eyebrow">Speaking</p><h2>Invite me to speak.</h2><a class="btn" href="join.html?interest=speaking">Send an invitation {arrow()}</a></div>
<ul class="ticks reveal" style="font-size: 1.15rem; gap: 18px">
<li>Keynote speaker, GCC X Hyderabad, 2026</li>
<li>Speaker at the launch of the HFS Research report on generative AI validation, 2026</li>
<li>Panelist, Frost &amp; Sullivan webinar on enterprise AI strategy for 2027</li>
</ul>
</div>
</section>
<!-- TESTIMONIALS: paste real quotes here and remove these comment markers. See README, "Testimonials".
<section class="band band--white">
<div class="wrap">
<div class="section-head"><p class="eyebrow">In their words</p><h2>What people say after working with me.</h2></div>
<div class="grid grid--3">
<figure class="card"><blockquote>QUOTE</blockquote><figcaption class="muted">NAME, ROLE, ORGANIZATION</figcaption></figure>
<figure class="card"><blockquote>QUOTE</blockquote><figcaption class="muted">NAME, ROLE, ORGANIZATION</figcaption></figure>
<figure class="card"><blockquote>QUOTE</blockquote><figcaption class="muted">NAME, ROLE, ORGANIZATION</figcaption></figure>
</div>
</div>
</section>
-->

{cta_band("Now tell me about your work.", "Apply to a program, ask about coaching or consulting, or invite me to speak. Every message comes to me.")}'''


def join():
    opts = [("ai-quality-engineer", "Program waitlist: The AI Quality Engineer"), ("leading-quality", "Program waitlist: Leading Quality in the Age of AI"),
            ("founders-program", "Program waitlist: The Firm That Deserves to Exist"), ("private-program", "A private program for my team"),
            ("executive-coaching", "Executive coaching for a leader"), ("advisory", "Consulting for a leadership team"), ("coaching", "Founder or CEO coaching"),
            ("open-session", "The free monthly session"), ("speaking", "A speaking invitation"), ("other", "Something else")]
    return f'''<section class="band band--cobalt hero hero--solo">
<div class="wrap">
<div class="hero__copy">
<p class="eyebrow">Apply or get in touch</p>
<h1>Tell me about your work.</h1>
<p class="lead lead--wide">A few lines are enough. Every message comes to me, and I reply myself.</p>
</div>
</div>
</section>

<section class="band band--white">
<div class="wrap split split--top">
<form class="form reveal" data-form data-subject="A message from shronventures.com" novalidate>
<div class="field"><label for="name">Your name</label><input id="name" name="name" type="text" autocomplete="name" required></div>
<div class="field"><label for="email">Email address</label><input id="email" name="email" type="email" autocomplete="email" required></div>
<div class="field"><label for="role">Your role</label><input id="role" name="role" type="text" autocomplete="organization-title"></div>
<div class="field"><label for="org">Organization</label><input id="org" name="organization" type="text" autocomplete="organization"></div>
<div class="field field--full"><label for="country">Country and time zone</label><input id="country" name="country" type="text" autocomplete="country-name"></div>
<div class="field field--full"><label for="interest">What are you interested in?</label>
<select id="interest" name="interest">{"".join(f'<option value="{v}">{l}</option>' for v, l in opts)}</select></div>
<div class="field field--full"><label for="message">Your work, and what you want to change</label><textarea id="message" name="message" required></textarea></div>
<div class="field field--full"><button class="btn" type="submit">Send message {arrow()}</button></div>
<p class="form__status" role="status" aria-live="polite"></p>
<p class="field--full muted" style="font-size: 0.92rem">I use your details only to reply to you. I do not sell or share them. See the <a href="privacy.html">privacy notice</a>.</p>
</form>
<aside class="stack stack--lg reveal">
<div class="card" style="background: {PAPER}; border-color: transparent"><h2 class="h3">Prefer email?</h2><p class="muted">Write to me directly.</p><a class="link-arrow" data-email href="mailto:hello@shronventures.com">hello@shronventures.com</a></div>
<div class="card" style="background: {MARIGOLD}; border-color: transparent"><h2 class="h3">Scholarship places</h2><p>Each cohort reserves one place for someone who cannot afford the fee. Mention it in your message.</p></div>
<div class="card" style="background: {PAPER}; border-color: transparent"><h2 class="h3">Where I am</h2><p class="muted">I am based in Hyderabad, India, and I work with people worldwide, online.</p></div>
</aside>
</div>
</section>'''


def notfound():
    return f'''<section class="band band--orange hero hero--solo">
<div class="wrap"><div class="hero__copy">
<p class="eyebrow">Page not found</p>
<h1>This page does not exist.</h1>
<p class="lead lead--wide">It may have moved, or the link may be wrong.</p>
<div class="btn-row"><a class="btn" href="index.html">Go to the home page {arrow()}</a><a class="btn btn--ghost" href="programs.html">See the programs</a></div>
</div></div>
</section>'''


JSONLD = '''<script type="application/ld+json">{"@context":"https://schema.org","@graph":[{"@type":"Organization","@id":"https://www.shronventures.com/#org","name":"SHRON Ventures","legalName":"SHRON Ventures LLP","url":"https://www.shronventures.com/","logo":"https://www.shronventures.com/assets/img/logo-primary.svg","address":{"@type":"PostalAddress","addressLocality":"Hyderabad","addressCountry":"IN"},"founder":{"@id":"https://www.shronventures.com/#madhu"}},{"@type":"Person","@id":"https://www.shronventures.com/#madhu","name":"Madhu Murty Ronanki","jobTitle":"Founder and Principal Advisor","worksFor":{"@id":"https://www.shronventures.com/#org"},"url":"https://www.shronventures.com/about.html"}]}</script>'''

VIDEO_LD = '<script type="application/ld+json">' + json.dumps({
    "@context": "https://schema.org", "@type": "VideoObject", "name": "The SHRON Ventures manifesto",
    "description": "Sooner or later, the job gets bigger than the one you were hired for. A 47-second film on why SHRON Ventures exists: coaching for the leader, consulting for the organization, and education for the people who will carry it.",
    "thumbnailUrl": DOMAIN + "/assets/img/manifesto-poster.jpg", "contentUrl": DOMAIN + "/assets/video/shron-manifesto.mp4",
    "uploadDate": "2026-12-21", "duration": "PT47S", "publisher": {"@id": DOMAIN + "/#org"}}) + "</script>"

PAGES = [
    ("index.html", "SHRON Ventures | Grow into it.", "Executive coaching, consulting, and professional education for engineers, leaders, and organizations whose responsibilities have grown. Led by Madhu Murty Ronanki.", home, False),
    ("programs.html", "Programs | SHRON Ventures", "Live online cohort programs: The AI Quality Engineer, Leading Quality in the Age of AI, and The Firm That Deserves to Exist.", programs, False),
    ("leaders.html", "For leaders | SHRON Ventures", "Executive coaching, consulting, and private programs for heads of engineering, quality, and global capability centers.", leaders, False),
    ("founders.html", "For founders and CEOs | SHRON Ventures", "Coaching for founders and CEOs of IT services and engineering firms, from the author of The Firm That Deserves to Exist.", founders, False),
    ("writing.html", "Writing | SHRON Ventures", "Essays by Madhu Murty Ronanki on IT services strategy, enterprise AI, the practice of advising, and AI quality engineering.", writing, True),
    ("books.html", "Books | SHRON Ventures", "Three books by Madhu Murty Ronanki: The Firm That Deserves to Exist, Trust at Scale, and Generative AI Testing Foundations.", books, False),
    ("about.html", "About Madhu Murty Ronanki | SHRON Ventures", "Madhu Murty Ronanki, Founder and Principal Advisor of SHRON Ventures. Four decades in engineering and leadership, two companies co-founded, three books.", about, False),
    ("join.html", "Apply or get in touch | SHRON Ventures", "Join a program waitlist, ask about coaching or consulting, or send a speaking invitation. Every message reaches Madhu Murty Ronanki.", join, True),
    ("privacy.html", "Privacy notice | SHRON Ventures", "What the SHRON Ventures website collects, why, how long it is kept, and how to ask for it to be corrected or deleted.", privacy, False),
    ("404.html", "Page not found | SHRON Ventures", "This page could not be found.", notfound, False),
]
for _e in ESSAYS:
    PAGES.insert(-2, (_e["slug"] + ".html", _e["title"] + " | SHRON Ventures", _e["dek"], (lambda e=_e: essay_page(e)), True))
ESSAY_BY_FILE = {e["slug"] + ".html": e for e in ESSAYS}


def feed():
    items = []
    for e in ESSAYS[:20]:
        url = f'{DOMAIN}/{e["slug"]}.html'
        when = format_datetime(datetime.datetime(e["date"].year, e["date"].month, e["date"].day, 3, 30, tzinfo=datetime.timezone.utc))
        body = re.sub(r'href="(?!https?:|mailto:|#)([^"]+)"', lambda m: f'href="{DOMAIN}/{m.group(1)}"', e["body"])
        body += f'<p><a href="{DOMAIN}/{e["link"][0]}">{html.escape(e["link"][1])}</a></p>'
        items.append(f"""<item>
<title>{html.escape(e["title"])}</title>
<link>{url}</link>
<guid isPermaLink="true">{url}</guid>
<pubDate>{when}</pubDate>
<dc:creator>Madhu Murty Ronanki</dc:creator>
<category>{html.escape(e["tag"])}</category>
<description>{html.escape(e["dek"])}</description>
<content:encoded><![CDATA[{body.replace("]]>", "]]&gt;")}]]></content:encoded>
</item>""")
    built = format_datetime(datetime.datetime.now(datetime.timezone.utc))
    return f"""<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:dc="http://purl.org/dc/elements/1.1/">
<channel>
<title>SHRON Ventures essays</title>
<link>{DOMAIN}/writing.html</link>
<atom:link href="{DOMAIN}/feed.xml" rel="self" type="application/rss+xml"/>
<description>Essays by Madhu Murty Ronanki on IT services strategy, enterprise AI, the practice of advising, and AI quality engineering.</description>
<language>en</language>
<lastBuildDate>{built}</lastBuildDate>
{chr(10).join(items)}
</channel>
</rss>
"""



def build(out, preview):
    if os.path.exists(out):
        shutil.rmtree(out)
    shutil.copytree(os.path.join(SRC, "assets"), os.path.join(out, "assets"))
    if not preview:
        shutil.copy(os.path.join(SRC, "favicon.ico"), os.path.join(out, "favicon.ico"))
    for fname, title, desc, fn, has_form in PAGES:
        e = ESSAY_BY_FILE.get(fname)
        extra = essay_head(e) if e else ""
        if fname in ("index.html", "about.html"):
            extra += "\n" + JSONLD
        if fname == "index.html":
            extra += "\n" + VIDEO_LD
        with open(os.path.join(out, fname), "w", encoding="utf-8") as f:
            f.write(page(fname, title, desc, fn(), preview, has_form, extra_head=extra, og_type="article" if e else "website"))
    open(os.path.join(out, "feed.xml"), "w", encoding="utf-8").write(feed())
    js = os.path.join(out, "assets", "js", "site.js")
    if preview:
        s = open(js).read().replace("preview: false", "preview: true")
        open(js, "w").write(s)
    else:
        def loc(p):
            e = ESSAY_BY_FILE.get(p[0])
            mod = f"<lastmod>{e['date'].isoformat()}</lastmod>" if e else ""
            return f"<url><loc>{DOMAIN}/{'' if p[0] == 'index.html' else p[0]}</loc>{mod}</url>"
        urls = "".join(loc(p) for p in PAGES if p[0] != "404.html")
        open(os.path.join(out, "sitemap.xml"), "w").write(f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{urls}</urlset>\n')
        open(os.path.join(out, "robots.txt"), "w").write(f"User-agent: *\nAllow: /\nSitemap: {DOMAIN}/sitemap.xml\n")
    print("built", out, "-", len(PAGES), "pages,", len(ESSAYS), "essays")


if __name__ == "__main__":
    # In the delivered package this file sits in source/ and writes the finished site to ../site.
    default = os.path.join(ROOT, "..", "site") if os.path.basename(ROOT) == "source" else os.path.join(ROOT, "dist")
    args = sys.argv[1:]
    build(os.path.abspath(args[0] if args else default), False)
