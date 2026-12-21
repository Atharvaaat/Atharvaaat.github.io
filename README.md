# Atharva Takle — Portfolio

An interactive portfolio built as an answer to one question: **"Who is Atharva Takle?"**

Live: https://atharvaaat.github.io

## Concept

I build the places where AI agents live, work and speak to one another, so the site is a place too. One sky sits behind everything. My north star is the sun, and fifteen ideas I work with are planets in orbit around it, grouped by subject.

The site opens with a typed question and a small swarm of builder agents assembling the first screen. Scroll for the work, or press **Explore my universe** and the camera pulls back from the planet you are looking at to show the whole system.

Landing on a planet gives you:

- an everyday comparison ("an open-book exam", "a thermostat for software") and a side-by-side of how it maps to the real thing
- a large working diagram or simulation to play with
- one small decision to make, with an answer either way
- how it works, where I have used it, and links to papers and official documentation
- the neighbouring planets, one flight away

A six-stop tour covers the essentials for anyone new to the subject. Visited planets are remembered in the browser.

## Professional view

The **Professional view** switch at the top turns the site into a plain one-page profile with no animation or sound. The choice is remembered, and https://atharvaaat.github.io/#professional opens it directly, which is the link to send to recruiters.

## Stack

- Vanilla JS, no framework or build step, nothing loaded from other servers
- [Three.js](https://threejs.org/) r128, included in `vendor/`
- Planet surfaces are generated in GLSL when the page loads. There are no texture images.
- Hand-built SVG engine for the diagrams (flows, an HNSW search, Ray Serve autoscaling, a Kubernetes control loop, an asyncio timeline)
- Web Audio API and an `<audio>` element for sound
- Respects the reduced-motion setting, and falls back to a plain list of planets when 3D is unavailable

## Files

| File | Purpose |
|---|---|
| `index.html` / `styles.css` | Page structure and styles |
| `content.js` | Technical content, connections between ideas, selected work |
| `worlds.js` | Plain-language explanations, questions, sources and the look of each planet |
| `projects.js` | GitHub projects, contact details and the professional-view profile |
| `planets.js` | Planet, sun, ring and star shaders |
| `universe.js` | Camera, solar system, landing and planet pages |
| `viz.js` | Interactive diagrams |
| `demos.js` | The small demo in each project panel |
| `intro.js` | Opening question, page sections and the builder agents |
| `pro.js` | Professional view |
| `sound.js`, `aura.mp3` | Sound |
| `fonts/` | Anybody and Atkinson Hyperlegible Next, both under the SIL Open Font License |
| `resume.pdf` | Downloadable résumé |

To add a source to a planet, add a line to its `refs` in `worlds.js`: `[title, author, link, why it is worth reading]`.

## Running locally

No build step — just serve the folder:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## Deployment

Served directly via GitHub Pages from this repo's `main` branch.
