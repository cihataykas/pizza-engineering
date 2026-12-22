import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `final class HallViewController: UIViewController {
    let candles = Candles()

    override func viewWillAppear(_ animated: Bool) {
        super.viewWillAppear(animated)
        candles.light()
    }

    override func viewDidDisappear(_ animated: Bool) {
        super.viewDidDisappear(animated)
        candles.blowOut()
    }
}`

export const script = buildScript([
  chapter('Three rooms, nobody in charge', 'Üç salon var, sorumlu yok', [
    cue('open', 5.5,
      'Our shop has three rooms. Nobody is in charge of any of them.',
      'Dükkânımızda üç salon var. Hiçbirinin sorumlusu yok.'),
    cue('dark', 6,
      'Guests come into the first room, but nobody lights the candle for them.',
      'İlk salona müşteri geliyor ama mumlarını yakan yok.'),
    cue('waste', 6.5,
      'In the third room the guests left long ago, and the candle is still burning.',
      'Üçüncü salondakiler çoktan gitti ama mum hâlâ yanıyor.'),
  ]),
  chapter('One waiter for each room', 'Her salona bir garson', [
    cue('assign', 6.5,
      'So every room gets its own waiter, who looks after that room and no other.',
      'O zaman her salonun kendi garsonu olsun. Yalnızca o salona baksın.'),
    cue('come', 7,
      'The waiter is told: guests are coming. The candle is lit before they reach the table.',
      'Garsona haber veriliyor: müşteri geliyor. Onlar masaya varmadan mum yanıyor.'),
    cue('go', 6,
      'And the waiter is told when they have left. Then the candle goes out.',
      'Müşteriler gidince de haber veriliyor. O zaman mum sönüyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7.5,
      'In UIKit, such a waiter is called a view controller. Usually there is one for each screen.',
      'UIKit’te bu garsona view controller denir. Genellikle her ekranın bir tane vardır.'),
    cue('told', 8,
      'iOS tells it when its screen appears and when it disappears. So it knows when to start and stop.',
      'iOS ona ekranının ne zaman göründüğünü, ne zaman kaybolduğunu söyler. O da ne zaman başlayıp duracağını bilir.'),
    cue('both', 7.5,
      'UIKit is older than SwiftUI. Many apps still use it, and both can work in the same app.',
      'UIKit, SwiftUI’dan eskidir. Birçok uygulama onu hâlâ kullanır. İkisi aynı uygulamada birlikte çalışabilir.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('huge', 8,
      'A waiter with too many jobs complains. A view controller just grows, until nobody understands it.',
      'Çok iş yüklenen garson şikâyet eder. View controller ise ses çıkarmaz, kimse anlamayana kadar büyür.'),
    cue('recap', 6.5,
      'View controller in one line: one manager for one screen, and for nothing else.',
      'Tek cümleyle view controller: bir ekranın bir sorumlusu, başka işi yok.'),
  ]),
])
