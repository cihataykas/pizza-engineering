import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `const tires = Platform.select({
  ios: <SmoothTires />,
  android: <BigTires />,
})

export function Truck() {
  // The same kitchen on every phone
  return <Kitchen tires={tires} menu={menu} />
}`

export const script = buildScript([
  chapter('A truck for each road', 'Her yola bir kamyon', [
    cue('open', 7,
      'We want to sell pizza on two roads. One is called iOS, the other Android.',
      'İki yolda pizza satmak istiyoruz. Birinin adı iOS, öbürünün adı Android.'),
    cue('roads', 5,
      'One road is smooth. The other is full of stones.',
      'Yolların biri dümdüz. Öbürü taşlarla dolu.'),
    cue('two', 7,
      'So we build a truck for each road. Six jobs here, six jobs there. Twelve in total.',
      'Her yola ayrı bir kamyon yapıyoruz. Burada altı iş, orada altı iş. Toplam on iki.'),
    cue('change', 6,
      'Now we add a new pizza. We must do it twice, once in each truck.',
      'Şimdi menüye yeni bir pizza geliyor. Aynı işi iki kamyonda da yapıyoruz.'),
  ]),
  chapter('One truck, two sets of tires', 'Tek kamyon, iki lastik takımı', [
    cue('one', 5,
      'What if we build one truck, and change only the tires?',
      'Tek kamyon yapıp yalnızca lastikleri değiştirsek?'),
    cue('shared', 7,
      'Five jobs are shared. Each road adds one of its own. That makes seven, not twelve.',
      'Beş iş ortak. Her yolun bir de kendi işi var. Toplam on iki değil, yedi.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 8,
      'Building for each phone separately is called native. Sharing one app is called cross-platform.',
      'Her telefona ayrı uygulama yapmaya native denir. Tek uygulamayı paylaşmaya cross-platform.'),
    cue('languages', 7,
      'Native apps use the phone’s own tools: Swift for iOS, Kotlin for Android.',
      'Native uygulamalar telefonun kendi araçlarını kullanır: iOS için Swift, Android için Kotlin.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('more', 7,
      'Tires are easy to swap. Phones also differ in buttons, gestures and permissions.',
      'Lastik değiştirmek kolay. Telefonların düğmeleri, hareketleri ve izinleri de farklıdır.'),
    cue('choose', 8,
      'So neither way always wins. Phone-only features suit native. Common screens suit sharing.',
      'Yani her zaman kazanan bir yol yok. Telefona özel işlere native, aynı ekranlara ortak kod uyar.'),
    cue('recap', 7,
      'In one line: build twice for a perfect fit, or share once and adapt the edges.',
      'Tek cümleyle: tam uysun diye iki kez yap ya da bir kez yapıp kenarlarını uydur.'),
  ]),
])
