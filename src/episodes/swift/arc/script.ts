import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `final class Room {
  deinit { print("Light off") }
}

var first: Room? = Room()  // count: 1
var second = first         // count: 2

first = nil                // count: 1
second = nil               // count: 0, prints "Light off"`

export const script = buildScript([
  chapter('Who turns it off?', 'Kim kapatacak?', [
    cue('open', 6.5,
      'Three friends sit in the cellar, and the light is on. When should it go off?',
      'Üç arkadaş mahzende oturuyor, ışık açık. Işık ne zaman kapanmalı?'),
    cue('early', 5,
      'Turn it off too early, and somebody sits in the dark.',
      'Çok erken kapatırsan biri karanlıkta kalır.'),
    cue('late', 5.5,
      'Forget about it, and it burns all night in an empty room.',
      'Unutursan boş odada bütün gece yanar.'),
  ]),
  chapter('A counter at the door', 'Kapıda bir sayaç', [
    cue('count', 6,
      'So we hang a counter at the door. Come in: plus one. Go out: minus one.',
      'O zaman kapıya bir sayaç asalım. Giren bir artırır, çıkan bir azaltır.'),
    cue('zero', 7,
      'The last one leaves, and the number is zero. The light goes off at that very moment.',
      'Son kişi çıkıyor ve sayı sıfır oluyor. Işık tam o anda sönüyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 8,
      'In Swift this is ARC, automatic reference counting. It counts how many places hold an object.',
      'Swift’te bunun adı ARC, yani otomatik referans sayımı. Bir nesneyi kaç yerin tuttuğunu sayar.'),
    cue('compiler', 7,
      'You do not write the plus and the minus. The compiler adds them to your code for you.',
      'Artıyı ve eksiyi sen yazmazsın. Onları koduna derleyici ekler.'),
    cue('free', 7,
      'At zero, the memory is free at once. Nobody has to come by later to look for rubbish.',
      'Sıfırda bellek hemen boşalır. Sonradan birinin gelip çöp araması gerekmez.'),
    cue('class', 7.5,
      'It counts objects made from a class. A struct is copied, so it has no counter of its own.',
      'Class’tan yapılan nesneleri sayar. Struct kopyalanır, bu yüzden kendi sayacı yoktur.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('stay', 7,
      'Our guests all go home in the end. Two objects that hold each other never reach zero.',
      'Bizim müşteriler sonunda evine gider. Birbirini tutan iki nesne ise hiç sıfıra inmez.'),
    cue('recap', 5,
      'ARC in one line: the last one out turns off the light.',
      'Tek cümleyle ARC: son çıkan ışığı kapatır.'),
  ]),
])
