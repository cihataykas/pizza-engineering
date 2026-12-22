import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `// Same kind in the same place: the <p> stays, only its text changes.
<p>{price}</p>

// Another kind: the shelf goes, with everything on it.
{open ? <Shelf /> : <Table />}`

export const script = buildScript([
  chapter('Real things are heavy', 'Gerçek eşya ağırdır', [
    cue('open', 6,
      'Real things stand in our window: a sign, and a shelf with three pizzas.',
      'Vitrinimizde gerçek eşyalar var: bir tabela ve üstünde üç pizza olan bir raf.'),
    cue('heavy', 6,
      'Moving real things is slow and heavy work. Drawing on paper is quick.',
      'Gerçek eşyayı taşımak yavaş ve zordur. Kâğıda çizmek ise hızlıdır.'),
    cue('copy', 7,
      'So the owner keeps a copy on paper. It shows what is there, and what is inside what.',
      'O yüzden dükkân sahibi kâğıtta bir kopya tutuyor. Ne var, ne neyin içinde, hepsi orada.'),
  ]),
  chapter('Compare from the top', 'Yukarıdan başla, karşılaştır', [
    cue('second', 7.5,
      'Something should change. The owner draws a second copy, and compares the two from the top.',
      'Bir şey değişecek. Dükkân sahibi ikinci bir kopya çiziyor ve ikisini yukarıdan aşağı karşılaştırıyor.'),
    cue('same-kind', 7,
      'There was a sign, and there still is a sign. So it stays, and only its words change.',
      'Tabela vardı, yine tabela var. Demek ki yerinde kalır, yalnızca yazısı değişir.'),
    cue('other-kind', 7.5,
      'There was a shelf, but now there is a table. So the shelf goes, with everything on it.',
      'Raf vardı ama şimdi masa var. O zaman raf gider, üstündeki her şeyle birlikte.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      'The copy on paper is called the virtual DOM. The real page in the browser is the DOM.',
      'Kâğıttaki kopyanın adı virtual DOM. Tarayıcıdaki gerçek sayfa ise DOM’dur.'),
    cue('compare', 6,
      'Comparing the old copy with the new one is called reconciliation.',
      'Eski kopyayı yenisiyle karşılaştırmaya reconciliation denir.'),
    cue('forget', 7.5,
      'What goes away also forgets. If a text box is replaced, the words typed in it are lost.',
      'Giden her şey hafızasını da kaybeder. Yazı kutusu yenisiyle değişirse içine yazdıkların silinir.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('cost', 6,
      'The virtual DOM is not magic. Drawing and comparing take time too.',
      'Virtual DOM sihir değildir. Çizmek ve karşılaştırmak da zaman alır.'),
    cue('recap', 7,
      'The virtual DOM in one line: compare on paper, then touch only what is different.',
      'Tek cümleyle virtual DOM: kâğıtta karşılaştır, sonra yalnızca farklı olana dokun.'),
  ]),
])
