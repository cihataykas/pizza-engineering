import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `const [olives, setOlives] = useState(3)

<Sign>{olives}</Sign>
<Menu soldOut={olives === 0} />

<button onClick={() => setOlives(olives - 1)}>
  Use one jar
</button>`

export const script = buildScript([
  chapter('Three signs, three numbers', 'Üç tabela, üç sayı', [
    cue('open', 6,
      'There are 3 jars of olives left. Three signs in the shop say so.',
      'Dükkânda 3 kavanoz zeytin kaldı. Bunu gösteren üç tabela var.'),
    cue('use-one', 7,
      'One jar is used. The owner changes the sign in the window, and forgets the rest.',
      'Bir kavanoz bitiyor. Dükkân sahibi vitrini değiştiriyor, diğerlerini unutuyor.'),
    cue('use-all', 6,
      'Soon the olives are gone, but two signs still say 3.',
      'Az sonra zeytin tükeniyor. Ama iki tabelada hâlâ 3 yazıyor.'),
    cue('sad-guest', 6,
      'A guest believes the menu and orders olives. There are none.',
      'Müşteri menüye güvenip zeytinli pizza istiyor. Oysa zeytin yok.'),
  ]),
  chapter('Keep one number', 'Tek sayı tut', [
    cue('notebook', 6,
      'Let us keep the number in one place only: a notebook.',
      'Sayıyı yalnızca tek bir yerde tutalım: bir defterde.'),
    cue('follow', 7,
      'Every sign shows what the notebook says. Change it once, and they all change.',
      'Bütün tabelalar defterdeki sayıyı gösterir. Bir kez değiştir, hepsi değişsin.'),
    cue('sold-out', 6,
      'When it reaches 0, every sign says “sold out” together.',
      'Sayı 0 olunca bütün tabelalar aynı anda “bitti” der.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      'This is called state: what the app remembers right now, and what can change.',
      'Bunun adı state: uygulamanın şu an aklında tuttuğu, değişebilen bilgi.'),
    cue('rule', 7,
      'The rule is simple. Never repaint a sign by hand. Change the state, and the screen follows.',
      'Kural basit: tabelayı elle değiştirme. State’i değiştir, ekran ona uysun.'),
    cue('derived', 7,
      '“Sold out” is not another state. You can work it out from the number.',
      '“Bitti” yazısı ayrı bir state değildir. Onu sayıya bakarak bulabilirsin.'),
    cue('code', 9,
      'In React, useState gives you the number and a function that changes it.',
      'React’te useState sana sayıyı ve onu değiştiren bir fonksiyonu verir.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('forget', 8,
      'A notebook is still there tomorrow. State is lost when the page closes, unless you save it.',
      'Defter yarın da yerinde durur. State ise kaydetmezsen sayfa kapanınca silinir.'),
    cue('recap', 6,
      'State in one line: keep one true value, and let the screen follow it.',
      'Tek cümleyle state: doğru bilgiyi tek yerde tut, ekran ona uysun.'),
  ]),
])
