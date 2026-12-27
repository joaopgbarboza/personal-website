# João Barboza

Personal website and portfolio, at [cybearshield.uk](https://cybearshield.uk). One page in plain HTML, CSS and JavaScript, with nothing to install and nothing to build.

## Open it

Start a local server in this folder and open the address it prints:

```
python -m http.server
```

Opening `index.html` with a double click works too, but the browser then shows the plain photograph of the glass, without the letters.

## Where things are

| Path | What it holds |
| --- | --- |
| `index.html` | The page, with all its text in English |
| `js/pt.js` | The same text in Brazilian Portuguese |
| `js/site.js` | Language switch, dark and light switch, side menu, project list, lettering row, career timeline, clock |
| `js/letters.js` | The glass made of letters in the opening |
| `css/tokens.css` | Colours, type, spacing and shadows of the design system |
| `css/components.css` | Components of the design system |
| `css/site.css` | Layout of this page; the values for light mode are at the end |
| `img/` | Pictures, logos and the favicon |
| `img/share.jpg` | The picture that WhatsApp, LinkedIn and others show with the link |
| `fonts/` | Prosto One and its licence |

## Change a text

Each translated text in `index.html` has a name in `data-t`, such as `data-t="intro"`. Change the English there and the Portuguese under the same name in `js/pt.js`. Picture descriptions work the same way, with `data-alt`.

## Change a style or a script

In `index.html`, the address of each CSS and JavaScript file, `js/pt.js` included, ends in a code, such as `css/site.css?v=1a2b3c`. Browsers keep these files for up to four hours, so change the code whenever you change the file. Any new code works, and every visitor then gets the new file at once.

## Add a link

A link to another site takes `target="_blank" rel="noopener" aria-describedby="new-tab"`, like the ones already there. It then opens in another tab, and screen readers say so. Links to a part of this page, such as `#work`, take none of that.

## Add a project

Copy an `<article class="project">`, give it its own `id` and the next number in `--i`, and add a link to that `id` in the list above the projects. Then raise `span 7` by one in `.names`, in `css/site.css`, so that the list stays in view beside the new project too.

## Add a role to the career

Copy an `<li>` in the Career section and set `data-from` and `data-to`, for example `data-from="2025-08" data-to="2026-03"`. A current role has no `data-to`. The page writes the dates in both languages and draws the bar from them. Give any text that differs in Portuguese a name in `data-t`, and add that name to `js/pt.js`.

On a wide screen, time runs to the right. On a screen narrower than 840 px, it runs down the page.

## Language

The page opens in Portuguese when the browser prefers Portuguese, and in English otherwise. It remembers a visitor's choice. An address that ends in `#pt` or `#en` opens that language.

## Credits

Typeface: [Prosto One](https://fonts.google.com/specimen/Prosto+One), under the SIL Open Font License (`fonts/OFL.txt`). Background pictures: Faded Gallery, on Unsplash.
