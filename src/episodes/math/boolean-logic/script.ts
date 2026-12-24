import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `const pizzas = [
  { cheese: true, mushroom: false, olive: true },
  { cheese: true, mushroom: true, olive: false },
  { cheese: false, mushroom: false, olive: true },
]

const first = pizzas.filter((p) => p.cheese && !p.mushroom) // 1 pizza
const second = pizzas.filter((p) => p.cheese || p.olive) // 3 pizzas

// These two always give the same answer:
const a = (p) => !(p.mushroom || p.olive)
const b = (p) => !p.mushroom && !p.olive`

export const script = buildScript([
  chapter('Not that one!', 'O değil!', [
    cue('open', 7,
      '“With cheese, but no mushrooms!” Eight different pizzas are ready. Which ones fit?',
      '“Peynirli olsun ama mantarsız!” Sekiz farklı pizza hazır. Hangileri uyuyor?'),
    cue('wrong', 7.5,
      'The waiter picks one in a hurry: cheese, yes, but mushrooms too. Half right is still wrong.',
      'Garson aceleyle birini seçiyor: peynir var ama mantar da var. Yarısı doğru, yine yanlış.'),
  ]),
  chapter('Gates for pizzas', 'Pizzalar için kapılar', [
    cue('cheese', 7,
      'So we put up gates. The first one opens only for pizzas with cheese. Four are left.',
      'Kapılar kuralım. İlk kapı yalnızca peynirli pizzalara açılıyor. Dört tane kaldı.'),
    cue('not', 7,
      'The second gate turns the question around: no mushrooms! Two pizzas come through.',
      'İkinci kapı soruyu ters çeviriyor: mantar olmasın! İki pizza geçiyor.'),
    cue('either', 7,
      'The next guest says: cheese or olives. One of the two is enough, so six pizzas fit.',
      'Sıradaki müşteri “peynir ya da zeytin” diyor. İkisinden biri yeter, altı pizza uyuyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      'This is called Boolean logic, after George Boole. Every answer is true or false.',
      'Bunun adı Boolean logic. Adını George Boole’dan alır. Her cevap ya doğru ya yanlıştır.'),
    cue('three', 6,
      'AND needs both. OR needs at least one. NOT turns the answer around.',
      'AND ikisini de ister. OR en az birini ister. NOT cevabı ters çevirir.'),
  ]),
  chapter('Where engineers use it', 'Mühendis bunu nerede kullanır?', [
    cue('use1', 7,
      'A shop app filters like this: cheaper than 10 AND NOT sold out. Only two things stay.',
      'Alışveriş uygulaması böyle süzer: 10’dan ucuz AND NOT tükendi. Yalnızca iki ürün kalır.'),
    cue('use2', 7,
      'So does an alarm: the door is open AND the shop is closed. Only then does it ring.',
      'Alarm da öyle: kapı açık AND dükkân kapalı. Yalnızca o zaman çalar.'),
    cue('use3', 7.5,
      'And a chip is made of a huge number of such gates. Four of them can already add 1 and 1.',
      'Çip de böyle çok sayıda kapıdan oluşur. Dört tanesi bile 1 ile 1’i toplayabilir.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('talk', 7,
      '“Tea or coffee?” In talk we mean one of them. In a program, OR is also true for both.',
      '“Çay ya da kahve?” Konuşurken birini kastederiz. Programda OR, ikisi birden olunca da doğrudur.'),
    cue('recap', 6.5,
      'Boolean logic in one line: yes or no, put together with AND, OR and NOT.',
      'Tek cümleyle Boolean logic: AND, OR ve NOT ile birleşen evet ve hayırlar.'),
  ]),
])
