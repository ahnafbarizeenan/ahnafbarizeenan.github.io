# ahnafbarizeenan.github.io

The website of Ahnaf Bari Zeenan, a Chartered Accountancy (CA) student at ICAB and an article student at Ali Chowdhury & Co in Dhaka, Bangladesh. It has my projects, debate results and [articles](https://ahnafbarizeenan.github.io/blog/).

It's plain HTML, CSS and JavaScript on GitHub Pages. Blog posts are Markdown files in `_blog/posts`, and `python3 _blog/build.py` turns them into pages.

When you change a CSS or JavaScript file, raise the `?v=` number on its links so browsers load the new one.

The header menus, debate table and question search use [Astryx](https://github.com/meta/astryx) components. Their source is in `_astryx/`, and the built files in `astryx/` are committed, so publishing needs no build. After a change there, run `npm ci && npm run build` in `_astryx/` and raise the `?v=` number on `site.js`.
