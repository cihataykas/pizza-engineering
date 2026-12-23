import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `// Stack: in at the end, out at the end
const plates = []
plates.push(1); plates.push(2); plates.push(3)
plates.pop()   // 3, the last one in

// Queue: in at the end, out at the front
const guests = []
guests.push(1); guests.push(2); guests.push(3)
guests.shift() // 1, the first one in`

export const script = buildScript([
  chapter('A pile and a line', 'Bir yığın, bir sıra', [
    cue('open', 6.5,
      'Clean plates go on a pile. Each new plate is put on top.',
      'Temiz tabaklar üst üste konuyor. Her yeni tabak en üste geliyor.'),
    cue('pile', 7.5,
      'The cook takes the top plate. So the last one in is the first one out.',
      'Aşçı en üstteki tabağı alıyor. Yani son giren ilk çıkıyor.'),
    cue('line', 8,
      'Guests are different. They stand in a line. The first one in is the first one out.',
      'Müşteriler öyle değil. Sıraya giriyorlar. Orada ilk giren ilk çıkıyor.'),
    cue('unfair', 7.5,
      'What if we served guests like plates? The first guest would wait all night.',
      'Müşterilere tabak gibi davransak ne olurdu? İlk gelen bütün gece beklerdi.'),
  ]),
  chapter('Their real names', 'Gerçek adları', [
    cue('name', 6,
      'The pile is called a stack. The line is called a queue.',
      'Yığının adı stack. Sıranın adı queue.'),
    cue('ends', 8,
      'Both do two things: one goes in, one comes out. The only question is at which end.',
      'İkisi de iki iş yapar: biri girer, biri çıkar. Tek soru, hangi uçtan çıktığı.'),
  ]),
  chapter('Inside a computer', 'Bilgisayarın içinde', [
    cue('undo', 8.5,
      'Undo is a stack. Each change goes on top, and undo takes back the last one. The back button does it too.',
      'Geri al düğmesi bir stack’tir: son değişiklik ilk geri alınır. Geri tuşu da öyle çalışır.'),
    cue('print', 7.5,
      'A printer keeps a queue. The page you send first is printed first.',
      'Yazıcı ise queue tutar. İlk gönderdiğin sayfa ilk basılır.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('leave', 8,
      'A guest can get tired and leave the line. In a simple queue, nobody leaves from the middle.',
      'Müşteri sıkılıp sıradan çıkabilir. Basit bir queue’da ise ortadan kimse çıkamaz.'),
    cue('full', 8,
      'And if more comes in than goes out, both keep growing until the memory is full.',
      'Giren çıkandan fazlaysa ikisi de büyür. Sonunda bellek dolar.'),
    cue('recap', 7.5,
      'In one line: a stack gives back the newest first, a queue gives back the oldest first.',
      'Tek cümleyle: stack önce en yeniyi verir, queue önce en eskiyi.'),
  ]),
])
