import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `const rowHeight = 50
const first = Math.floor(scrollTop / rowHeight)
const start = Math.max(0, first - 1)
const visible = pizzas.slice(start, first + 5)

return (
  <div style={{ height: pizzas.length * rowHeight }}>
    {visible.map((pizza, i) => (
      <Row key={pizza.id} top={(start + i) * rowHeight} />
    ))}
  </div>
)`

export const TOTAL = 10_000
export const ROW_HEIGHT = 50

/** The same sum as in the code above. */
export function visibleRows(scrollTop: number) {
  const first = Math.floor(scrollTop / ROW_HEIGHT)
  const start = Math.max(0, first - 1)
  return Array.from({ length: Math.min(TOTAL, first + 5) - start }, (_, i) => start + i)
}

export const script = buildScript([
  chapter('Ten thousand cards', 'On bin kart', [
    cue('open', 6,
      'This menu has 10,000 pizzas, and all of them are already in the shop.',
      'Bu menüde 10.000 pizza var ve hepsinin kartı dükkânda hazır.'),
    cue('all', 7,
      'The owner hangs up every card. Now each small move is slow and heavy.',
      'Dükkân sahibi kartların hepsini asıyor. Artık en küçük hareket bile ağır.'),
    cue('see', 7,
      'But look at the window: it shows only 4 cards. The others hang where nobody looks.',
      'Oysa vitrine bak: yalnızca 4 kart görünüyor. Ötekilere kimse bakmıyor.'),
  ]),
  chapter('Hang only what shows', 'Yalnızca görüneni as', [
    cue('only', 8,
      'So hang only the 4 cards in the window, with one more above and one below. That is 6.',
      'O zaman yalnızca vitrindeki 4 kartı as. Bir üste, bir alta da yedek koy. Etti 6.'),
    cue('move', 8,
      'When the guest scrolls, a card goes away at the top, and a new one comes at the bottom.',
      'Müşteri kaydırdıkça üstten bir kart gidiyor, alttan yenisi geliyor.'),
    cue('height', 8,
      'The empty space stays as tall as the whole list. So the scroll bar still tells the truth.',
      'Boş yer, listenin tamamı kadar uzun kalıyor. Böylece kaydırma çubuğu doğruyu söylüyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      'This is called virtual scrolling: a long list, but only a small part is drawn.',
      'Buna virtual scrolling denir: liste uzun, ama yalnızca küçük bir kısmı çizilir.'),
    cue('versus', 9,
      'It is not infinite loading. That one is about fetching cards. This one is about drawing them.',
      'Infinite loading ile karıştırma. O, kartları getirmekle ilgili. Bu ise çizmekle.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('find', 9,
      'In a shop, you can look in the drawer. The browser’s own search cannot find a card that is not drawn.',
      'Dükkânda çekmeceye bakabilirsin. Tarayıcının araması ise çizilmemiş kartı bulamaz.'),
    cue('recap', 6,
      'Virtual scrolling in one line: draw only what people can see.',
      'Tek cümleyle virtual scrolling: yalnızca görüneni çiz.'),
  ]),
])
