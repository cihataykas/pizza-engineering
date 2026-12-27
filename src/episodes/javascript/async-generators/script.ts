import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `async function* orders() {
  let page = 1
  while (page) {
    const response = await fetch(\`/api/orders?page=\${page}\`)
    const { items, nextPage } = await response.json()
    yield* items // hands them over one by one
    page = nextPage
  }
}

for await (const order of orders()) {
  print(order)
  if (order.id === 42) break // found it: no more pages are loaded
}`

export const script = buildScript([
  chapter('Every crate takes time', 'Her kasa zaman ister', [
    cue('open', 8,
      'We need tomatoes from the farm. The truck brings one crate per trip, and a trip takes 10 minutes.',
      'Çiftlikten domates lazım. Kamyonet her seferde bir kasa getiriyor ve bir sefer 10 dakika sürüyor.'),
    cue('all', 7,
      'If we wait for all 5 crates before we start, the kitchen stands still for 50 minutes.',
      '5 kasanın hepsini beklersek mutfak 50 dakika boş durur.'),
  ]),
  chapter('Ask, wait, cook', 'İste, bekle, pişir', [
    cue('ask', 9,
      'So the cook asks for just one: next crate, please. The answer is a buzzer, because the crate is still on the road.',
      'Aşçı da tek kasa istiyor: sıradaki lütfen. Cevap olarak bir cihaz geliyor, çünkü kasa daha yolda.'),
    cue('use', 8.5,
      'After 10 minutes, it rings. The cook makes sauce from this crate, and only then asks for the next one.',
      '10 dakika sonra çalıyor. Aşçı bu kasadan sos yapıyor ve ancak ondan sonra sıradakini istiyor.'),
    cue('enough', 7.5,
      'After 3 crates, the pot is full. The cook stops asking, and no truck drives for nothing.',
      '3 kasadan sonra tencere doluyor. Aşçı istemeyi bırakıyor, hiçbir kamyonet boşuna yola çıkmıyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      'This is an async generator. You say next, and you get a Promise for one single piece.',
      'Bunun adı async generator. next dersin, tek bir parça için bir Promise alırsın.'),
    cue('loop', 7.5,
      'The loop for await does this for you: wait for a piece, work with it, ask for the next one.',
      'for await döngüsü bunu senin yerine yapar: parçayı bekle, işini yap, sıradakini iste.'),
    cue('pages', 7.5,
      'That fits a server that sends its answers page by page. You load page 2 only if you need it.',
      'Cevaplarını sayfa sayfa yollayan bir server’a çok uyar. 2. sayfayı ancak gerekirse yüklersin.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('slow', 8.5,
      'One after the other is slow, if you need all of them anyway. Then send five trucks at once: Promise.all.',
      'Zaten hepsi lazımsa tek tek istemek yavaş kalır. O zaman beş kamyoneti birden yolla: Promise.all.'),
    cue('family', 8,
      'By the way, async and await grew from the same idea: a function that pauses until the buzzer rings.',
      'Bu arada async ve await de aynı fikirden doğdu: cihaz çalana kadar duran bir fonksiyon.'),
    cue('recap', 7,
      'In one line: ask for one piece, wait for it, use it, and only then ask for more.',
      'Tek cümleyle: bir parça iste, bekle, kullan ve ancak ondan sonra yenisini iste.'),
  ]),
])
