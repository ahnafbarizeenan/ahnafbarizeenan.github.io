"""Builds /blog/, /blog/feed.xml and sitemap.xml from _blog/posts/YYYY-MM-DD-slug.md.
Run from anywhere: python3 _blog/build.py   (needs: pip install markdown)
Each post: front matter with `description`, then `# Title`, then an *intro line*, then the article."""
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
    posts.append(dict(date=datetime.date.fromisoformat(m[1]), slug=m[2], title=title[2:].strip(),
                      desc=head[len("description: "):].strip(), url=f"{SITE}/blog/{m[2]}.html",
                      body=markdown.markdown(rest.strip(), extensions=["sane_lists", "tables", "fenced_code"])))
assert len({p["slug"] for p in posts}) == len(posts), "duplicate slug"
posts.sort(key=lambda p: p["date"], reverse=True)

NAV = [("About", "/#about"), ("Work", "/#work"), ("Blog", "/blog/"), ("Connect", "/#connect")]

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
  <meta property="og:image" content="{SITE}/images/editorial-still-life.jpg">
  <meta name="twitter:card" content="summary_large_image">
{extra}  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;1,6..72,400&family=Plus+Jakarta+Sans:wght@400;500;600&display=swap" rel="stylesheet">
  <script>
    (function () {{
      var t; try {{ t = localStorage.getItem('abz-theme'); }} catch (e) {{}}
      document.documentElement.setAttribute('data-theme', t || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
    }})();
  </script>
  <link rel="stylesheet" href="/styles.css?v=2">
  <link rel="stylesheet" href="/blog/blog.css?v=2">
</head>
<body>
  <a href="#main-content" class="skip-link">Skip to content</a>
  <header class="site-header">
    <div class="container header-inner">
      <a href="/" class="brand" aria-label="Ahnaf Bari Zeenan Home">ABZ<span class="brand-dot">.</span></a>
      <nav aria-label="Primary navigation"><ul class="nav-links blog-nav">{nav}</ul></nav>
    </div>
  </header>
  <main id="main-content" class="container blog-main">
{main}
  </main>
  <footer class="container footer-bottom blog-footer">
    <span>© Ahnaf Bari Zeenan</span><span>Dhaka, Bangladesh</span><a href="/" class="back-top">Portfolio</a>
  </footer>
</body>
</html>
'''

out = root / "blog"
for p in posts:
    ld = {"@context": "https://schema.org", "@type": "BlogPosting", "headline": p["title"], "description": p["desc"],
          "datePublished": str(p["date"]), "mainEntityOfPage": p["url"], "image": f"{SITE}/images/editorial-still-life.jpg",
          "author": {"@type": "Person", "name": "Ahnaf Bari Zeenan", "url": f"{SITE}/"}}
    extra = (f'  <meta property="og:type" content="article">\n  <meta property="article:published_time" content="{p["date"]}">\n'
             f'  <script type="application/ld+json">{json.dumps(ld, ensure_ascii=False).replace("<", chr(92) + "u003c")}</script>\n')
    more = "".join(f'<li><a href="/blog/{q["slug"]}.html">{e(q["title"])}</a></li>' for q in [q for q in posts if q is not p][:3])
    main = (f'    <article class="post">\n<h1>{e(p["title"])}</h1>\n<p class="post-meta">Ahnaf Bari Zeenan · '
            f'<time datetime="{p["date"]}">{nice(p["date"])}</time></p>\n{p["body"]}\n    </article>\n'
            + (f'    <aside class="post-more"><h2>More articles</h2><ul>{more}</ul></aside>' if more else ""))
    (out / f'{p["slug"]}.html').write_text(page(p["title"], p["desc"], p["url"], main, extra), encoding="utf-8")

items = "\n".join(f'<li><a href="/blog/{p["slug"]}.html"><h2>{e(p["title"])}</h2><p>{e(p["desc"])}</p>'
                  f'<time datetime="{p["date"]}">{nice(p["date"])}</time></a></li>' for p in posts)
desc = "Articles by Ahnaf Bari Zeenan, a CA student in Dhaka, on accounting, audit, studying CA in Bangladesh, Excel, Python and AI."
(out / "index.html").write_text(page("Blog | Ahnaf Bari Zeenan", desc, f"{SITE}/blog/",
    f'<h1 class="blog-title">Blog</h1>\n<p class="blog-lead">I write about accounting, audit and studying CA in Bangladesh, plus Excel, Python and AI for finance work.</p>\n<ul class="post-list">\n{items}\n</ul>',
    '  <meta property="og:type" content="website">\n'), encoding="utf-8")

rss = "".join(f'<item><title>{e(p["title"])}</title><link>{p["url"]}</link><guid>{p["url"]}</guid><description>{e(p["desc"])}</description>'
              f'<pubDate>{email.utils.format_datetime(datetime.datetime.combine(p["date"], datetime.time(3), datetime.timezone.utc))}</pubDate></item>\n' for p in posts[:20])
(out / "feed.xml").write_text(f'<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>Ahnaf Bari Zeenan</title><link>{SITE}/blog/</link><description>{e(desc)}</description>\n{rss}</channel></rss>\n', encoding="utf-8")

last = str(posts[0]["date"])
urls = [(f"{SITE}/", last), (f"{SITE}/blog/", last)] + [(p["url"], str(p["date"])) for p in posts]
(root / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + "".join(f"  <url><loc>{u}</loc><lastmod>{d}</lastmod></url>\n" for u, d in urls) + "</urlset>\n", encoding="utf-8")
print("built", len(posts), "posts")
