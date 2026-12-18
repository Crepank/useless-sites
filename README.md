# Crepank’s Useless Sites

Eight small static websites by Crepank. No build step, no packages and no tracking.

| # | Site | What it does |
| - | ---- | ------------ |
| 01 | `crouton2-electricboogaloo.net/` | A white page with one crouton. Click a crouton to add another. |
| 02 | `sangerio.dk/` | A pug licks the screen. The timer counts up and the video gets faster with no top speed. |
| 03 | `longdog.org/` | Press one button to stretch a dachshund. Scroll sideways to follow it. |
| 04 | `screamjar.com/` | Type a scream and put it in a jar. Tip the jar out to empty it. |
| 05 | `officechair.club/` | Drag the chair left or right, then let go. |
| 06 | `countingsheep.lol/` | Release a sheep. It jumps the fence and the counter goes up. |
| 07 | `gooseontherun.com/` | A goose follows the pointer. Click to make it honk. |
| 08 | `nowserving.page/` | Ticket 404 never gets called. Press the button to move the board. |

The two named sites follow the references you gave. The other six are new pages with working names. To rename one, rename its folder and update the matching link in `index.html`.

## Run it locally

The site is plain HTML, CSS and JavaScript. From this folder:

```sh
python3 -m http.server 3000
```

Then open `http://localhost:3000/`.

## Publish it on GitHub Pages

1. Create a repository on GitHub, for example `useless-sites`.
2. Push these files to the `main` branch.
3. In the repository, go to **Settings → Pages → Build and deployment** and set **Source** to **GitHub Actions**.
4. Push a commit to `main`, or run the **Deploy to GitHub Pages** workflow from the Actions tab.

The workflow in `.github/workflows/pages.yml` uploads the whole folder as the site. All links are relative, so the site works at `https://USERNAME.github.io/useless-sites/` and at `https://USERNAME.github.io/` (a repository named `USERNAME.github.io`).

If the default branch is not `main`, change `branches: [main]` in the workflow file.

## Files

- `index.html`, `styles.css`, `app.js` — the browse page and random-site button.
- One folder per site — each has its own `index.html`, styles and script.
- `assets/` — shared fonts, the crouton image, the pug clip and poster, the icon and the shared back-link style.
- `.nojekyll` — tells GitHub Pages to serve the files as they are.

## Asset notes

- `assets/img/crouton.png` comes from crouton.net.
- `assets/sanger-dk.mp4` and `assets/img/sanger-poster.jpg` come from the Sanger archive on theuselessweb.com.
- Fonts are Instrument Serif, Instrument Sans and DM Mono, served locally under the SIL Open Font License.

Check that you have permission to use the crouton image and the pug clip before you publish them.
