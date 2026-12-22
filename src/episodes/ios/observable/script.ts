import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `@Observable
final class Notebook {
    var pizzas = 12
    var money = 480
}

struct Till: View {
    let notebook: Notebook

    var body: some View {
        // Changing pizzas does not update this view.
        Text("\\(notebook.money)")
    }
}`

export const script = buildScript([
  chapter('One bell for everyone', 'Herkese tek zil', [
    cue('open', 8,
      'All three use one notebook. The cook needs the pizzas, the waiter the tables, the owner the money.',
      'Üçü de aynı deftere bakıyor. Aşçıya pizzalar, garsona masalar, dükkân sahibine para lazım.'),
    cue('bell', 6.5,
      'When something in it changes, one big bell rings, and all three come to look.',
      'Defterde bir şey değişince büyük zil çalıyor ve üçü birden bakmaya geliyor.'),
    cue('waste', 7,
      'But only the money changed. The cook and the waiter stopped their work for nothing.',
      'Oysa yalnızca para değişti. Aşçıyla garson işini boşuna bıraktı.'),
  ]),
  chapter('A bell for each line', 'Her satıra bir zil', [
    cue('strings', 7.5,
      'So the notebook remembers who reads which line, and ties a string to that person’s bell.',
      'O zaman defter kimin hangi satırı okuduğunu aklında tutsun ve o kişinin ziline bir ip bağlasın.'),
    cue('money', 5,
      'Now the money changes, and only the owner’s bell rings.',
      'Şimdi para değişiyor ve yalnızca dükkân sahibinin zili çalıyor.'),
    cue('pizzas', 6.5,
      'A new pizza order? Only the cook hears it. The others keep on working.',
      'Yeni pizza siparişi mi geldi? Onu yalnızca aşçı duyuyor. Diğerleri işine devam ediyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 8,
      'In Swift, such a notebook is a class marked @Observable. Many views can share the same one.',
      'Swift’te böyle bir defter, @Observable ile işaretlenmiş bir class’tır. Birçok view aynı defteri paylaşabilir.'),
    cue('track', 7.5,
      'While SwiftUI draws a view, it notes which properties the view reads. Nobody has to sign up.',
      'SwiftUI bir view’ı çizerken onun hangi property’leri okuduğunu not eder. Kimsenin kaydolması gerekmez.'),
    cue('update', 6,
      'If one property changes, only the views that read it are updated.',
      'Bir property değişince yalnızca onu okuyan view’lar güncellenir.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('when', 8,
      'Our people may look at any time. SwiftUI counts only what a view reads while it is being drawn.',
      'Bizimkiler deftere her an bakabilir. SwiftUI ise yalnızca view çizilirken okunanı sayar.'),
    cue('recap', 7,
      'Observable in one line: a shared notebook that tells only those who read that line.',
      'Tek cümleyle Observable: yalnızca o satırı okuyana haber veren ortak defter.'),
  ]),
])
