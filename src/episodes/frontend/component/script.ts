import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `function PizzaCard({ name, price }) {
  return (
    <div>
      <h2>{name}</h2>
      <PriceTag value={price} />
    </div>
  )
}

<PizzaCard name="Napoli" price={90} />
<PizzaCard name="Orto" price={75} />`

export const script = buildScript([
  chapter('Card by card', 'Kart kart', [
    cue('open', 5,
      'The owner is making menu cards for the shop window.',
      'Dükkân sahibi vitrin için menü kartları hazırlıyor.'),
    cue('first', 6,
      'Every card needs a frame, a picture, a name and a price.',
      'Her kartta bir çerçeve, bir resim, bir isim ve bir fiyat var.'),
    cue('rest', 7,
      'With five cards, that is 20 things to draw by hand.',
      'Beş kart olunca elle çizilecek 20 parça oluyor.'),
    cue('round', 6,
      'Now the owner wants round price tags. Every card must be fixed.',
      'Sonra fiyatlar yuvarlak olsun istiyor. Bütün kartlar düzeltilmeli.'),
    cue('missed', 6,
      'And one is easy to miss. Now the window does not match.',
      'Birini unutmak çok kolay. Şimdi vitrindeki kartlar birbirini tutmuyor.'),
  ]),
  chapter('Make a stencil', 'Bir kalıp yap', [
    cue('stencil', 6,
      'So the owner makes one stencil and leaves the changing parts blank.',
      'O zaman tek bir kalıp yapıyor ve değişen yerleri boş bırakıyor.'),
    cue('stamp', 7,
      'Fill in a name and a price, and the card is ready. Then the next one.',
      'İsmi ve fiyatı yazınca kart hazır. Sonra sıradaki.'),
    cue('change', 7,
      'To make the tags round, change the stencil once. Every card follows.',
      'Fiyatı yuvarlak yapmak için kalıbı bir kez değiştir. Bütün kartlar değişir.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      'In frontend, this stencil is called a component. You write it once and use it often.',
      'Frontend’de bu kalıba component denir. Bir kez yazar, birçok yerde kullanırsın.'),
    cue('props', 6,
      'The values that fill the blanks are called props.',
      'Boşlukları dolduran değerlere de props denir.'),
    cue('nesting', 7,
      'Components can hold other components: a menu holds cards, a card holds a price tag.',
      'Component’ler iç içe olabilir: menüde kartlar, kartta fiyat etiketi var.'),
    cue('code', 9,
      'In React, a component is a function. Its props come in, and a piece of the page comes out.',
      'React’te component bir fonksiyondur. Props girer, sayfanın bir parçası çıkar.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('alive', 8,
      'A printed card never changes. A component stays alive and updates when its props change.',
      'Basılı kart bir daha değişmez. Component ise props değişince kendini yeniler.'),
    cue('recap', 6,
      'Component in one line: build a piece once, then reuse it.',
      'Tek cümleyle component: parçayı bir kez yap, tekrar tekrar kullan.'),
  ]),
])
