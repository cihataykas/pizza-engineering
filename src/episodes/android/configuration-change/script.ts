import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `@Composable
fun OrderForm() {
    // Gone after turning the phone.
    var table by remember { mutableStateOf("") }

    // Saved, and put back into the new activity.
    var pizza by rememberSaveable { mutableStateOf("") }

    TextField(value = table, onValueChange = { table = it })
    TextField(value = pizza, onValueChange = { pizza = it })
}`

export const script = buildScript([
  chapter('The room that turns', 'Dönen oda', [
    cue('open', 6,
      'This little room can turn. A guest is writing an order on the wall.',
      'Bu küçük oda dönebiliyor. Müşteri de duvardaki kâğıda siparişini yazıyor.'),
    cue('turn', 6.5,
      'Now it turns on its side. The old room is taken down, and a wide one is built.',
      'Şimdi yan dönüyor. Eski oda sökülüyor, yerine geniş bir oda kuruluyor.'),
    cue('lost', 7.5,
      'The table and the lamp are back. But the order is empty, and the guest must start again.',
      'Masa da lamba da yerinde. Ama sipariş boş. Müşteri baştan yazmak zorunda.'),
  ]),
  chapter('One small box', 'Küçük bir kutu', [
    cue('why', 7,
      'The table and the lamp are in the building plan. The words of the guest are not.',
      'Masa ve lamba yapı planında var. Müşterinin yazdıkları ise planda yok.'),
    cue('box', 6.5,
      'So before the room turns, we put the order in a small box and keep it outside.',
      'Bu yüzden oda dönmeden önce siparişi küçük bir kutuya koyup dışarıda saklıyoruz.'),
    cue('unpack', 5.5,
      'The new room opens the box, and the order is on the wall again.',
      'Yeni oda kutuyu açıyor ve sipariş yine duvarda.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 8,
      'This is a configuration change. You turn the phone, change its language or switch to dark mode.',
      'Buna configuration change denir. Telefonu çevirirsin, dilini değiştirirsin ya da koyu temayı açarsın.'),
    cue('destroy', 6.5,
      'Normally Android then destroys the activity and creates a new one that fits.',
      'Android normalde activity’yi yok eder ve yeni duruma uyan bir tane oluşturur.'),
    cue('saved', 6.5,
      'What was only inside the old one is lost. The small box is called saved state.',
      'Yalnızca eskisinin içinde duran her şey kaybolur. Küçük kutunun adı saved state.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('fast', 8,
      'Builders need days. Android needs a blink, and you may miss it. So turn the phone when you test.',
      'Ustalara günler gerekir. Android’e bir an yeter, gözden kaçabilir. Denerken telefonu çevir.'),
    cue('recap', 7.5,
      'Configuration change in one line: the screen is built again, so keep nothing only there.',
      'Tek cümleyle configuration change: ekran baştan kurulur, hiçbir şeyi yalnızca orada tutma.'),
  ]),
])
