import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `import { setImmediate } from 'node:timers/promises'

async function kneadAll(balls) {
  for (let i = 0; i < balls.length; i++) {
    knead(balls[i])

    // After every 100 balls, let the other callbacks have a turn
    if (i % 100 === 99) await setImmediate()
  }
}`

export const script = buildScript([
  chapter('A mountain of dough', 'Dağ gibi hamur', [
    cue('open', 6.5,
      'The shop is full, and the waiter is quick. Nobody waits longer than a moment.',
      'Dükkân dolu, garson da hızlı. Kimse bir andan fazla beklemiyor.'),
    cue('knead', 6.5,
      'Then the waiter starts to knead dough for a hundred pizzas, without a break.',
      'Sonra garson, hiç ara vermeden yüz pizzalık hamur yoğurmaya başlıyor.'),
    cue('frozen', 6,
      'Nobody can order, nobody can pay. One long job has stopped them all.',
      'Kimse sipariş veremiyor, kimse ödeyemiyor. Tek bir uzun iş herkesi durdurdu.'),
  ]),
  chapter('Small pieces, or other hands', 'Küçük parçalar ya da başka eller', [
    cue('pieces', 7.5,
      'Let us cut the dough into small pieces. After every piece, the waiter looks at the tables.',
      'Hamuru küçük parçalara bölelim. Garson her parçadan sonra masalara baksın.'),
    cue('give', 6.5,
      'Or we give all the dough to a baker in the back. Then the waiter is free.',
      'Ya da bütün hamuru arkadaki fırıncıya verelim. O zaman garson boşa çıkar.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7.5,
      'In Node.js this is called blocking the event loop. A long calculation holds the only thread.',
      'Node.js’te buna event loop’u bloklamak denir. Uzun bir hesap, tek thread’i meşgul eder.'),
    cue('examples', 6.5,
      'Sorting a huge list, or resizing a picture: that is computing, not waiting.',
      'Dev bir listeyi sıralamak ya da bir resmi küçültmek: bu hesaplamaktır, beklemek değil.'),
    cue('async', 7,
      'The word async does not help here. The calculation still runs on the same thread.',
      'Burada async kelimesi işe yaramaz. Hesap yine aynı thread’de çalışır.'),
    cue('ways', 6,
      'So split the work into small parts, or give it to a worker thread.',
      'O yüzden işi küçük parçalara böl ya da bir worker thread’e ver.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('cost', 7.5,
      'Splitting does not make the work any shorter. It only gives the others a turn in between.',
      'Bölmek işi kısaltmaz. Yalnızca arada başkalarına da sıra verir.'),
    cue('recap', 6,
      'Blocking the event loop in one line: one long job, and everybody waits.',
      'Tek cümleyle event loop’u bloklamak: tek bir uzun iş var ve herkes bekliyor.'),
  ]),
])
