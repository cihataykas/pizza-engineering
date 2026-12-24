import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `const button = { x: 90, y: 460, width: 220, height: 80 }

function isInside(point, box) {
  return point.x >= box.x && point.x <= box.x + box.width
    && point.y >= box.y && point.y <= box.y + box.height
}

const finger = { x: 200, y: 500 }
isInside(finger, button) // true: the button was tapped`

export const script = buildScript([
  chapter('Which table?', 'Hangi masa?', [
    cue('open', 7,
      'The new waiter has a hot pizza. “For the table near the plant,” says the owner.',
      'Yeni garsonun elinde sıcak bir pizza var. Dükkân sahibi “Bitkinin yanındaki masaya” diyor.'),
    cue('lost', 7,
      'But there are five plants, and fourteen tables are near one. The pizza gets cold.',
      'Ama beş bitki var ve on dört masa bir bitkinin yanında. Pizza soğuyor.'),
  ]),
  chapter('Two numbers', 'İki sayı', [
    cue('count', 7,
      'So we count from the door: 3 to the right, then 2 down. Only one table is there.',
      'Kapıdan sayalım: 3 sağa, sonra 2 aşağı. Orada tek bir masa var.'),
    cue('swap', 7,
      'The order matters. 2 to the right and 3 down is another table, with other guests.',
      'Sıra önemli. 2 sağa, 3 aşağı gidersen başka bir masaya, başka müşterilere varırsın.'),
    cue('zero', 7.5,
      'And everyone must start at the same door. From the kitchen door, you end up elsewhere.',
      'Herkes aynı kapıdan başlamalı. Mutfak kapısından sayan başka bir yere varır.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      'These two numbers are called coordinates. First x, to the right. Then y, here down.',
      'Bu iki sayıya coordinates, Türkçede koordinat denir. Önce x, sağa. Sonra y, burada aşağı.'),
    cue('third', 7,
      'A third number, z, says how high something is, like the lamp above the table.',
      'Üçüncü bir sayı, z, bir şeyin ne kadar yüksekte olduğunu söyler. Masanın üstündeki lamba gibi.'),
  ]),
  chapter('Where engineers use it', 'Mühendis bunu nerede kullanır?', [
    cue('use1', 7.5,
      'When you tap a phone, the app gets two numbers. It checks which button is at that place.',
      'Telefona dokununca uygulama iki sayı alır. O yerde hangi buton var diye bakar.'),
    cue('use2', 7.5,
      'A picture is made of tiny squares, the pixels. Two numbers say which one gets which color.',
      'Resim küçük karelerden, yani piksellerden oluşur. Hangisinin boyanacağını iki sayı söyler.'),
    cue('use3', 7,
      'A map gives every place on Earth two numbers. Istanbul is 41 north and 29 east.',
      'Harita, Dünya’daki her yere iki sayı verir. İstanbul 41 kuzey, 29 doğudadır.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('flip', 7.5,
      'Careful: on most screens y grows down, in math class it grows up. And the Earth is a ball.',
      'Dikkat: Çoğu ekranda y aşağı doğru büyür, matematik dersinde yukarı. Dünya da düz değil, yuvarlak.'),
    cue('recap', 7.5,
      'Coordinates in one line: one zero and two numbers, and everybody finds the same place.',
      'Tek cümleyle coordinates: bir sıfır ve iki sayıyla herkes aynı yeri bulur.'),
  ]),
])
