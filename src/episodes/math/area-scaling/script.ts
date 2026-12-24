import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `const area = (diameter) => Math.PI * (diameter / 2) ** 2

area(30)     // about 707 square centimeters
2 * area(20) // about 628

// A picture twice as wide and twice as high
const bytes = (width, height) => width * height * 4
bytes(100, 100) // 40000
bytes(200, 200) // 160000: four times as much`

export const script = buildScript([
  chapter('One big or two small?', 'Bir büyük mü, iki küçük mü?', [
    cue('open', 7,
      'The same price: one pizza of 30 centimeters, or two of 20. Which is more pizza?',
      'Fiyat aynı: 30 santimlik bir pizza ya da 20 santimlik iki pizza. Hangisi daha çok?'),
    cue('guess', 5.5,
      'Two sounds better. 20 and 20 is 40, and 40 is more than 30.',
      'İki tane kulağa daha iyi geliyor. 20 artı 20, 40 eder. 40 da 30’dan büyük.'),
  ]),
  chapter('Count the squares', 'Kareleri say', [
    cue('squares', 7,
      'But we eat the whole area, not the width. So we cover the pizzas with small squares.',
      'Ama biz genişliği değil, bütün alanı yiyoruz. Pizzaların üstünü küçük karelerle kaplayalım.'),
    cue('result', 7,
      'The two small ones have 628 squares together. The big one alone has 707!',
      'İki küçükte toplam 628 kare var. Büyükte ise tek başına 707!'),
    cue('twice', 7,
      'Twice as wide is four times as much, because it grows to the side and also down.',
      'İki kat geniş olan dört kat büyüktür. Çünkü hem yana hem aşağıya büyür.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7.5,
      'This is called scaling. Make all lengths 3 times longer, and the area grows 3 times 3.',
      'Buna scaling, yani ölçekleme denir. Bütün uzunluklar 3 katına çıkarsa alan 3 kere 3 büyür.'),
    cue('circle', 7.5,
      'For a circle, take the radius times itself. A bit more than 3 of these squares fill it: pi.',
      'Dairede yarıçapı kendisiyle çarp. Bu kareden 3 taneden biraz fazlası daireyi doldurur: pi tane.'),
  ]),
  chapter('Where engineers use it', 'Mühendis bunu nerede kullanır?', [
    cue('use1', 7.5,
      'A photo with sides twice as long has four times the pixels, and needs four times the memory.',
      'Kenarları iki kat uzun olan fotoğrafta dört kat piksel vardır. Dört kat da bellek ister.'),
    cue('use2', 8,
      'On a sharp phone screen, 3 by 3 pixels sit where one was before. Icons need nine times as many.',
      'Keskin bir telefon ekranında eski bir pikselin yerinde 3’e 3 piksel durur. İkonlar dokuz kat piksel ister.'),
    cue('use3', 7.5,
      'A program for 3D printers knows: a solid cube twice as large needs eight times the plastic.',
      '3D yazıcı programı bilir: iki kat büyük, içi dolu bir küp sekiz kat plastik ister.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('crust', 8,
      'Not everything grows like the area. If a pizza is twice as wide, the crust is only twice as long.',
      'Her şey alan gibi büyümez. Pizza iki kat geniş olunca kenarı yalnızca iki kat uzar.'),
    cue('recap', 6.5,
      'Area and scaling in one line: sides 2 times as long, 2 times 2 as much inside.',
      'Tek cümleyle area ve scaling: kenar 2 kat uzarsa içi 2 kere 2 kat büyür.'),
  ]),
])
