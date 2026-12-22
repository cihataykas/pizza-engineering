import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `.menu {
  display: grid;
  grid-template-columns: 1fr;
}

@media (min-width: 600px) {
  .menu { grid-template-columns: 1fr 1fr; }
}

@media (min-width: 900px) {
  .menu { grid-template-columns: repeat(4, 1fr); }
}`

/** The same rules as in the code above. */
export const columnsFor = (width: number) => (width >= 900 ? 4 : width >= 600 ? 2 : 1)

export const script = buildScript([
  chapter('One size for all', 'Herkese tek boy', [
    cue('open', 6,
      'The owner prints one big menu. On the wall it looks great.',
      'Dükkân sahibi tek bir büyük menü bastırıyor. Duvarda çok güzel duruyor.'),
    cue('hangs', 7,
      'But on the tables it sticks out on both sides. The small table disappears.',
      'Ama masalarda iki yandan taşıyor. Küçük masa altında kayboluyor.'),
    cue('shrink', 7,
      'Shall we shrink it until it fits? Then nobody can read it.',
      'Sığana kadar küçültelim mi? O zaman da kimse okuyamaz.'),
  ]),
  chapter('Let the cards flow', 'Kartlar yerine göre dizilsin', [
    cue('cut', 7,
      'So let us cut the menu into cards. Cards can fill the space that is there.',
      'O zaman menüyü kartlara ayıralım. Kartlar eldeki yere göre dizilebilir.'),
    cue('columns', 8,
      'One column on the small table, two on the big table, and four on the wall.',
      'Küçük masada bir sütun, büyük masada iki, duvarda dört.'),
    cue('same', 7,
      'It is still one menu: the same cards, in the same order. Only the layout changes.',
      'Menü yine aynı menü: aynı kartlar, aynı sıra. Yalnızca dizilişi değişiyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      'On the web this is called responsive design: one page for every screen.',
      'Web’de buna responsive design denir: her ekrana uyan tek bir sayfa.'),
    cue('breakpoint', 9,
      'The width where the layout changes is called a breakpoint. Here they are 600 and 900.',
      'Dizilişin değiştiği genişliğe breakpoint denir. Burada 600 ve 900.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('turn', 8,
      'A table never changes its size. A screen does: people turn the phone, or resize the window.',
      'Masanın boyu değişmez. Ekranınki değişir: telefon yan çevrilir, pencere küçültülür.'),
    cue('finger', 8,
      'And size is not everything. A finger needs a bigger button than a mouse does.',
      'Üstelik mesele yalnızca boyut değil. Parmak, fareden daha büyük bir düğme ister.'),
    cue('recap', 6,
      'Responsive design in one line: let the page fit the screen.',
      'Tek cümleyle responsive design: sayfa ekrana uysun.'),
  ]),
])
