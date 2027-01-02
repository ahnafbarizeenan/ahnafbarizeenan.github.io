"""Builds /blog/, /blog/questions.html, /blog/feed.xml, sitemap.xml and the latest articles on the home page from _blog/posts/YYYY-MM-DD-slug.md.
Run from anywhere: python3 _blog/build.py   (needs: pip install markdown)
Each post: front matter with `description` and `seo_title` (60 characters at most, used for the search result and browser tab), then `# Title`, then an *intro line*, then the article.
A `## heading` that ends in ?, or has {data-q="A question?"} after it, is also listed on the questions page with the answer under it.
An optional `updated: YYYY-MM-DD` line in the front matter marks a later rewrite."""
import datetime, html, json, pathlib, re, email.utils
import markdown

SITE = "https://ahnafbarizeenan.github.io"
root = pathlib.Path(__file__).resolve().parent.parent
e = html.escape

def nice(d): return f"{d.day} {d:%B %Y}"

posts = []
for f in sorted((root / "_blog/posts").glob("*.md")):
    m = re.fullmatch(r"(\d{4}-\d\d-\d\d)-([a-z0-9-]+)", f.stem)
    _, head, body = f.read_text(encoding="utf-8").split("---\n", 2)
    title, rest = body.strip().split("\n", 1)
    assert m and title.startswith("# ") and head.startswith("description: "), f.name
    meta = dict(l.split(": ", 1) for l in head.strip().split("\n"))
    date = datetime.date.fromisoformat(m[1])
    posts.append(dict(date=date, updated=datetime.date.fromisoformat(meta.get("updated", m[1])), slug=m[2], title=title[2:].strip(),
                      desc=meta["description"].strip(), seo=meta.get("seo_title", title[2:]).strip(), url=f"{SITE}/blog/{m[2]}.html",
                      body=markdown.markdown(rest.strip(), extensions=["sane_lists", "tables", "fenced_code", "attr_list", "toc"])))
assert len({p["slug"] for p in posts} | {"questions"}) == len(posts) + 1, "duplicate slug"
posts.sort(key=lambda p: p["date"], reverse=True)

NAV = [("Work", "/#work"), ("About", "/#about"), ("Experience", "/#experience"), ("Debate", "/#debate"), ("Learning", "/#focus"), ("Blog", "/blog/"), ("Connect", "/#connect")]

CONTROLS = re.search(r'<div class="header-controls".*?</div>', (root / "index.html").read_text(encoding="utf-8"), re.S)[0]  # same buttons as the home page

