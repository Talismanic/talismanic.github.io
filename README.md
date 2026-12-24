# talismanic.github.io

Personal website of Mohammed Mehedi Hasan. Plain HTML, CSS and JavaScript with no build step.

Preview locally with `python3 -m http.server 8000 --bind 127.0.0.1` and open http://127.0.0.1:8000/.

- `index.html` contains the profile, research examples, publications and work history.
- `style.css` controls the layout and color themes.
- `script.js` handles theme preferences, navigation, research examples, publication visibility and experience filters.
- `landscape.js` draws the decorative loss landscape once on page load.

In Experience, each bullet’s `data-t` values (`training`, `agents`, `platform`, `leadership`) control which filters show it. Each role initially shows up to two matching bullets, with an option to expand the rest. Update citation counts and the date in Publications together.
