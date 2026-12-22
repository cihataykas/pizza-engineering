import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `@Entity
data class Order(@PrimaryKey val id: Int, val pizza: String, val seat: Int)

@Dao
interface OrderDao {
    @Insert
    suspend fun add(order: Order)

    // Room checks this question while the app is being built.
    @Query("SELECT * FROM \`Order\` WHERE seat = :seat")
    fun ordersOf(seat: Int): Flow<List<Order>>
}`

export const script = buildScript([
  chapter('One wrong letter', 'Yanlış bir harf', [
    cue('open', 6.5,
      'All our orders are in one big notebook. It stays, even when the shop closes.',
      'Bütün siparişlerimiz tek bir büyük defterde. Dükkân kapansa da defter kalıyor.'),
    cue('ask', 8,
      'The notebook only answers exact questions. The waiter writes one wrong letter and gets nothing.',
      'Defter yalnızca tam doğru soruya cevap veriyor. Garson tek harfi yanlış yazınca bir şey çıkmıyor.'),
    cue('late', 5,
      'And we notice it only now, while a guest is waiting.',
      'Üstelik bunu ancak şimdi, müşteri beklerken fark ediyoruz.'),
  ]),
  chapter('A helper for the notebook', 'Deftere bir yardımcı', [
    cue('check', 7,
      'So the notebook gets a helper, who reads all our questions before the shop opens.',
      'Deftere bir yardımcı veriyoruz. Dükkân açılmadan önce bütün sorularımızı okuyor.'),
    cue('rows', 6.5,
      'The question is right now, and the helper brings the answer as finished cards.',
      'Artık soru doğru. Yardımcı da cevabı hazır kartlar hâlinde getiriyor.'),
    cue('live', 7,
      'When a new order is written down, the helper brings a new card without being asked.',
      'Deftere yeni bir sipariş yazılınca yardımcı sorulmadan yeni kartı getiriyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 8,
      'On Android this helper is called Room. That is just its name. It has nothing to do with rooms.',
      'Android’de bu yardımcının adı Room. İngilizcede “oda” demek ama odalarla bir ilgisi yok.'),
    cue('sqlite', 8,
      'Below it is SQLite, the database in your phone. Room checks the questions while the app is built.',
      'Altında telefondaki veritabanı SQLite var. Room, soruları daha uygulama derlenirken denetler.'),
    cue('flow', 7,
      'It can answer with a flow. Then the screen changes by itself when the data changes.',
      'Cevabı flow olarak verebilir. O zaman veri değişince ekran da kendiliğinden değişir.'),
    cue('main', 7.5,
      'Reading takes time. So normally Room refuses to work on the thread that draws the screen.',
      'Okumak zaman alır. Bu yüzden Room normalde ekranı çizen thread’de çalışmayı reddeder.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('migrate', 8,
      'We have one notebook, but every phone has its own. A new column needs written steps: a migration.',
      'Bizde tek defter var, telefonların her birinde ayrı bir tane. Yeni sütun için adımlar yazılır: migration.'),
    cue('recap', 6,
      'Room in one line: a helper that looks after the notebook in your phone.',
      'Tek cümleyle Room: telefonundaki deftere bakan yardımcı.'),
  ]),
])
