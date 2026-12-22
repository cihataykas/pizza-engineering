import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `function OrderButton({ pizza }) {
  function handleClick(event) {
    addToOrder(pizza)
  }

  return (
    <button onClick={handleClick}>
      Order
    </button>
  )
}`

export const script = buildScript([
  chapter('Looking again and again', 'Tekrar tekrar bakmak', [
    cue('open', 6,
      'The waiter wants to welcome every guest at the door.',
      'Garson her müşteriyi kapıda karşılamak istiyor.'),
    cue('check', 8,
      'So the waiter opens the door to look. Nobody. Again, nobody. The tables stay empty.',
      'O yüzden kapıyı açıp bakıyor. Kimse yok. Yine yok. Masalar da kurulmadan bekliyor.'),
    cue('miss', 6,
      'And when a guest does come, the waiter has just turned away.',
      'Müşteri tam geldiğinde ise garson içeri dönmüş oluyor.'),
  ]),
  chapter('Hang up a bell', 'Bir zil asalım', [
    cue('bell', 7,
      'So we hang a bell by the door. Now the waiter can set the tables.',
      'Kapıya bir zil asalım. Artık garson rahatça masaları kurabilir.'),
    cue('ring', 7,
      'A guest pulls the cord. The waiter hears the bell, and opens the door.',
      'Müşteri ipi çekiyor. Garson zili duyup kapıyı açıyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      'In frontend, that ring is called an event: a click, a key press, a scroll.',
      'Frontend’de bu zil sesine event denir: bir tıklama, bir tuş, bir kaydırma.'),
    cue('listener', 8,
      'The one who waits for it is an event listener. It runs only when the event happens.',
      'Onu bekleyene event listener denir. Yalnızca event olunca çalışır.'),
    cue('info', 8,
      'An event also brings details: what happened, on which button, and where the mouse was.',
      'Event yanında bilgi de getirir: ne oldu, hangi düğmede oldu, fare neredeydi.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('bubble', 9,
      'A doorbell has one listener. A click rises: first the button hears it, then the card, then the page.',
      'Kapı zilini bir kişi duyar. Tıklama ise yukarı çıkar: önce düğme, sonra kart, sonra sayfa duyar.'),
    cue('stop', 7,
      'If the card should not hear it too, you can stop the event on its way up.',
      'Kartın duymasını istemiyorsan, event’i yolda durdurabilirsin.'),
    cue('recap', 6,
      'Event in one line: do not keep checking, wait for the bell.',
      'Tek cümleyle event: durmadan kontrol etme, zilin çalmasını bekle.'),
  ]),
])
