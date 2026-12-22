import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `AppState.addEventListener('change', (state) => {
  if (state === 'active') {
    refreshMenu()
  }
  if (state === 'background') {
    saveOrders(orders)
    stopOven()
  }
})`

export const script = buildScript([
  chapter('The shutter comes down', 'Kepenk iniyor', [
    cue('open', 5,
      'The truck is open. The cook keeps three orders in mind.',
      'Kamyon açık. Aşçı üç siparişi aklında tutuyor.'),
    cue('drain', 6,
      'The shutter comes down, but the oven stays on. The battery runs low.',
      'Kepenk iniyor ama fırın yanık kalıyor. Akü de bitiyor.'),
    cue('lost', 8,
      'Then the truck is switched off. The three orders are gone, because nobody wrote them down.',
      'Sonra kamyon tamamen kapanıyor. Üç sipariş de uçup gidiyor, çünkü kimse yazmamıştı.'),
  ]),
  chapter('Do two things before it closes', 'Kapanmadan iki iş yap', [
    cue('save', 8,
      'Let us try again. When the shutter comes down, the cook writes the orders in a book first.',
      'Baştan alalım. Kepenk inerken aşçı önce siparişleri deftere yazıyor.'),
    cue('rest', 6,
      'Then the cook turns the oven off. The battery stays full.',
      'Sonra fırını söndürüyor. Akü de dolu kalıyor.'),
    cue('return', 7,
      'After a full stop, the truck opens again. The book still has all three orders.',
      'Kamyon tamamen kapansa bile sorun yok. Açılınca üç sipariş de defterde duruyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      'This is the app lifecycle: the states an app goes through while you use your phone.',
      'Bunun adı app lifecycle: sen telefonu kullanırken uygulamanın geçtiği hâller.'),
    cue('states', 8,
      'On the screen it is active. Behind another app it is in the background. Then it may be stopped.',
      'Ekrandaysa active. Başka uygulamanın arkasındaysa background. Sonra tamamen durdurulabilir.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('sudden', 7,
      'A shutter makes noise. A phone can stop a background app without telling it.',
      'Kepenk inerken ses çıkarır. Telefon ise arkadaki uygulamayı haber vermeden durdurabilir.'),
    cue('early', 7,
      'So never wait for the last moment. Save when the app leaves the screen.',
      'Bu yüzden son anı bekleme. Uygulama ekrandan çıkarken kaydet.'),
    cue('recap', 6,
      'App lifecycle in one line: be ready to stop, and ready to come back.',
      'Tek cümleyle app lifecycle: durmaya da geri dönmeye de hazır ol.'),
  ]),
])