def page(title, desc, url, main, extra=""):
    nav = "".join(f'<li><a href="{h}" class="nav-link{" is-active" if t == "Blog" else ""}">{t}</a></li>' for t, h in NAV)
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{e(title)}</title>
  <meta name="description" content="{e(desc)}">
  <meta name="author" content="Ahnaf Bari Zeenan">
  <link rel="canonical" href="{url}">
  <link rel="icon" type="image/svg+xml" href="/favicon.svg">
  <link rel="alternate" type="application/rss+xml" title="Ahnaf Bari Zeenan's blog" href="/blog/feed.xml">
  <meta property="og:title" content="{e(title)}">
  <meta property="og:description" content="{e(desc)}">
  <meta property="og:url" content="{url}">
  <meta property="og:image" content="{SITE}/images/share.png">
  <meta name="twitter:card" content="summary_large_image">
{extra}  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Archivo:ital,wdth,wght@0,62..100,400..700;1,100,400..700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
  <script>
    (function () {{
      var t; try {{ t = localStorage.getItem('abz-theme'); }} catch (e) {{}}
      document.documentElement.setAttribute('data-theme', t || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
    }})();
  </script>
  <link rel="stylesheet" href="/styles.css?v=10">
  <link rel="stylesheet" href="/blog/blog.css?v=10">
</head>
<body>
  <a href="#main-content" class="skip-link">Skip to content</a>
  <header class="site-header">
    <div class="container header-inner">
      <a href="/" class="brand" aria-label="Ahnaf Bari Zeenan Home">Ahnaf Bari Zeenan</a>
      <nav aria-label="Primary navigation"><ul class="nav-links blog-nav menu" id="nav-links" popover>{nav}</ul></nav>
      {CONTROLS}
    </div>
  </header>
  <main id="main-content" class="container blog-main">
{main}
  </main>
  <footer class="container footer-bottom blog-footer">
    <span>© Ahnaf Bari Zeenan</span><span>Dhaka, Bangladesh</span><a href="/" class="back-top">Portfolio</a>
  </footer>
  <script src="/menus.js?v=10" defer></script>
</body>
</html>
'''

out = root / "blog"
for p in posts:
    ld = {"@context": "https://schema.org", "@type": "BlogPosting", "headline": p["title"], "description": p["desc"],
          "datePublished": str(p["date"]), "dateModified": str(p["updated"]), "inLanguage": "en", "mainEntityOfPage": p["url"], "image": f"{SITE}/images/ahnaf-bari-zeenan.jpg",
          "author": {"@type": "Person", "@id": f"{SITE}/#person", "name": "Ahnaf Bari Zeenan", "url": f"{SITE}/"}}
    crumbs = {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": i, "name": n, "item": u}
        for i, (n, u) in enumerate([("Home", f"{SITE}/"), ("Blog", f"{SITE}/blog/"), (p["title"], p["url"])], 1)]}
    extra = (f'  <meta property="og:type" content="article">\n  <meta property="article:published_time" content="{p["date"]}">\n'
             f'  <script type="application/ld+json">{json.dumps([ld, crumbs], ensure_ascii=False).replace("<", chr(92) + "u003c")}</script>\n')
    more = "".join(f'<li><a href="/blog/{q["slug"]}.html">{e(q["title"])}</a></li>' for q in [q for q in posts if q is not p][:3])
    main = (f'    <article class="post">\n<h1>{e(p["title"])}</h1>\n<p class="post-meta"><a href="/" rel="author">Ahnaf Bari Zeenan</a> · '
            f'<time datetime="{p["date"]}">{nice(p["date"])}</time>{f', updated {nice(p["updated"])}' if p["updated"] > p["date"] else ""}</p>\n{p["body"]}\n    </article>\n'
            + (f'    <aside class="post-more"><h2>More articles</h2><ul>{more}</ul></aside>' if more else ""))
    (out / f'{p["slug"]}.html').write_text(page(p["seo"], p["desc"], p["url"], main, extra), encoding="utf-8")

items = "\n".join(f'<li><a href="/blog/{p["slug"]}.html"><h2>{e(p["title"])}</h2><p>{e(p["desc"])}</p>'
                  f'<time datetime="{p["date"]}">{nice(p["date"])}</time></a></li>' for p in posts)
desc = "Articles by Ahnaf Bari Zeenan, a CA student in Dhaka, on accounting, audit, studying CA in Bangladesh, Excel, Python and AI."
(out / "index.html").write_text(page("Blog | Ahnaf Bari Zeenan", desc, f"{SITE}/blog/",
    f'<h1 class="blog-title">Blog</h1>\n<p class="blog-lead">I write about accounting, audit and studying CA in Bangladesh, plus Excel, Python and AI for finance work. You can also <a class="inline-arrow-link" href="/blog/questions.html">search the questions I’ve answered</a>.</p>\n<ul class="post-list">\n{items}\n</ul>',
    '  <meta property="og:type" content="website">\n'), encoding="utf-8")

ABOUT = [
    ("who-is-ahnaf-bari-zeenan", "Who is Ahnaf Bari Zeenan?", "I’m a Chartered Accountancy student at ICAB and an article student at Ali Chowdhury &amp; Co in Dhaka, Bangladesh. I’m also doing a BBA at North South University.", "/#about"),
    ("what-has-he-built", "What has Ahnaf Bari Zeenan built?", "Two small Python tools and a free website. One tool finds invoices that may have been recorded or paid twice, and the other keeps track of daily expenses. The website, Humanizer, cuts padding and stock phrases out of AI-written text.", "/#work"),
    ("debate-results", "What are Ahnaf Bari Zeenan’s debate results?", "I was joint Best Speaker at college level at the BUTEXDC National Debate Fest 2022. I’ve also debated for North South University, and the results are listed with links to the tournaments’ results pages.", "/#debate"),
    ("how-to-contact", "How can I contact Ahnaf Bari Zeenan?", "Send me a message on LinkedIn or email ahnafbarizeenan@gmail.com. That works for CA students, people in audit or finance, and anyone who needs a debate coach.", "/#connect"),
]

def qa(question, answer, link, label, id_=""):
    return f'<article class="qa"{f' id="{id_}"' if id_ else ""}><h3>{question}</h3>\n{answer}\n<p><a href="{link}">{label}</a></p></article>'

def questions(p):
    """Each question heading with the first block under it, plus the list or formula if that block introduces one."""
    found = []
    for m in re.finditer(r'<h2([^>]*)>(.*?)</h2>\s*(.*?)(?=<h2|\Z)', p["body"], re.S):
        attrs = dict(re.findall(r'([\w-]+)="([^"]*)"', m[1]))
        a = re.match(r"<p>.*?</p>(?:(?<=:</p>)\s*(?:<(ul|ol)>.*?</\1>|<p><code>[^<]*</code></p>))?", m[3], re.S)
        q = attrs.get("data-q", m[2])
        if a and q.endswith("?"):
            found.append(qa(q, a[0], f'/blog/{p["slug"]}.html#{attrs["id"]}', "Read the full answer"))
    return found

groups = [(e(p["title"]), questions(p)) for p in posts] + [("About me", [qa(q, f"<p>{a}</p>", l, "See it on my home page", i) for i, q, a, l in ABOUT])]
body = "\n".join(f'<section class="qa-group"><h2>{t}</h2>\n' + "\n".join(qs) + "</section>" for t, qs in groups if qs)
(out / "questions.html").write_text(page("CA, Audit and Excel Questions Answered | Ahnaf Bari Zeenan",
    "Short answers to questions people search about studying CA in Bangladesh, ICAB, audit, Excel and Python, from a CA student in Dhaka.",
    f"{SITE}/blog/questions.html",
    '''<article class="post">
<h1>Questions about CA, audit and Excel</h1>
<p>These are short answers from my articles. Each one links to the full version, with its sources. The articles were written with the assistance of AI.</p>
<div class="qa-search" id="qa-search" hidden><label for="qa-input">Search the questions</label><input type="search" id="qa-input" placeholder="Try: CA fees" autocomplete="off"></div>
<p id="qa-status" role="status"></p>
''' + body + '''
</article>
<script>
(function () {
  var input = document.getElementById('qa-input'), status = document.getElementById('qa-status');
  var groups = [].slice.call(document.querySelectorAll('.qa-group'));
  document.getElementById('qa-search').hidden = false;
  // First match the question and answer; if nothing fits, let the article title count too.
  function filterQuestions(value) {
    var words = value.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\\s+/).filter(Boolean)
      .map(function (w) { return w.length > 3 ? w.replace(/s$/, '') : w; });
    var total = filter(words, false) || filter(words, true);
    status.textContent = !words.length ? '' : total ? total + (total === 1 ? ' answer' : ' answers') : 'I haven’t answered that one yet.';
  }
  function filter(words, useTitle) {
    var total = 0;
    groups.forEach(function (g) {
      var title = g.querySelector('h2').textContent, shown = 0;
      g.querySelectorAll('.qa').forEach(function (q) {
        var text = ((useTitle ? title + ' ' : '') + q.textContent).toLowerCase();
        q.hidden = !words.every(function (w) { return text.indexOf(w) > -1; });
        if (!q.hidden) shown++;
      });
      g.hidden = !shown; total += shown;
    });
    return total;
  }
  input.addEventListener('input', function () { filterQuestions(input.value); });
  var q = new URLSearchParams(location.search).get('q');
  if (q) { input.value = q; filterQuestions(q); }
})();
</script>''',
    '  <meta property="og:type" content="website">\n'), encoding="utf-8")

rss = "".join(f'<item><title>{e(p["title"])}</title><link>{p["url"]}</link><guid>{p["url"]}</guid><description>{e(p["desc"])}</description>'
              f'<pubDate>{email.utils.format_datetime(datetime.datetime.combine(p["date"], datetime.time(3), datetime.timezone.utc))}</pubDate></item>\n' for p in posts[:20])
(out / "feed.xml").write_text(f'<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>Ahnaf Bari Zeenan</title><link>{SITE}/blog/</link><description>{e(desc)}</description>\n{rss}</channel></rss>\n', encoding="utf-8")

# Newest three articles on the home page, between the latest:start and latest:end comments
home = root / "index.html"
latest = "".join(f'          <li><a href="/blog/{p["slug"]}.html"><time datetime="{p["date"]}">{nice(p["date"])}</time><span><strong>{e(p["title"])}</strong>{e(p["desc"])}</span></a></li>\n' for p in posts[:3])
text, n = re.subn(r"(<!-- latest:start -->\n).*?( *<!-- latest:end -->)", lambda m: f'{m[1]}        <ul class="latest-list">\n{latest}        </ul>\n{m[2]}', home.read_text(encoding="utf-8"), flags=re.S)
assert n == 1, "latest articles markers missing from index.html"
home.write_text(text, encoding="utf-8")

last = str(max(p["updated"] for p in posts))
urls = [(f"{SITE}/", last), (f"{SITE}/blog/", last), (f"{SITE}/blog/questions.html", last)] + [(p["url"], str(p["updated"])) for p in posts]
(root / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + "".join(f"  <url><loc>{u}</loc><lastmod>{d}</lastmod></url>\n" for u, d in urls) + "</urlset>\n", encoding="utf-8")
print("built", len(posts), "posts")
