# カトレア

An unofficial fan site for [Yorushika](https://yorushika.com/): a moonlit desk with Amy's letters to Elma, a pop-up picture book for 幻燈, and one small object for each release.

Plain HTML, CSS and JavaScript with no build step. To run it locally:

```
python3 -m http.server 8000
```

Then open http://localhost:8000.

- `js/content.js`: all the text, dates, songs and links
- `js/scene.js`: the desk, the objects, the letter box and the book
- `js/places.js`: the scenes that stand on the letters
- `js/app.js`: pages, music and navigation

## Credits

- Music, videos and the short quoted lines belong to Yorushika and their labels. The letters are retold in new words, and sources are linked on the site.
- The background piece is an original, made with the [Salamander Grand Piano](https://creativecommons.org/licenses/by/3.0/) samples by Alexander Holm (CC BY 3.0).
- The lanterns are modelled after the cover painting of 幻燈 by Katō Ryū. The tab icon is not an original drawing of this site.
- [three.js](https://threejs.org/) is under the MIT licence, in `lib/three-LICENSE.txt`.
