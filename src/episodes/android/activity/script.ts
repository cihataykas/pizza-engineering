import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `class OrderActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent { OrderScreen() }
    }

    override fun onStop() {
        super.onStop()
        saveDraft() // Nobody sees this screen now.
    }
}`

export const script = buildScript([
  chapter('Every lamp is on', 'Bütün lambalar yanıyor', [
    cue('open', 6,
      'Our shop has three rooms: one to order, one to eat, one to pay.',
      'Dükkânımızda üç oda var: birinde sipariş verilir, birinde yenir, birinde ödenir.'),
    cue('all', 7,
      'Every room is always ready, with its lamp on. But the guest can only be in one.',
      'Her oda hep hazır, lambası hep yanık. Oysa müşteri yalnızca birinde olabilir.'),
    cue('waste', 5.5,
      'So two rooms work for nobody, and the electricity bill grows.',
      'Yani iki oda boşuna çalışıyor, elektrik faturası da büyüyor.'),
  ]),
  chapter('Somebody tells the room', 'Odaya haber verelim', [
    cue('enter', 7.5,
      'Now the owner tells each room what is going on. A guest is coming? Set the table, lamp on!',
      'Artık dükkân sahibi her odaya olanı söylüyor. Müşteri mi geliyor? Masayı kur, lambayı yak!'),
    cue('leave', 7,
      'The guest goes on to pay. The room hears that too: lamp off, but the table stays set.',
      'Müşteri ödemeye geçiyor. Oda bunu da duyuyor: lamba söner ama masa kurulu kalır.'),
    cue('clear', 6,
      'If the owner needs the space, a room without guests is cleared.',
      'Yere ihtiyaç olursa dükkân sahibi içinde müşteri olmayan bir odayı boşaltır.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 8,
      'On Android, a room like this is called an activity: one screen of the app, or one way into it.',
      'Android’de böyle bir odaya activity denir: uygulamanın bir ekranı ya da bir girişi.'),
    cue('states', 7,
      'Android tells it every step: created, visible, paused, stopped, destroyed.',
      'Android ona her adımı bildirir: oluşturuldu, görünüyor, duraklatıldı, durduruldu, yok edildi.'),
    cue('system', 7.5,
      'When memory runs short, the system may close an app that you do not see. So save early.',
      'Bellek azalınca sistem o an görmediğin bir uygulamayı kapatabilir. Bu yüzden erken kaydet.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('one', 7.5,
      'Our shop has a room for every step. Many modern apps use one activity for all their screens.',
      'Bizde her adımın ayrı bir odası var. Bugün pek çok uygulama bütün ekranlarını tek activity’de gösterir.'),
    cue('recap', 7,
      'Activity in one line: a room of the app, and Android says when it opens and closes.',
      'Tek cümleyle activity: uygulamanın bir odası. Ne zaman açılıp kapanacağını Android söyler.'),
  ]),
])
