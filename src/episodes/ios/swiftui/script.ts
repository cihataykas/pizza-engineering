import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `struct ShopWindow: View {
    let pizzas: [Pizza]

    var body: some View {
        VStack {
            Text("\\(pizzas.count) pizzas")
            HStack {
                ForEach(pizzas) { pizza in
                    PizzaCard(pizza: pizza)
                }
            }
        }
    }
}`

export const script = buildScript([
  chapter('Step by step', 'Adım adım', [
    cue('open', 8,
      'The owner wants a new shop window, and calls out every step: sign up, pizza left, pizza right.',
      'Dükkân sahibi yeni bir vitrin istiyor. Her adımı tek tek söylüyor: tabelayı as, pizzayı sola koy, birini de sağa.'),
    cue('more', 7.5,
      'Then a third pizza comes. That means more steps: move this one, move that one, add one.',
      'Sonra üçüncü pizza geliyor. Yeni adımlar gerek: bunu kaydır, şunu kaydır, birini ekle.'),
    cue('wrong', 6.5,
      'One step was forgotten. There are three pizzas now, but the sign still says 2.',
      'Bir adım unutuldu. Artık üç pizza var ama tabelada hâlâ 2 yazıyor.'),
  ]),
  chapter('Say what, not how', 'Nasılını değil, ne istediğini söyle', [
    cue('note', 7,
      'Let us write a note instead. It only says how the window should look in the end.',
      'Bunun yerine bir not yazalım. Not yalnızca vitrinin sonunda nasıl görüneceğini söylesin.'),
    cue('build', 6.5,
      'The caretaker of the building reads the note and sets up the whole window.',
      'Bina görevlisi notu okuyor ve bütün vitrini kendisi kuruyor.'),
    cue('change', 7.5,
      'One more pizza? The owner writes a new note. The caretaker changes only what is different.',
      'Bir pizza daha mı? Dükkân sahibi yeni bir not yazıyor. Görevli yalnızca farklı olanı değiştiriyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7.5,
      'On the iPhone this is called SwiftUI. You describe the screen, and the system draws it.',
      'iPhone’da bunun adı SwiftUI. Sen ekranı tarif edersin, sistem çizer.'),
    cue('views', 8,
      'Every part of the description is a view: a text, a picture, a row. A view can hold other views.',
      'Tarifteki her parça bir view’dur: bir yazı, bir resim, bir sıra. View’ların içinde başka view’lar olabilir.'),
    cue('light', 8,
      'A view is only a light description, not the thing on the screen. Making a new one costs little.',
      'View ekrandaki şeyin kendisi değil, hafif bir tariftir. Yenisini yapmak ucuzdur.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('often', 8,
      'Our caretaker reads a note once. SwiftUI may read it many times, so keep slow work out of it.',
      'Bizim görevli notu bir kez okur. SwiftUI ise defalarca okuyabilir. O yüzden içine yavaş iş koyma.'),
    cue('recap', 7,
      'SwiftUI in one line: say what the screen should show, and let the system draw it.',
      'Tek cümleyle SwiftUI: ekranda ne olacağını söyle, çizmeyi sisteme bırak.'),
  ]),
])
