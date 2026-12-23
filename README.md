# João Barboza

Personal website and portfolio, at [cybearshield.uk](https://cybearshield.uk). One page in plain HTML, CSS and JavaScript, with nothing to install and nothing to build.

## Open it

Open `index.html` in a browser, or start a local server in this folder:

```
python -m http.server
```

## Where things are

| Path | What it holds |
| --- | --- |
| `index.html` | The page, with all its text in English |
| `js/pt.js` | The same text in Brazilian Portuguese |
| `js/site.js` | Language switch, dark and light switch, menu, lettering strip, career timeline, clock |
| `css/tokens.css` | Colours, type, spacing and shadows of the Cybearshield design system |
| `css/cybearshield.css` | Components of the design system |
| `css/site.css` | Layout of this page |
| `css/light.css` | Values for light mode |
| `img/` | Pictures, logos and the favicon |
| `img/share.jpg` | The picture that WhatsApp, LinkedIn and others show with the link |
| `fonts/` | Prosto One and its licence |

## Change a text

Each translated text in `index.html` has a name in `data-t`, such as `data-t="intro"`. Change the English there and the Portuguese under the same name in `js/pt.js`. Picture descriptions work the same way, with `data-alt`.

## Add a role to the career

Copy an `<li>` in the Career section and set `data-from` and `data-to`, for example `data-from="2025-08" data-to="2026-03"`. A current role has no `data-to`. The page writes the dates in both languages and draws the bar from them. Give any text that differs in Portuguese a name in `data-t`, and add that name to `js/pt.js`.

On a wide screen, time runs to the right. On a screen narrower than 840 px, it runs down the page.

## Language

The page opens in Portuguese when the browser prefers Portuguese, and in English otherwise. It remembers a visitor's choice. An address that ends in `#pt` or `#en` opens that language.

## Credits

Typeface: [Prosto One](https://fonts.google.com/specimen/Prosto+One), under the SIL Open Font License (`fonts/OFL.txt`). Background pictures: Faded Gallery, on Unsplash.
