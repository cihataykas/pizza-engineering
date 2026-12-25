import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `import { connect } from 'node:net'

const mia = connect(3000, 'mia.example', () => {
  // The handshake is done. Counting and sending again happens for us.
  mia.write('five boxes of pizza')
  mia.end()
})

mia.on('error', () => console.log('Mia does not answer'))`

export const script = buildScript([
  chapter('First say hello', 'Önce selam ver', [
    cue('open', 6.5,
      'Mia ordered five boxes. How can we be sure that every one of them arrives?',
      'Mia beş kutu istedi. Hepsinin ulaştığından nasıl emin oluruz?'),
    cue('hello', 5,
      'Before we send anything, we ask: Mia, can you hear me?',
      'Bir şey göndermeden önce soruyoruz: Mia, beni duyuyor musun?'),
    cue('yes', 5,
      'Yes! And can you hear me? Yes! Now both sides are sure.',
      'Evet! Sen beni duyuyor musun? Evet! Artık iki taraf da emin.'),
  ]),
  chapter('Count every box', 'Her kutuyu say', [
    cue('send', 6,
      'Now the numbered boxes go out. For every box, Mia sends back: I got it.',
      'Şimdi numaralı kutular yola çıkıyor. Mia her kutu için haber veriyor: aldım.'),
    cue('lost', 7,
      'Box 3 falls off. 4 and 5 arrive, but Mia keeps saying: I am still waiting for 3.',
      '3 numara düşüyor. 4 ve 5 geliyor ama Mia hep aynı şeyi söylüyor: hâlâ 3’ü bekliyorum.'),
    cue('again', 6.5,
      'So we send box 3 once more. Now everything is there, and in the right order.',
      'Biz de 3 numarayı yeniden yolluyoruz. Artık hepsi tamam, hem de doğru sırada.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 6,
      'This is TCP. The hello in three steps is called the three-way handshake.',
      'Bunun adı TCP. Üç adımlık selamlaşmaya three-way handshake denir.'),
    cue('where', 7,
      'E-mails, files and most web pages travel this way. Not one letter may be missing.',
      'E-postalar, dosyalar ve çoğu web sayfası böyle gider. Tek harf bile eksik olamaz.'),
    cue('speed', 6.5,
      'TCP also watches the road. When boxes get lost, it sends fewer at a time.',
      'TCP yolu da izler. Kutular kaybolunca bir seferde daha az gönderir.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('wait', 7,
      'But all this has a price. Boxes 4 and 5 are here, and still must wait for number 3.',
      'Ama bunun bir bedeli var. 4 ve 5 burada ama yine de 3’ü beklemek zorunda.'),
    cue('give', 7,
      'And it cannot do magic. If the line stays dead, TCP gives up and tells the program.',
      'Sihir de yapamaz. Hat hiç düzelmezse TCP vazgeçer ve programa haber verir.'),
    cue('recap', 6.5,
      'TCP in one line: say hello, count the boxes, and send again what got lost.',
      'Tek cümleyle TCP: selam ver, kutuları say, kaybolanı yeniden yolla.'),
  ]),
])
