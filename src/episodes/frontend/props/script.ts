import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `function MenuCard({ name, price }) {
  return (
    <div>
      <h2>{name}</h2>
      <p>{price}</p>
    </div>
  )
}

<MenuCard name="Verdura" price={80} />
<MenuCard name="Funghi" price={85} />`

export const script = buildScript([
  chapter('Always the same card', 'Hep aynı kart', [
    cue('open', 6,
      'The owner has a stencil for menu cards. Press it, and a card comes out.',
      'Dükkân sahibinin bir kart kalıbı var. Bastırınca bir menü kartı çıkıyor.'),
    cue('same', 7,
      'But Napoli and 90 are carved into it. So every card says the same thing.',
      'Ama kalıba “Napoli, 90” kazınmış. Bu yüzden bütün kartlar aynı çıkıyor.'),
    cue('guest', 6,
      'A guest wants Funghi, but the window knows only one pizza.',
      'Müşteri Funghi istiyor. Vitrin ise tek bir pizza biliyor.'),
  ]),
  chapter('Leave it blank', 'Yerini boş bırak', [
    cue('blank', 7,
      'So the owner cuts out two blanks: one for the name, one for the price.',
      'O zaman kalıpta iki boşluk açıyor: biri isim, biri fiyat için.'),
    cue('slips', 8,
      'Now a small slip goes in with each card. Same stencil, but a new card each time.',
      'Artık her kart için küçük bir kâğıt veriyor. Kalıp aynı, kart her seferinde farklı.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      'In frontend, the values you hand to a component are called props.',
      'Frontend’de bir component’e dışarıdan verdiğin değerlere props denir.'),
    cue('oneway', 7,
      'Props travel one way: from the parent, down to the card.',
      'Props tek yöne gider: onu kullanan üst component’ten karta doğru.'),
    cue('readonly', 8,
      'The card must not change them. Here it wrote its own price, and now it is wrong.',
      'Kart bunları değiştirmemeli. Burada kendi fiyatını yazdı ve artık yanlış.'),
    cue('ask', 8,
      'To change a price, change it in the owner’s list. Then the card is drawn again.',
      'Fiyat değişecekse sahibinin listesinde değişir. Sonra kart yeniden çizilir.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('more', 8,
      'A paper slip holds only words. Props can also carry a list, or even a function.',
      'Küçük kâğıda yalnızca yazı sığar. Props ise liste, hatta fonksiyon bile taşır.'),
    cue('recap', 6,
      'Props in one line: same component, different values from outside.',
      'Tek cümleyle props: component aynı, dışarıdan gelen değerler farklı.'),
  ]),
])
