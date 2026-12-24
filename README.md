# カトレア

An unofficial fan site for [Yorushika](https://yorushika.com/): a moonlit desk with Amy's letters to Elma, a pop-up picture book for 幻燈, one small object for each release, an old radio for covers and guest songs, and a night sky with one star for each of 143 songs. Every star opens a page about its song, and most lead to a place of their own:

- エルマ: fourteen small islands along Elma's journey
- 夏草が邪魔をする and 負け犬にアンコールはいらない: a summer town, from afternoon into night
- 盗作: the thief's room, where each song is taken onto a cassette
- 創作: a cherry tree that loses its blossom as you go
- 幻燈: twenty-five painted slides on a wall
- 二人称: twenty-two envelopes that open into paper scenes
- Singles, covers and guest songs: a night train with one stop per song

Plain HTML, CSS and JavaScript with no build step. To run it locally:

```
python3 -m http.server 8000
```

Then open http://localhost:8000.

- `js/content.js`: all the text, dates, songs and links
- `js/songs.js`: the song list, the constellations and the text of the エルマ world
- `js/scene.js`: the desk, the objects, the letter box, the book and the sky
- `js/tales.js`: what each song says, for all the places except the letters and エルマ
- `js/places.js`: the scenes that stand on the letters
- `js/worlds.js`: the pieces all places share, and the scenes of the エルマ world
- `js/town.js`, `js/room.js`, `js/tree.js`, `js/lantern.js`, `js/letters.js`, `js/train.js`: the other places
- `js/app.js`: pages, music and navigation

## Credits

- Music, videos and the short quoted lines belong to Yorushika and their labels. The letters are retold in new words, and sources are linked on the site. Song lists and dates follow Apple Music's catalogue.
- The background piece is an original, made with the [Salamander Grand Piano](https://creativecommons.org/licenses/by/3.0/) samples by Alexander Holm (CC BY 3.0).
- The lantern is modelled after the cover painting of 幻燈 by Katō Ryū. The tab icon is not an original drawing of this site.
- [three.js](https://threejs.org/) is under the MIT licence, in `lib/three-LICENSE.txt`.
