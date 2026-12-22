import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `struct Shop: View {
    @State private var pizzas = 4

    var body: some View {
        Text("\\(pizzas) pizzas")
        CookPanel(pizzas: $pizzas)
    }
}

struct CookPanel: View {
    @Binding var pizzas: Int

    var body: some View { Button("+") { pizzas += 1 } }
}`

export const script = buildScript([
  chapter('A copy on paper', 'Kâğıttaki kopya', [
    cue('open', 6,
      'The owner decides how many pizzas we bake tonight. The number is 4.',
      'Bu akşam kaç pizza yapacağımıza dükkân sahibi karar veriyor. Sayı 4.'),
    cue('copy', 6,
      'The cook next door gets the number on a piece of paper. That is a copy.',
      'Yan odadaki aşçıya sayı bir kâğıtla gidiyor. Bu bir kopya.'),
    cue('apart', 6.5,
      'A big order comes in. The cook writes 6, but the owner’s number is still 4.',
      'Büyük bir sipariş geliyor. Aşçı kâğıda 6 yazıyor ama sahibin sayısı hâlâ 4.'),
  ]),
  chapter('A line through the wall', 'Duvardan geçen hat', [
    cue('line', 8,
      'Let us run a line through the wall. The cook gets a small panel that keeps no number of its own.',
      'Duvardan bir hat geçirelim. Aşçının küçük bir paneli olsun ama içinde kendi sayısı durmasın.'),
    cue('press', 7,
      'The cook presses plus twice. The owner’s number becomes 6, and both of them see it.',
      'Aşçı iki kez artıya basıyor. Sahibin sayısı 6 oluyor ve ikisi de bunu görüyor.'),
    cue('read', 7,
      'The waiter only has to know the number. So the waiter gets a screen without buttons.',
      'Garsonun sayıyı yalnızca bilmesi yeter. Onun ekranında düğme yok.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('state', 6.5,
      'In SwiftUI, the owner’s number is called @State. It belongs to one view.',
      'SwiftUI’da sahibin sayısına @State denir. Tek bir view’a aittir.'),
    cue('binding', 7.5,
      'The line is called @Binding. Through it a child view can read the value and change it.',
      'Hattın adı @Binding. Alttaki view onunla değeri hem okur hem değiştirir.'),
    cue('follow', 8,
      'When the value changes, SwiftUI updates every view that shows it. You repaint nothing by hand.',
      'Değer değişince SwiftUI onu gösteren her view’ı günceller. Elle boyayacak bir şey kalmaz.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('who', 8,
      'Our owner can ask who pressed the button. @State cannot, so hand out bindings only where needed.',
      'Bizim sahip düğmeye kimin bastığını sorabilir. @State soramaz. Binding’i yalnızca gereken yere ver.'),
    cue('recap', 6,
      'In one line: @State keeps the value, and @Binding is a line to it.',
      'Tek cümleyle: değer @State’te durur, @Binding ona giden hattır.'),
  ]),
])
