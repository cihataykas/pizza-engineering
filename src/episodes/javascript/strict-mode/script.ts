import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `'use strict'

let napoli = 5
napoil = 4 // ReferenceError: napoil is not defined

const menu = Object.freeze({ price: 100 })
menu.price = 120 // TypeError: Cannot assign to read only property 'price'

// Without 'use strict', both lines say nothing:
// a new global variable appears, and the price stays 100.`

export const script = buildScript([
  chapter('The kitchen that says nothing', 'Hiç ses çıkarmayan mutfak', [
    cue('open', 5.5,
      'Leo wants to write that 5 Napoli are left. But he writes Napoil.',
      'Leo 5 Napoli kaldı diye yazmak istiyor. Ama Napoil yazıyor.'),
    cue('quiet', 7,
      'Nobody says a word. The kitchen just hangs up a new sign for Napoil and goes on.',
      'Kimse bir şey demiyor. Mutfak Napoil diye yeni bir tabela asıp devam ediyor.'),
    cue('late', 6,
      'In the evening, the numbers are wrong. And nobody knows where it began.',
      'Akşam sayılar tutmuyor. Nerede başladığını da kimse bilmiyor.'),
  ]),
  chapter('The strict kitchen', 'Sıkı mutfak', [
    cue('rule', 6.5,
      'So we hang a rule at the door: if something is wrong, ring the bell at once.',
      'O zaman kapıya bir kural asalım: yanlış bir şey varsa hemen zili çal.'),
    cue('bell', 7,
      'Leo writes Napoil again. This time, the bell rings: there is no pizza with that name!',
      'Leo yine Napoil yazıyor. Bu kez zil çalıyor: bu adda bir pizza yok!'),
    cue('glass', 8.5,
      'Or the price behind glass. Painting on the glass never changed it, but nobody said so. Now the bell rings.',
      'Ya da camın arkasındaki fiyat. Cama yazmak onu hiç değiştirmiyordu ama kimse söylemiyordu. Artık zil çalıyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 6,
      'In JavaScript, this rule is a line at the top of the file: use strict.',
      'JavaScript’te bu kural, dosyanın en üstündeki bir satırdır: use strict.'),
    cue('loud', 9.5,
      'It turns quiet mistakes into errors. And a function that is called alone no longer gets the whole shop as its this.',
      'Sessiz yanlışları hataya çevirir. Tek başına çağrılan bir fonksiyon da artık bütün dükkânı this olarak almaz.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('auto', 7,
      'Today, you often get it for free. In modules and in classes, strict mode is always on.',
      'Bugün çoğu zaman kendiliğinden gelir. Module’lerde ve class’larda strict mode hep açıktır.'),
    cue('first', 8.5,
      'In an old kind of script, you write it yourself. It must come first: after other code, it does nothing.',
      'Eski tür bir script’te kendin yazarsın. En başta durmalı: başka koddan sonra hiçbir işe yaramaz.'),
    cue('recap', 7,
      'Strict mode in one line: better a loud mistake now than a quiet one tonight.',
      'Tek cümleyle strict mode: şimdi ses çıkaran yanlış, akşam çıkan sessiz yanlıştan iyidir.'),
  ]),
])
