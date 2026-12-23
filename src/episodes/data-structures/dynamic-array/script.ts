import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `class DynamicArray {
  places = new Array(4)
  length = 0

  push(item) {
    if (this.length === this.places.length) {
      const bigger = new Array(this.places.length * 2)
      for (let i = 0; i < this.length; i++) bigger[i] = this.places[i]
      this.places = bigger
    }
    this.places[this.length] = item
    this.length += 1
  }
}`

export const script = buildScript([
  chapter('The counter is full', 'Tezgâh doldu', [
    cue('open', 7,
      'Finished pizzas wait on this counter, side by side, in order. It has four places.',
      'Hazır pizzalar bu tezgâhta yan yana, sırayla bekliyor. Tezgâhta dört yer var.'),
    cue('full', 5.5,
      'Now pizza number five is ready, and there is no free place.',
      'Beşinci pizza da hazır, ama boş yer kalmadı.'),
    cue('wall', 6,
      'We cannot make the counter longer. The fridge stands right next to it.',
      'Tezgâhı uzatamıyoruz. Hemen yanında buzdolabı duruyor.'),
  ]),
  chapter('Twice as long', 'İki kat uzun', [
    cue('move', 6,
      'So we set up a counter twice as long, and carry all four pizzas over.',
      'Biz de iki kat uzun bir tezgâh kuruyoruz ve dört pizzayı oraya taşıyoruz.'),
    cue('easy', 7.5,
      'That was work. But now there is room, and the next ones are put down in one move each.',
      'Bu bizi yordu. Ama artık yer var. Sıradakilerin her biri tek hareketle yerine konuyor.'),
    cue('why', 7,
      'With only one new place each time, we would carry everything again for every pizza.',
      'Her seferinde tek yer ekleseydik, her pizzada hepsini yeniden taşırdık.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      'This is a dynamic array. It keeps its items in one piece of memory, side by side.',
      'Bunun adı dynamic array. İçindekileri bellekte tek parça hâlinde, yan yana tutar.'),
    cue('grow', 8,
      'When it is full, it takes a piece that is often 1.5 or 2 times as long, and copies everything.',
      'O parça dolunca daha büyüğünü alır, çoğu zaman 1,5 ya da 2 katını. Sonra her şeyi oraya kopyalar.'),
    cue('rare', 6.5,
      'One add can be slow. But copies are rare, so on average an add stays cheap.',
      'Bazen tek bir ekleme yavaş olur. Ama kopyalama seyrektir, ortalamada ekleme ucuz kalır.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('empty', 7.5,
      'On a counter you see the empty places. In a computer nobody sees them, but they cost memory.',
      'Tezgâhtaki boş yerleri görürsün. Bilgisayarda onları kimse görmez, ama bellekte yer kaplarlar.'),
    cue('recap', 6.5,
      'Dynamic array in one line: a row that moves to a bigger place when it is full.',
      'Tek cümleyle dynamic array: dolunca daha büyük bir yere taşınan sıra.'),
  ]),
])
