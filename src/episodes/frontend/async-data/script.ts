import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `const { data, isLoading, error } = useMenu()

if (isLoading) return <EmptyCards />
if (error) return <TryAgainButton />

return <Menu pizzas={data} />`

export const script = buildScript([
  chapter('An empty window', 'Boş vitrin', [
    cue('open', 6,
      'A guest wants to see the menu. The list is still in the kitchen.',
      'Müşteri menüyü görmek istiyor. Ama liste henüz mutfakta.'),
    cue('empty', 6,
      'Bringing it takes a while, and the window stays empty.',
      'Listenin gelmesi biraz sürüyor. Vitrin ise bomboş duruyor.'),
    cue('leaves', 6,
      'The guest thinks the shop is closed, and walks away.',
      'Müşteri dükkânı kapalı sanıp gidiyor.'),
  ]),
  chapter('Say what is going on', 'Ne olduğunu söyle', [
    cue('loading', 7,
      'Let us show empty cards while we wait. Now the guest knows the menu is coming.',
      'Beklerken boş kartlar gösterelim. Müşteri menünün geldiğini anlasın.'),
    cue('ready', 6,
      'When the list arrives, the real cards take their place.',
      'Liste gelince yerlerini gerçek kartlar alıyor.'),
    cue('error', 7,
      'Sometimes the list gets lost on the way. Then we say so and offer to try again.',
      'Bazen liste yolda kaybolur. O zaman bunu söyler, yeniden deneriz.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      'Data that arrives later is called async data. The page keeps working while it waits.',
      'Sonradan gelen veriye async data denir. Sayfa onu beklerken çalışmaya devam eder.'),
    cue('states', 8,
      'So every screen like this has at least three faces: loading, ready, and error.',
      'Yani böyle bir ekranın en az üç hâli vardır: bekleme, hazır ve hata.'),
    cue('code', 9,
      'In code, you check them one by one before you show the menu.',
      'Kodda, menüyü göstermeden önce bunlara tek tek bakarsın.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('order', 8,
      'On the internet, answers can arrive in the wrong order. An old one can come last.',
      'İnternette cevaplar karışık sırada gelebilir. Eski cevap en son ulaşabilir.'),
    cue('ignore', 7,
      'So check which question an answer belongs to, and ignore the old ones.',
      'Bu yüzden cevabın hangi soruya ait olduğuna bak, eskisini dikkate alma.'),
    cue('recap', 6,
      'Async data in one line: always show people what is happening.',
      'Tek cümleyle async data: beklerken de ne olduğunu göster.'),
  ]),
])
