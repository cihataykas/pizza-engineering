import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `class OrderViewModel : ViewModel() {
    var pizzas by mutableStateOf(0)
        private set

    fun add() { pizzas++ }
}

@Composable
fun OrderScreen(order: OrderViewModel = viewModel()) {
    Button(onClick = { order.add() }) {
        Text("Pizzas: \${order.pizzas}")
    }
}`

export const script = buildScript([
  chapter('Say it again, please', 'Bir daha söyler misin?', [
    cue('open', 6,
      'The order lies on the table: two pizzas, no onions, extra cheese.',
      'Sipariş masanın üstünde duruyor: iki pizza, soğansız, bol peynirli.'),
    cue('gone', 6.5,
      'Then the room is built again. The table goes, and the note goes with it.',
      'Sonra oda yeniden kuruluyor. Masa gidiyor, not da onunla birlikte gidiyor.'),
    cue('again', 5.5,
      'So the guest has to say everything again, every single time.',
      'Müşteri her şeyi baştan söylemek zorunda. Hem de her seferinde.'),
  ]),
  chapter('The waiter at the door', 'Kapıdaki garson', [
    cue('waiter', 6,
      'This time the waiter keeps the note, and stands outside the room.',
      'Bu kez not garsonda duruyor. Garson da odanın dışında bekliyor.'),
    cue('rebuild', 6,
      'The old room goes, and a new one comes. The waiter does not move.',
      'Eski oda gidiyor, yenisi geliyor. Garson yerinden kıpırdamıyor.'),
    cue('ask', 7,
      'The new room asks the waiter, and a moment later the order is on the table again.',
      'Yeni oda garsona soruyor. Bir an sonra sipariş yine masada.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 6.5,
      'On Android this waiter is called a ViewModel. It holds what the screen shows.',
      'Android’de bu garsonun adı ViewModel. Ekranın gösterdiği bilgileri o tutar.'),
    cue('outlive', 7.5,
      'The activity can be made again many times. The ViewModel stays until you really leave.',
      'Activity defalarca yeniden kurulabilir. ViewModel sen gerçekten çıkana kadar kalır.'),
    cue('work', 6.5,
      'It can load the menu too. If you turn the phone, the loading just goes on.',
      'Menüyü de o yükleyebilir. Telefonu çevirsen bile yükleme kaldığı yerden sürer.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('process', 8,
      'If the system ends the whole app, the ViewModel is gone too. Then you need saved state or storage.',
      'Sistem uygulamayı tümden kapatırsa ViewModel de gider. O zaman saved state ya da kalıcı kayıt gerekir.'),
    cue('recap', 6.5,
      'ViewModel in one line: it keeps the notes while the screen is built again.',
      'Tek cümleyle ViewModel: ekran yeniden kurulurken notları o tutar.'),
  ]),
])
