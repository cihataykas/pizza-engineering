import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `function PriceList({ pizzas }) {
  return pizzas.map((pizza) => (
    <li key={pizza.id}>
      {pizza.name}: {pizza.price}
    </li>
  ))
}`

export const script = buildScript([
  chapter('Paint it all again', 'Hepsini baştan boya', [
    cue('open', 5,
      'Twelve prices are painted on the shop window.',
      'Vitrinin camında on iki pizzanın fiyatı yazıyor.'),
    cue('change', 5,
      'Today just one of them changes: 90 becomes 100.',
      'Bugün yalnızca biri değişiyor: 90, 100 oluyor.'),
    cue('wipe', 5,
      'The owner wipes the whole window clean and starts over.',
      'Dükkân sahibi bütün camı silip baştan başlıyor.'),
    cue('repaint', 7,
      'Twelve prices are painted again. Eleven of them had not changed at all.',
      'On iki fiyat yeniden yazılıyor. Oysa on biri hiç değişmemişti.'),
  ]),
  chapter('Sketch first', 'Önce taslak çiz', [
    cue('sketch', 6,
      'There is a smarter way. First, sketch the new window on paper.',
      'Daha akıllıca bir yol var. Önce yeni vitrinin taslağını kâğıda çiz.'),
    cue('compare', 7,
      'Then compare it with the old sketch and look for the difference.',
      'Sonra onu eski taslakla karşılaştır ve farkı bul.'),
    cue('patch', 6,
      'Only one price is different, so only one price gets painted.',
      'Farklı olan tek bir fiyat var. O zaman yalnızca o boyanır.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      'Turning your data into what people see on the screen is called rendering.',
      'Elindeki bilgiyi ekranda görünen hâle getirmeye rendering denir.'),
    cue('react', 8,
      'React works like our owner. It makes a new sketch, compares, and changes only what differs.',
      'React de böyle çalışır. Yeni taslağı çıkarır, karşılaştırır, sadece farkı değiştirir.'),
    cue('keys', 7,
      'Each pizza has its own key, so React can still find it when the order changes.',
      'Her pizzanın bir key’i vardır. Böylece sıra değişse de React onu tanır.'),
    cue('code', 9,
      'In code, you describe the whole list. React works out which part to repaint.',
      'Kodda bütün listeyi tarif edersin. Hangi parçanın boyanacağını React bulur.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('cost', 8,
      'Sketching is quick, but not free. With thousands of items, even comparing takes time.',
      'Taslak çizmek hızlıdır ama bedava değildir. Binlerce parçada karşılaştırmak da sürer.'),
    cue('recap', 6,
      'Good rendering in one line: change only what is different.',
      'Tek cümleyle iyi rendering: yalnızca farklı olanı değiştir.'),
  ]),
])
