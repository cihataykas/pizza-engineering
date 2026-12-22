import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `// orders.ts: everything about orders lives here (high cohesion)
const orders = new Map<number, { pizza: string; price: number }>()

export function priceOf(orderId: number) {
  return orders.get(orderId)?.price ?? 0
}

// payments.ts: it asks one question and knows nothing else (low coupling)
import { priceOf } from './orders'

export function pay(orderId: number, money: number) {
  return money - priceOf(orderId) // the change
}`

export const script = buildScript([
  chapter('Drawers on a string', 'İple bağlı çekmeceler', [
    cue('open', 7,
      'The cook needs one spoon. They pull one drawer, and all four fly open.',
      'Aşçıya bir kaşık lazım. Tek çekmeceyi çekiyor, dördü birden açılıyor.'),
    cue('strings', 6,
      'The drawers are tied together. Touch one, and you shake the rest.',
      'Çekmeceler birbirine bağlı. Birine dokununca hepsi sallanıyor.'),
    cue('mixed', 7,
      'And each one holds a bit of everything: spoons, spices, receipts, towels.',
      'Üstelik her birinde her şeyden biraz var: kaşık, baharat, fiş, bez.'),
  ]),
  chapter('Cut, then sort', 'Önce kes, sonra ayır', [
    cue('cut', 6,
      'First we cut the strings. Now each drawer opens on its own.',
      'Önce ipleri kesiyoruz. Artık her çekmece tek başına açılıyor.'),
    cue('sort', 7,
      'Then we sort. Spoons with spoons, spices with spices, paper with paper.',
      'Sonra ayırıyoruz. Kaşıklar bir yere, baharatlar bir yere, fişler bir yere.'),
  ]),
  chapter('Two real names', 'İki gerçek ad', [
    cue('coupling', 7,
      'How tightly the parts are tied together is called coupling. Keep it low.',
      'Parçaların birbirine ne kadar bağlı olduğuna coupling denir. Düşük olsun.'),
    cue('cohesion', 8,
      'How well the things in one part belong together is called cohesion. Keep it high.',
      'Bir parçadaki şeylerin birbirine ne kadar uyduğuna cohesion denir. Yüksek olsun.'),
    cue('code', 9,
      'Code has drawers too. If everything is tied, a small change in payments can break the menu.',
      'Kodun da çekmeceleri var. Her şey bağlıysa ödemede ufak bir değişiklik menüyü bozabilir.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('few', 8,
      'But code needs some strings. Payments must ask orders for the price. Keep them few and easy to see.',
      'Ama kodda hiç ip olmaz da olmaz. Ödeme, fiyatı siparişe sorar. Az ve görünür olsun.'),
    cue('tiny', 7,
      'And do not build a drawer for every spoon. Too many parts are hard to follow too.',
      'Her kaşığa ayrı çekmece de yapma. Çok fazla parçayı takip etmek de zordur.'),
    cue('recap', 7,
      'In one line: keep together what changes together, and keep the rest apart.',
      'Tek cümleyle: birlikte değişenler bir arada, gerisi ayrı dursun.'),
  ]),
])
