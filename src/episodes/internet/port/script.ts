import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `import { createServer } from 'node:net'

const pizza = createServer((guest) => guest.end('Hello, pizza here!'))
pizza.listen(3000)

const flowers = createServer()
flowers.on('error', (error) => console.log(error.code)) // EADDRINUSE
flowers.listen(3000)`

export const script = buildScript([
  chapter('Right house, wrong door', 'Doğru bina, yanlış kapı', [
    cue('open', 5.5,
      'The scooter found the right house. But this house has many doors.',
      'Scooter doğru binayı buldu. Ama bu binada bir sürü kapı var.'),
    cue('wrong', 7,
      'The address is the same for all of them. At the hairdresser, nobody ordered pizza.',
      'Hepsinin adresi aynı. Kuaförde kimse pizza istememiş.'),
  ]),
  chapter('A number on every door', 'Her kapıya bir numara', [
    cue('number', 6,
      'So every door gets a number, and the box says: this house, door 3.',
      'Bu yüzden her kapıya bir numara veriyoruz. Kutuda da yazıyor: bu bina, kapı 3.'),
    cue('listen', 7,
      'Somebody must be waiting behind the door. If nobody is there, the box goes back.',
      'Kapının arkasında bekleyen biri olmalı. Kimse yoksa kutu geri gider.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      'On the internet, this number is the port. One computer has more than 65,000 of them.',
      'İnternette bu numaranın adı port. Bir bilgisayarda 65.000’den fazlası var.'),
    cue('known', 8,
      'Some are the same everywhere: 443 for secure web pages, 25 for e-mail between servers.',
      'Bazıları her yerde aynıdır: güvenli web sayfaları 443, server’lar arası e-posta 25.'),
    cue('reply', 7,
      'Your browser opens a door too, with a high number. That is where the answer comes in.',
      'Tarayıcın da büyük numaralı bir kapı açar. Cevap oradan içeri girer.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('taken', 7.5,
      'Two shops could share a door. Two programs usually cannot: the second one gets an error.',
      'İki dükkân bir kapıyı paylaşabilir. İki program çoğu zaman paylaşamaz: ikincisi hata alır.'),
    cue('closed', 6.5,
      'And every open door is a way in. So keep the ones closed that you do not need.',
      'Açık her kapı içeri giren bir yoldur. İhtiyacın olmayanları kapalı tut.'),
    cue('recap', 6,
      'Port in one line: the door number of a program.',
      'Tek cümleyle port: bir programın kapı numarası.'),
  ]),
])
