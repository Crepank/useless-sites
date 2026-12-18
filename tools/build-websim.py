#!/usr/bin/env python3
"""Build websim/index.html: the whole collection in one file for WebSim.

Each site is inlined (HTML, CSS and JS) and stored as base64 inside the page.
The page shows the browse screen, and opens a site in an iframe when the
hash matches, for example #/petrock.fun. Media and fonts load from BASE.
"""

from pathlib import Path
import base64
import re

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "websim" / "index.html"

# Where fonts, images and the pug clip live. Change this if you move them.
BASE = "https://crepank.github.io/useless-sites/"

SLUGS = [
    "crouton2-electricboogaloo.net",
    "sangerio.dk",
    "longdog.org",
    "screamjar.com",
    "officechair.club",
    "countingsheep.lol",
    "gooseontherun.com",
    "nowserving.page",
    "petrock.fun",
    "toaster.town",
]

BACK_SCRIPT = """  <script>
    document.querySelectorAll("a.back").forEach(function (link) {
      link.addEventListener("click", function (event) {
        event.preventDefault();
        parent.postMessage({ type: "obbit-home" }, "*");
      });
    });
  </script>
"""


def read(name):
    return (ROOT / name).read_text(encoding="utf-8")


def fix_assets(text):
    return text.replace("../assets/", BASE + "assets/").replace('url("fonts/', 'url("' + BASE + 'assets/fonts/')


FONTS_CSS = fix_assets(read("assets/fonts.css"))
SITE_NAV_CSS = fix_assets(read("assets/site-nav.css"))


def build_site(slug):
    page = read(f"{slug}/index.html")

    def inline_css(match):
        href = match.group(1)
        if href.endswith("assets/fonts.css"):
            css = FONTS_CSS
        elif href.endswith("assets/site-nav.css"):
            css = SITE_NAV_CSS
        elif href == "style.css":
            css = fix_assets(read(f"{slug}/style.css"))
        else:
            return match.group(0)
        return "<style>\n" + css.rstrip() + "\n  </style>"

    page = re.sub(r'<link rel="stylesheet" href="([^"]+)">', inline_css, page)
    page = re.sub(r'\s*<link rel="icon"[^>]*>', "", page)

    def inline_js(match):
        src = match.group(1)
        js = fix_assets(read(f"{slug}/{src}"))
        return "<script>\n" + js.rstrip() + "\n  </script>"

    page = re.sub(r'<script src="([^"]+)"></script>', inline_js, page)
    page = fix_assets(page)
    page = page.replace("</body>", BACK_SCRIPT + "</body>")
    return page


def encode(text):
    return base64.b64encode(text.encode("utf-8")).decode("ascii")


def build_hub():
    hub = read("index.html")

    hub = hub.replace('href="assets/', f'href="{BASE}assets/')
    hub = hub.replace('src="assets/', f'src="{BASE}assets/')
    for slug in SLUGS:
        hub = hub.replace(f'href="{slug}/"', f'href="#/{slug}"')
    hub = hub.replace('href="./"', 'href="#/"')

    hub = hub.replace(
        f'<link rel="stylesheet" href="{BASE}assets/fonts.css">',
        "<style>\n" + FONTS_CSS.rstrip() + "\n  </style>",
    )
    hub = hub.replace(
        '<link rel="stylesheet" href="styles.css">',
        "<style>\n" + read("styles.css").rstrip() + "\n  </style>",
    )
    hub = hub.replace('  <script src="app.js" defer></script>\n', "")
    hub = hub.replace("<body>", '<body>\n  <div id="hub">', 1)
    hub = hub.replace(
        "</body>",
        """  </div>
  <iframe id="site-frame" title="Useless site" hidden></iframe>
  <script>
""" + read("app.js").rstrip() + """
  </script>
  <script>
""" + ROUTER_SCRIPT.rstrip() + """
  </script>
</body>""",
        1,
    )
    return hub


ROUTER_SCRIPT = """(() => {
  const SITES = {
    __SITES__
  };
  const frame = document.getElementById("site-frame");
  const decoder = new TextDecoder();

  function decode(b64) {
    const raw = atob(b64);
    const bytes = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i += 1) bytes[i] = raw.charCodeAt(i);
    return decoder.decode(bytes);
  }

  function route() {
    const hash = window.location.hash;
    let slug = "";
    if (hash.indexOf("#/") === 0) {
      try {
        slug = decodeURIComponent(hash.slice(2)).replace(/\\/+$/, "");
      } catch (error) {
        slug = "";
      }
    }
    const open = Object.prototype.hasOwnProperty.call(SITES, slug);

    document.body.classList.toggle("is-site", open);
    frame.hidden = !open;

    if (open) {
      if (frame.dataset.slug !== slug) {
        frame.dataset.slug = slug;
        frame.title = slug;
        frame.srcdoc = decode(SITES[slug]);
      }
      window.scrollTo(0, 0);
    } else if (frame.dataset.slug) {
      frame.dataset.slug = "";
      frame.srcdoc = "";
    }
  }

  window.addEventListener("hashchange", route);

  window.addEventListener("message", (event) => {
    if (event.source === frame.contentWindow && event.data && event.data.type === "obbit-home") {
      window.location.hash = "#/";
    }
  });

  route();
})();"""

FRAME_CSS = """
  <style>
    body.is-site { overflow: hidden; }
    body.is-site #hub { display: none; }
    #site-frame {
      position: fixed;
      inset: 0;
      z-index: 10;
      display: block;
      width: 100%;
      height: 100%;
      border: 0;
      background: #fffdf8;
    }
    #site-frame[hidden] { display: none; }
  </style>
"""


def main():
    hub = build_hub()

    sites_js = ",\n".join(f'    "{slug}": "{encode(build_site(slug))}"' for slug in SLUGS)
    router = ROUTER_SCRIPT.replace("    __SITES__", sites_js)
    hub = hub.replace(ROUTER_SCRIPT.rstrip(), router)
    hub = hub.replace("</head>", FRAME_CSS + "</head>")

    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(hub, encoding="utf-8")
    print(f"Wrote {OUT.relative_to(ROOT)} ({OUT.stat().st_size:,} bytes, {len(SLUGS)} sites)")


if __name__ == "__main__":
    main()
