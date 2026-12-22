import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `function Window() {
  const [price, setPrice] = useState(90)
  const [name, setName] = useState('Napoli')

  function update() {
    setPrice(100)
    setName('Diavola')
    // React renders once, then commits once.
  }

  return <Card name={name} price={price} onClick={update} />
}`

export const script = buildScript([
  chapter('Three trips to the window', 'Vitrine üç sefer', [
    cue('open', 5,
      'Three menu cards hang in the shop window.',
      'Vitrinde üç menü kartı asılı.'),
    cue('notes', 6,
      'Three notes arrive together: a new pizza, a new price, a new name.',
      'Aynı anda üç not geliyor: yeni bir pizza, yeni bir fiyat, yeni bir ad.'),
    cue('messy', 7.5,
      'The owner runs to the window three times. In between, guests see a half-finished window.',
      'Dükkân sahibi vitrine üç kez koşuyor. Arada müşteriler yarım kalmış bir vitrin görüyor.'),
  ]),
  chapter('Plan first, then change', 'Önce planla, sonra değiştir', [
    cue('plan', 6.5,
      'Now the owner reads all three notes first, and draws one plan at the back.',
      'Şimdi dükkân sahibi önce üç notu da okuyor ve arkada tek bir plan çiziyor.'),
    cue('hidden', 6,
      'Nobody outside sees the plan. If it is wrong, it can go in the bin.',
      'Planı dışarıdan kimse görmez. Yanlışsa çöpe atılabilir.'),
    cue('once', 7,
      'Then there is one trip to the window, and everything changes at the same moment.',
      'Sonra vitrine tek sefer gidilir ve her şey aynı anda değişir.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('render', 7.5,
      'Making the plan is called render. React asks your components what should be on the screen.',
      'Plan yapmaya render denir. React, component’lerine ekranda ne olması gerektiğini sorar.'),
    cue('commit', 6.5,
      'Taking the plan to the window is called commit. Only now does the page change.',
      'Planı vitrine taşımaya commit denir. Sayfa ancak o zaman değişir.'),
    cue('batch', 7,
      'Three notes shared one plan. That is called batching, and it saves a lot of work.',
      'Üç not tek planda toplandı. Buna batching denir ve çok iş kurtarır.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('same', 7.5,
      'A plan does not always lead to a trip. If nothing is different, React leaves the page alone.',
      'Her planın sonunda vitrine gidilmez. Fark yoksa React sayfaya dokunmaz.'),
    cue('fast', 7,
      'Our owner does this a few times a day. React can do it many times in one second.',
      'Dükkân sahibi bunu günde birkaç kez yapar. React ise saniyede defalarca yapabilir.'),
    cue('recap', 6.5,
      'Render and commit in one line: plan at the back, then change it all at once.',
      'Tek cümleyle render ve commit: arkada planla, sonra hepsini bir anda değiştir.'),
  ]),
])
