import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `const pizzas = 2 ** 10           // 1,024: ten toppings, each yes or no
const tests = 3 * 4 * 10         // 120: browsers, phones, languages
const passwords = 26 ** 8        // 208,827,064,576: eight small letters

// In how many orders can n stops be driven?
const orders = (n) => (n <= 1 ? 1 : n * orders(n - 1))

orders(3)  // 6
orders(10) // 3,628,800`

export const script = buildScript([
  chapter('A photo of every pizza', 'Her pizzanın fotoğrafı', [
    cue('open', 5.5,
      'We have 10 toppings. For each one, a guest says yes or no.',
      '10 çeşit malzememiz var. Müşteri her biri için evet ya da hayır diyor.'),
    cue('want', 6.5,
      'The owner wants a photo of every possible pizza on the wall. How many is that?',
      'Dükkân sahibi, olabilecek her pizzanın fotoğrafını duvara asmak istiyor. Kaç tane eder?'),
  ]),
  chapter('Choices multiply', 'Seçimler çarpılır', [
    cue('two', 5.5,
      'With one topping there are 2 pizzas: with olives, or without.',
      'Tek malzemeyle 2 pizza olur: zeytinli ya da zeytinsiz.'),
    cue('double', 7,
      'A second topping makes 4 of them, a third makes 8. Each one doubles the number.',
      'İkinci malzemeyle 4, üçüncüyle 8 olur. Her yeni malzeme sayıyı ikiye katlar.'),
    cue('all', 5,
      'With 10 toppings we need 1,024 photos. The wall is full.',
      '10 malzemeyle 1.024 fotoğraf gerekir. Duvar doldu.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      'Counting what is possible, without writing it all down, is called combinatorics.',
      'Her şeyi tek tek yazmadan kaç olasılık olduğunu saymaya combinatorics denir.'),
    cue('write', 7,
      'The first rule: multiply the choices. Ten times a 2 is written with a small 10.',
      'İlk kural: seçimleri çarp. On kere yan yana 2, küçük bir 10 ile yazılır.'),
    cue('order', 8,
      'In a line, the choices get fewer: 3 for the first place, then 2, then 1. That makes 6 orders.',
      'Sıraya dizerken seçim azalır: ilk yere 3, sonra 2, sonra 1. Toplam 6 sıralama eder.'),
  ]),
  chapter('Where engineers use it', 'Mühendis bunu nerede kullanır?', [
    cue('use1', 8,
      '3 browsers, 4 phones and 10 languages make 120 cases to test. So teams pick the important ones.',
      '3 tarayıcı, 4 telefon, 10 dil: test edilecek 120 durum. Bu yüzden ekipler önemli olanları seçer.'),
    cue('use2', 8.5,
      'A password with 8 small letters: 209 billion possibilities. With 12 letters: 95 quadrillion.',
      '8 küçük harfli bir şifre için 209 milyar olasılık var. 12 harfle 95 katrilyon.'),
    cue('use3', 9,
      '10 stops can be driven in 3,628,800 orders. So a courier app looks for a good one, not for all.',
      '10 durak 3.628.800 sırayla gezilebilir. Kurye uygulaması hepsine bakmaz, iyi birini arar.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('likely', 7,
      'It counts what is possible, not what is likely. Many people simply take pizza123.',
      'Olabilecekleri sayar, ne kadar olası olduklarını değil. Birçok kişi pizza123 yazıp geçer.'),
    cue('recap', 6.5,
      'Combinatorics in one line: multiply the choices, and see how fast it grows.',
      'Tek cümleyle combinatorics: seçimleri çarp, ne kadar hızlı büyüdüğünü gör.'),
  ]),
])
