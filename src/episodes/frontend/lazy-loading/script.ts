import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `import { lazy, Suspense } from 'react'

const Desserts = lazy(() => import('./Desserts'))

<Menu />
{open && (
  <Suspense fallback={<Loading />}>
    <Desserts />
  </Suspense>
)}`

/** Boxes the owner carries, and the seconds each one takes. */
export const BOXES = 6
export const SECONDS = 1

export const script = buildScript([
  chapter('Everything at once', 'Hepsi birden', [
    cue('open', 7,
      'It is morning, and the first guest is waiting. The window is still closed.',
      'Sabah oldu, ilk müşteri bekliyor. Vitrin ise hâlâ kapalı.'),
    cue('heavy', 8,
      'The owner carries in 6 boxes first: menu, desserts, drinks and more. That takes 6 seconds.',
      'Dükkân sahibi önce 6 kutu taşıyor: menü, tatlılar, içecekler… Bu 6 saniye sürüyor.'),
    cue('waste', 6,
      'But the guest only wants to see the menu. Five boxes stay shut.',
      'Oysa müşteri yalnızca menüye bakacak. Beş kutu hiç açılmıyor.'),
  ]),
  chapter('Bring it when it is needed', 'Gerekince getir', [
    cue('first', 7,
      'So bring only the menu first. Now the window opens after 1 second.',
      'O zaman önce yalnızca menüyü getirelim. Vitrin 1 saniyede açılıyor.'),
    cue('ask', 8,
      'When a guest asks for desserts, the owner brings that one box. It takes 1 more second.',
      'Biri tatlı isteyince o kutu geliyor. Bu da 1 saniye daha sürüyor.'),
    cue('again', 6,
      'The next guest does not wait. The desserts are already here.',
      'Sonraki müşteri hiç beklemiyor. Tatlılar zaten burada.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      'This is called lazy loading: load a part only when someone needs it.',
      'Buna lazy loading denir: bir parçayı ancak gerektiğinde yükle.'),
    cue('split', 8,
      'For this, the app is cut into smaller files. That is called code splitting.',
      'Bunun için uygulama küçük dosyalara bölünür. Buna da code splitting denir.'),
    cue('early', 8,
      'But do not be too lazy. What everyone sees first should come right away.',
      'Ama fazla tembellik de iyi değil. Herkesin ilk gördüğü şey hemen gelmeli.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('near', 9,
      'The owner cannot read minds. A page can start loading when the mouse comes near the button.',
      'Dükkân sahibi akıl okuyamaz. Sayfa ise fare düğmeye yaklaşınca yüklemeye başlayabilir.'),
    cue('recap', 6,
      'Lazy loading in one line: do not carry what nobody asked for.',
      'Tek cümleyle lazy loading: kimsenin istemediğini taşıma.'),
  ]),
])
