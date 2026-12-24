/* Everything you might want to change lives in this file.
   words: (picture book only) the note at the foot of each page. These are placeholder notes about the song, in nobody's voice.
   Replace the text between the quotes with your own whenever you like; '' hides the note.
   video: the part of a YouTube address after "watch?v=". All of these are official uploads.
   spotify: the part of a Spotify address after "track/". Used for songs whose only official YouTube upload is limited to Music Premium members. */
window.SITE = {
  /* Amy's letters to Elma, from the first edition of だから僕は音楽を辞めた.
     retold: written fresh for this site, not the letter's own text.
     quote: one short line of the real letter, only where a listener has transcribed it. quoteEn is this site's own translation. */
  letters: [
    { id: 'march-14', date: '3/14', place: 'Before the journey', jp: '藍二乗', en: 'Deep Indigo', video: '4MoRLTAJY_0',
      match: 'The song’s lyric sheet is dated a week later, 21 March.',
      quote: '窓際から身を乗り出したときに見えた空が余りにも良く澄んでいたものだから、ふと君のことを思い出して、手紙を認めようと思った。',
      quoteEn: 'The sky, when I leaned out of the window, was so very clear that I suddenly thought of you, and decided to write you a letter.',
      retold: 'A clear sky puts Elma in Amy’s mind, and the first letter begins. Life feels short to him and music no longer gives him what it did. He is caught between making something beautiful and having to sell it, and he wants to know what she would think.' },
    { id: 'april-10', date: '4/10', place: 'Setting out', jp: '4/10', en: 'instrumental', spotify: '6KFOG2TFDyh4GFzVdeJaBY',
      match: 'The song carries the letter’s date. Its subtitle remembers a street in Sekimachi, Tokyo, at dusk the summer before.',
      quote: '音楽がどうとか、売れないだとか、生きるのが苦しいだとか、本当にもういいんだ。',
      quoteEn: 'About music, about it not selling, about living being painful: I am truly done with all of that.',
      retold: 'This one is closer to a diary. The flat is empty and the passport has come. He packs ink, a fountain pen, a camera, a guitar and a wooden box for his poems, and leaves for Sweden on what he calls his last journey.' },
    { id: 'april-20', date: '4/20', place: 'Lund', jp: '詩書きとコーヒー', en: 'Lyric-Writing and Coffee', spotify: '296hhXjbt43FQe30TvlZTE',
      match: 'The lyric sheet is dated four days later, while he is still in Lund.',
      lyrics: 'https://yorushika.com/lyrics/detail/14/', line: '想い出になれ 君よ詩に成って往け', lineEn: 'Become a memory. Go on, become a poem.',
      essence: 'He would have been content with very little: one small room, as long as she was in it. Instead there is rent, a gas supply that has been cut off, and coffee gone cold. He counts out what is left of his life in years, takes it to another town, and spends it going through old memories. He says over and over that he does not understand. The more he writes her down, the more she turns from a person into a poem, and in the end he lets her.',
      retold: 'Amy has taken a room in Lund, an old university town. Every day he goes to the cathedral while it is quiet, and sits there working on his poems.' },
    { id: 'may-6', date: '5/6', place: 'On the way to Stockholm', jp: '5/6', en: 'instrumental', spotify: '1IIbKQS90UuYyMUuVsG8zS',
      match: 'The song carries the letter’s date. Its subtitle looks back to Lund, sheltering from rain in the doorway of Allhelgona Church.',
      essence: 'It has no words to translate. The subtitle gives the scene instead: a church doorway in Lund, someone who has stepped in out of the rain, and nothing to do but listen until it stops.',
      retold: 'A pickpocket has taken some of his money and some of his ink. It makes him think about how long an artist stays fresh. He remembers how exciting music once was, and suspects that skill and habit have used his up.' },
    { id: 'may-17', date: '5/17', place: 'Linköping', jp: '五月は花緑青の窓辺から', en: 'In May, from the Emerald-Green Window', spotify: '26GW1dAtZ9Ya1GB7bbB9aO',
      match: 'The letter explains this song, finished two days earlier.',
      quote: '自尊感情の裏に隠れて流す涙なんてのは、慰めにもならない、本当の毒だ。',
      quoteEn: 'Tears shed while hiding behind your own pride are not even a comfort. They are a true poison.',
      retold: 'He tells Elma she should visit the open-air museum of old houses here. Then he explains his new poem. Its green is an old pigment that was poisonous, and it stands for tears, which numb you and let you look away.' },
    { id: 'may-29', date: '5/29', place: 'Gamla Stan, Stockholm', jp: '六月は雨上がりの街を書く', en: 'In June, I Write About the Town After the Rain', spotify: '7q0rpYkJLqXduCHgMXE5oA',
      match: 'He describes the days of rain it was written in. The lyric sheet is dated 31 May.',
      lyrics: 'https://yorushika.com/lyrics/detail/16/', line: '深い雨の匂い きっと忘れるだけ損だから', lineEn: 'The deep smell of rain. To forget it would surely only be a loss.',
      essence: 'He sits at a window and watches the rain run down. His heart, he thinks, is a rectangle: it lives only on the sheet of paper in front of him, and she is there only on its surface. He calls it all foolish, and still tries to stitch the smell of rain into words before it goes. What he truly wants is to see her face as she reads his letter. Until then he keeps writing the same wet street, and waits for her there.',
      retold: 'Heavy rain keeps him in his hotel for days. He writes about Henry Darger, who worked on one enormous story for decades and showed nobody. That, Amy thinks, is how an artist should be. He wanted to be recognised, and now believes he had it wrong.' },
    { id: 'june-26', date: '6/26', place: 'Visby, Gotland', jp: '夜紛い', en: 'False Night', spotify: '0oP2Xuft7MjxRZrSCTwyr6',
      match: 'The letter tells the memory behind the song, and uses its title. The lyric sheet is dated 1 July, five days later.',
      quote: 'あの日見た夜紛いの夕暮れを、僕はまだ忘れられないままでいる。',
      quoteEn: 'The dusk I saw that day, posing as night, is something I still cannot forget.',
      retold: 'From a walled medieval town he looks back to last summer, when he was playing outside a station. A middle-aged man stopped, listened, and called the song boring. Once that would have made him furious. This time he packed up and walked home.' },
    { id: 'july-13', date: '7/13', place: 'Fårö', jp: '7/13', en: 'instrumental', spotify: '6N5JFGXQsrIfkQBbhg2EO7',
      match: 'The song carries the letter’s date. Its subtitle places it on a bench by the sea wall in Visby. The letter also discusses パレード, finished the day before.',
      quote: '誰にも見えないのに、誰もが持ってる。誰も見たことが無いのに、話をすると顔を見せる。',
      quoteEn: 'Nobody can see it, yet everybody has it. Nobody has ever seen it, yet when you speak it shows its face.',
      retold: 'He explains yesterday’s poem to her: if the heart lives anywhere, it lives in the voice. He believes something divine can live inside a work of art, and that Elma is always somewhere in his words. The ink is running low.' },
    { id: 'august-8', date: '8/8', place: 'Visby, Gotland', jp: '八月、某、月明かり', en: 'August, That Place, Moonlight', video: 'Vs5NViM8TSY',
      match: 'The song, dated the day before, tells the same night.',
      quote: '一年だ。この一年が僕の一生だ。',
      quoteEn: 'One year. This one year is my whole life.',
      retold: 'He has stayed in Visby too long, and will go back to Stockholm, where he lived as a child. He remembers the night a year ago when he ran from his job and rode his bicycle under the moon without thinking of anything.' },
    { id: 'august-31', date: '8/31', place: 'The first of two', jp: '8/31', en: 'instrumental', spotify: '6nrImcv9m7yG4DbAxE5j8S',
      match: 'The song carries the letter’s date. Its subtitle is about footsteps on the cobblestones of Gamla Stan, Stockholm.',
      quote: 'エルマ、この箱に入れた詩と曲は全て君のものだから、自由にしてくれて良い。',
      quoteEn: 'Elma, the poems and songs in this box are all yours, so do whatever you like with them.',
      retold: 'The pen is almost dry and the writing has started to fade. He is packing the poems and photographs into the box for her. He has no kind words for himself, only for what he is leaving in her hands.' },
    { id: 'august-31-elma', date: '8/31', place: 'The last letter', jp: 'エルマ', en: 'Elma', spotify: '5YCwibP7MrreKevBdimMZU',
      match: 'The song has the same date and her name.',
      quote: 'あの時触れた君の詩に、僕は月明かりを見たんだ。夜しか照らさない無謬の光だ。',
      quoteEn: 'In the poem of yours I touched that day, I saw moonlight. A faultless light that shines only at night.',
      retold: 'He asks her not to read this as despair. The songs are the shape of his life, so there is nobody else he could give them to. He had stopped writing once, and it was reading one of her poems that made him begin again.' }
  ],
  // Songs from the same box that no source ties to a letter of their own.
  loose: [
    { jp: '踊ろうぜ', en: 'I’ll Dance', spotify: '1yISTmavzT0lQ1o0VZZK6M', lyrics: 'https://yorushika.com/lyrics/detail/15/',
      line: '今から少しだけ踊ろうぜ', lineEn: 'Let’s dance, just for a little while, starting now.',
      essence: 'He laughs at the person he was when he chose music and showed off his guitar. Everything he wanted to say has blown away or turned to ash. He will quit, he says, once he can draw her exactly as he remembers. Until then there is nothing left to hide, so they may as well dance till morning.' },
    { jp: 'パレード', en: 'Parade', video: 'ry3Tupx4BL4',
      line: '一人ぼっちのパレードを', lineEn: 'A parade for one.',
      essence: 'If the heart is anywhere, it is just below the throat, where words are made. He knows that age will take her face from him, so he copies the way she wrote and carries the memory along like a procession with nobody else in it. He asks for only a little longer.' },
    { jp: 'だから僕は音楽を辞めた', en: 'That’s Why I Gave Up on Music', video: 'KTZ-y85Erus',
      line: '売れることこそがどうでもよかったんだ', lineEn: 'Selling was the very thing that did not matter to me.',
      essence: 'He says he does not care about love, truth, people or getting the words right, and each time it sounds less true. Under the anger is envy of anyone who looks happy, a fear of growing old, and a habit of tapping piano keys on the desk that he cannot break. He did believe in something once, and wrote her again and again. Losing that is why he stopped.' }
  ],
  letterSources: [
    ['月宵, story guide', 'https://note.com/tsukiyoi_/n/n64e502a2479b'],
    ['日之丸記, notes on Amy', 'https://he-normal.hateblo.jp/entry/20191102/1572678735'],
    ['おとひろば, timeline', 'https://usg-0v0.hatenablog.com/entry/yorushika_725'],
    ['Bilibili, Chinese translation', 'https://www.bilibili.com/opus/357672004400809706']
  ],

  // Where the letters were written, [longitude, latitude], in the order of the journey. near: true means the exact spot is not known.
  route: [
    { name: 'Lund', at: [13.19, 55.7], letters: ['april-20'], side: 1 },
    { name: 'on the way', at: [14.5, 57.15], letters: ['may-6'], near: true, side: 1 },
    { name: 'Linköping', at: [15.62, 58.41], letters: ['may-17'], side: -1 },
    { name: 'Stockholm', at: [18.07, 59.33], letters: ['may-29'], side: -1 },
    { name: 'Visby', at: [18.29, 57.64], letters: ['june-26', 'august-8'], side: -1 },
    { name: 'Fårö', at: [19.12, 57.93], letters: ['july-13'], side: 1 }
  ],

  // Background music: an original piece for this site, on repeat. volume is out of 100.
  music: { file: 'audio/moonlit-desk.mp3', volume: 10 },

  // Songs from 幻燈, in album order. sure: true means the book's publisher names the pairing. The others have no confirmed source,
  // so they carry the song itself: essence is its meaning retold in new words, line is one short quoted lyric.
  book: [
    { id: 'bremen', jp: 'ブレーメン', en: 'Bremen', video: 'oy6MDr6I6rM', sure: true, ground: '#5d7a6d',
      work: 'The Bremen Town Musicians', by: 'The Brothers Grimm',
      about: 'A donkey, a dog, a cat and a rooster have grown too old to be useful, so they leave home together to become musicians in Bremen. They never actually get there.', words: 'This one starts from an ending that never happens. The animals set out for Bremen and stop at a house in the woods, because the company turned out to matter more than the city. The song has the same shrug in it: a loose, easy groove for people who have decided to enjoy the walk.' },
    { id: 'chinokate', jp: 'チノカテ', en: 'Chinokate', video: 'Fq55MMfHoJg', sure: true, ground: '#9a7c62',
      work: 'The Fruits of the Earth', by: 'André Gide',
      about: 'The title is 地の糧, the book’s Japanese name, spelled out by sound. Gide asks the reader to finish the book, throw it away and go outside. The publisher brought the Japanese paperback back into print in 2023, alongside this album, after about forty years.', words: 'Gide’s book wants to be left behind once it has done its work, which is a brave thing for a book to ask. As a song it becomes a door left open. It was written into the summer of 2022 as the theme for the television drama 魔法のリノベ, a story about rebuilding houses.' },
    { id: 'howl-at-the-moon', jp: '月に吠える', en: 'Howl at the Moon', video: 'wCN9WliV-ew', sure: true, ground: '#3d5c74',
      work: 'Howling at the Moon', by: 'Hagiwara Sakutarō',
      about: 'The song takes its name from Hagiwara’s first poetry collection, published in 1917. In its preface, a dog howls at the moon because it is frightened of its own shadow.', words: 'The moon is usually gentle in Yorushika’s songs. Here it is something to be uneasy about. The bass prowls, the voice stays low, and Hagiwara’s frightened dog is never far away. Best heard at night, with the lights off.' },
    { id: '451', jp: '451', en: '451', video: 'RmYdZZLOYA8', sure: false, ground: '#5a4650',
      lyrics: 'https://yorushika.com/lyrics/detail/52/',
      line: '奥の奥に燻ぶる魂に', lineEn: 'To the soul still smouldering, deep, deep inside.',
      essence: 'He has been staring at the sun, and it has started a small fire in his chest. When the paper under his fingertip finally catches, people crowd round, shout, and look for his reasons, and he finds them far stranger than himself. So he keeps going: burn it, dance, love the joy and the sorrow alike. By the end the burning has become a way of making something. What he wants to reach is the part of a person that is still glowing under the ash.', words: 'The first Yorushika song with n-buna, the composer, as its main singer, and suis singing behind him.' },
    { id: 'matasaburo', jp: '又三郎', en: 'Matasaburō', video: 'siNFnlqtd8M', sure: true, ground: '#6f8a5c',
      work: 'Matasaburō of the Wind', by: 'Miyazawa Kenji',
      about: 'A strange new boy arrives at a tiny mountain school along with a great wind. The other children decide he must be the wind’s own child.', words: 'A wind song that asks to be played loud. Miyazawa’s boy comes with a storm and leaves with one, and nobody can prove what he was. This was the first of the band’s run of songs drawn from literature, released in June 2021.' },
    { id: 'old-man-and-the-sea', jp: '老人と海', en: 'The Old Man and the Sea', video: 'WwnZeQiI6hQ', videoLabel: 'Play the official upload', sure: true, ground: '#2f6a82',
      work: 'The Old Man and the Sea', by: 'Ernest Hemingway',
      about: 'An old fisherman who has caught nothing for weeks rows out alone and hooks a marlin longer than his boat.', words: 'Hemingway’s fisherman goes too far out, and that is where the song goes too. Where the novel is a fight, the song feels more like drifting past the last buoy and not minding. It followed 又三郎 by two months.' },
    { id: 'left-right-confusion', jp: '左右盲', en: 'Left-Right Confusion', video: '1IlTeOMCNJU', sure: true, ground: '#6d6f8f',
      work: 'The Happy Prince', by: 'Oscar Wilde',
      about: 'A golden statue sees how poor his city is. He asks a swallow to carry away his jewels and his gold leaf, piece by piece, until neither of them has anything left.', words: 'Wilde’s prince gives himself away a piece at a time, and the song borrows that shape for losing someone. It was the theme of the 2022 film 今夜、世界からこの恋が消えても, about a girl whose memory resets every night.' },
    { id: 'algernon', jp: 'アルジャーノン', en: 'Algernon', video: '_9_rUFrgLI8', sure: false, ground: '#8a86a0',
      lyrics: 'https://yorushika.com/lyrics/detail/60/',
      line: '長い迷路の先も恐れないままで', lineEn: 'Still not afraid of what lies at the end of the long maze.',
      essence: 'Someone was given a heart, eyes, a name and hands by another person, and wonders why. They watch that person change, so slowly that it is like watching bread rise, running on through a long maze. There may be people too far ahead to catch and walls too high to climb, and perhaps even this person will give up one day. Both of them are gradually forgetting and falling asleep. Even so, the one ahead keeps running, lost now and then, and unafraid.', words: 'It was the theme for the 2023 drama 夕暮れに、手をつなぐ.' }
  ],
  source: 'https://www.shinchosha.co.jp/news/article/2992/',

  things: [
    { id: 'summer-grass', jp: '夏草が邪魔をする', en: 'The Summer Grass Is Getting in My Way', kind: 'Mini album', date: '28 June 2017', video: '6EgbGnSJnS4',
      about: 'A cattleya and a handful of summer grass. カトレア is the second track on this first release, so its flower stands here.' },
    { id: 'loser-dog', jp: '負け犬にアンコールはいらない', en: 'A Loser Doesn’t Need an Encore', kind: 'Mini album', date: '9 May 2018', video: 'Ckk9IJwDhNI',
      about: 'The word for a loser in the title, 負け犬, literally means a beaten dog. This one kept its microphone.' },
    { id: 'letter-box', jp: 'だから僕は音楽を辞めた', en: 'That’s Why I Gave Up on Music', kind: 'Album', date: '10 April 2019', video: 'JFFedRQpqg8', to: 'box',
      about: 'Amy’s letters to Elma. The first edition was packed as a wooden box of letters, lyrics and photographs of the towns he passed through.' },
    { id: 'elma-diary', jp: 'エルマ', en: 'Elma', kind: 'Album', date: '28 August 2019', video: 'I0KPgxLcGnk',
      to: 'elma', about: 'Elma’s diary and pen. The first edition included the diary she keeps while following Amy’s route.' },
    { id: 'cassette', jp: '盗作', en: 'Plagiarism', kind: 'Album', date: '29 July 2020', video: '8Zf66WSPU9E',
      about: 'A story about a man who steals music. The first edition came with a novel and a cassette of a boy playing the Moonlight Sonata.' },
    { id: 'cherry-branch', jp: '創作', en: 'Creation', kind: 'EP', date: '27 January 2021', video: 'GXf33fyxr1M',
      about: 'Cherry blossom kept in an ink bottle, for 春泥棒, the spring thief on this EP.' },
    { id: 'magic-lantern', jp: '幻燈', en: 'Magic Lantern', kind: 'Music art book', date: '5 April 2023', video: 'cEeTW4C2GA0', to: 'book',
      about: 'A 幻燈 is a magic lantern, an early slide projector. The album came out as a book of paintings by Katō Ryū, and until March 2026 you heard it by pointing a phone at the pages. The lantern here is the copper one from the painting on its cover, and it lights the picture book.' },
    { id: 'second-person', jp: '二人称', en: 'Second Person', kind: 'Album', date: '4 March 2026', video: 'JgKtNEUl3-Q',
      about: 'A bundle of envelopes. The album’s companion novel is told through letters, and arrives as 32 envelopes for you to open yourself.' },
    { id: 'radio', jp: 'ラジオ', en: 'Outside the albums', loose: true, to: 'radio',
      about: 'An old radio for everything that is not on a Yorushika album: the covers they made for other artists’ tribute albums, and the songs suis has sung with other people.' }
  ]
};
