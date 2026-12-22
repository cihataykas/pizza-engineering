import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `@Model
final class Order {
    var pizza: String
    var isOpen = true

    init(pizza: String) { self.pizza = pizza }
}

struct OpenOrders: View {
    @Query(filter: #Predicate<Order> { $0.isOpen }) var orders: [Order]

    var body: some View { List(orders) { Text($0.pizza) } }
}`

export const script = buildScript([
  chapter('Gone in the morning', 'Sabaha hiçbiri yok', [
    cue('open', 5.5,
      'All day the orders lie on the counter as loose notes.',
      'Siparişler bütün gün tezgâhın üstünde, dağınık notlar hâlinde duruyor.'),
    cue('gone', 7,
      'In the evening the counter is wiped clean. In the morning not one order is left.',
      'Akşam tezgâh siliniyor. Sabah tek bir sipariş bile kalmamış.'),
    cue('ask', 6,
      'A guest asks for yesterday’s pizza. Nobody remembers which one it was.',
      'Bir müşteri dünkü pizzadan istiyor. Hangisiydi, kimse hatırlamıyor.'),
  ]),
  chapter('A cabinet full of cards', 'Kart dolu bir dolap', [
    cue('card', 7.5,
      'So we decide what a card looks like. Every order becomes such a card and goes into a drawer.',
      'Önce bir kartın nasıl olacağına karar verelim. Her sipariş böyle bir kart olup çekmeceye girsin.'),
    cue('board', 7.5,
      'A board on the wall shows all open orders. A new card in the drawer appears there by itself.',
      'Duvardaki pano açık siparişleri gösteriyor. Çekmeceye giren yeni kart orada kendiliğinden beliriyor.'),
    cue('link', 5.5,
      'And each guest has a card too, tied to all of their orders.',
      'Her müşterinin de bir kartı var. Bütün siparişlerine iple bağlı.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7.5,
      'On the iPhone this is called SwiftData. The card is a model, and it is saved on the device.',
      'iPhone’da bunun adı SwiftData. Karta model denir ve cihazda saklanır.'),
    cue('query', 7.5,
      'The board is a query: a question that stays open. When the data changes, the screen follows.',
      'Pano bir query’dir, yani hep açık duran bir soru. Veri değişince ekran da değişir.'),
    cue('migration', 7,
      'Want a new box on the card? Then the old cards must change too. That is a migration.',
      'Karta yeni bir kutu mu lazım? O zaman eski kartlar da değişmeli. Buna migration denir.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('here', 8,
      'All waiters share our cabinet. SwiftData lives on this one phone. Syncing with iCloud is optional.',
      'Bizim dolabı bütün garsonlar açabilir. SwiftData ise bu telefonda durur. iCloud ile eşitlemek isteğe bağlıdır.'),
    cue('recap', 6.5,
      'SwiftData in one line: describe the card, and the phone keeps it and shows it.',
      'Tek cümleyle SwiftData: kartı tarif et, telefon saklasın ve göstersin.'),
  ]),
])
