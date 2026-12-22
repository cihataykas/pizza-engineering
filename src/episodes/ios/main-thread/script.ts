import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `@MainActor
func showReport() async {
    let orders = store.orders

    // The heavy work happens on another thread.
    let report = await Task.detached {
        makeReport(from: orders)
    }.value

    // Now we are back on the main thread.
    label.text = report
}`

export const script = buildScript([
  chapter('The frozen window', 'Donup kalan vitrin', [
    cue('open', 8,
      'Only the waiter works at the shop window. The waiter answers the guests and changes the sign.',
      'Vitrinde yalnızca garson çalışıyor. Müşterilere o cevap veriyor, tabelayı o değiştiriyor.'),
    cue('heavy', 6,
      'Today the waiter also has to grate a mountain of cheese in the kitchen.',
      'Bugün garsonun mutfakta bir dağ peynir de rendelemesi gerekiyor.'),
    cue('freeze', 6.5,
      'The guests knock on the glass, and nothing happens. The window looks frozen.',
      'Müşteriler cama vuruyor ama hiçbir şey olmuyor. Vitrin donmuş gibi.'),
  ]),
  chapter('The cook does the heavy work', 'Ağır iş aşçının', [
    cue('split', 7.5,
      'Let the cook grate the cheese. The waiter stays at the window and answers every knock.',
      'Peyniri aşçı rendelesin. Garson vitrinde kalsın ve her vuruşa cevap versin.'),
    cue('back', 7.5,
      'When the cheese is ready, the cook does not touch the window. The waiter gets the news.',
      'Peynir hazır olunca aşçı vitrine dokunmuyor. Haberi garsona veriyor.'),
    cue('sign', 7.5,
      'And the waiter puts it on the sign. One person at the window, so nobody gets in the way.',
      'Tabelaya garson yazıyor. Vitrinde tek kişi var, kimse kimsenin eline çarpmıyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 8,
      'An app has such a waiter too: the main thread. It handles every tap and every change on screen.',
      'Uygulamanın da böyle bir garsonu var: main thread. Her dokunuşla ve ekrandaki her değişiklikle o ilgilenir.'),
    cue('away', 7,
      'Heavy work, like a big photo or a long calculation, goes to a background thread.',
      'Büyük bir fotoğraf ya da uzun bir hesap gibi ağır işler background thread’e gider.'),
    cue('return', 8,
      'The result then comes back to the main thread. In Swift, @MainActor marks what belongs there.',
      'Sonuç sonra main thread’e döner. Swift’te oraya ait olanı @MainActor gösterir.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('fast', 7.5,
      'A guest can wait. A screen shows 60 pictures a second or more, so even a tiny stop is seen.',
      'Müşteri bekleyebilir. Ekran saniyede 60, hatta daha çok resim gösterir. En küçük duraklama bile görülür.'),
    cue('recap', 6.5,
      'Main thread in one line: only light work here, and every change of the screen.',
      'Tek cümleyle main thread: burada yalnızca hafif işler ve ekrandaki değişiklikler.'),
  ]),
])
