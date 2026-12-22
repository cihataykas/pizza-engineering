import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `function Shop() {
  const [slices, setSlices] = useState(3)
  const sell = () => setSlices(slices - 1)

  return (
    <>
      <Waiter slices={slices} onSell={sell} />
      <Waiter slices={slices} onSell={sell} />
    </>
  )
}`

export const script = buildScript([
  chapter('Two notepads', 'İki not defteri', [
    cue('open', 8,
      'Two waiters sell from the same pizza. There are 3 slices left, and both have written it down.',
      'İki garson aynı pizzadan satıyor. 3 dilim kaldı ve ikisi de bunu defterine yazdı.'),
    cue('sell', 6.5,
      'The left waiter sells 2 slices and writes 1. The right notepad still says 3.',
      'Soldaki garson 2 dilim satıp 1 yazıyor. Sağdaki defterde hâlâ 3 yazıyor.'),
    cue('promise', 6,
      'So the right waiter promises 3 slices to a guest. There is only 1.',
      'Sağdaki garson bir müşteriye 3 dilim söz veriyor. Oysa 1 tane var.'),
  ]),
  chapter('Give it to the owner', 'Sayı sahibine geçsin', [
    cue('up', 7.5,
      'Let us start again. The notepads go away. Only the owner, above them both, keeps the number.',
      'Baştan alalım. Defterler gitsin. Sayıyı yalnızca ikisinin de üstündeki dükkân sahibi tutsun.'),
    cue('down', 5.5,
      'The owner tells both waiters. They always hear the same number.',
      'Dükkân sahibi iki garsona da söylüyor. İkisi hep aynı sayıyı duyuyor.'),
    cue('ask', 8,
      'A waiter who sells a slice does not change the number, but tells the owner. The owner changes it.',
      'Dilim satan garson sayıyı kendisi değiştirmez, dükkân sahibine söyler. Sayıyı o değiştirir.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7.5,
      'In React this is called lifting state up. The state moves to the closest parent they share.',
      'React’te buna lifting state up denir. State, ikisinin en yakın ortak parent’ına taşınır.'),
    cue('flow', 7.5,
      'The number goes down as props. The news goes up, through a function the parent gave them.',
      'Sayı props olarak aşağı iner. Haber ise parent’ın verdiği bir fonksiyonla yukarı çıkar.'),
    cue('closest', 6.5,
      'Lift it only as high as you need. The baker next door does not have to know.',
      'Yalnızca gerektiği kadar yukarı taşı. Yandaki fırıncının bunu bilmesi gerekmez.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('again', 8.5,
      'When our number changes, only the waiters listen. React normally renders everything below the owner again.',
      'Bizim sayımız değişince yalnızca garsonlar dinler. React ise normalde sahibin altındaki her şeyi yeniden render eder.'),
    cue('recap', 6,
      'Lifting state up in one line: two need it, so the parent keeps it.',
      'Tek cümleyle lifting state up: ikisine de lazımsa parent’ta dursun.'),
  ]),
])
