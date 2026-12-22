import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `const line = new WebSocket('wss://pizza.example/kitchen')

line.onopen = () => line.send('Table 4: no olives')

line.onmessage = (event) => showOnScreen(event.data)

line.onclose = () => setTimeout(connectAgain, 1000)`

export const script = buildScript([
  chapter('Call, ask, hang up', 'Ara, sor, kapat', [
    cue('open', 7,
      'The waiter asks the kitchen by phone. Every question needs a new call.',
      'Garson mutfağa telefonla soruyor. Her soru için yeniden arıyor.'),
    cue('dial', 6,
      'Dial, ask, listen, hang up. And then the same again.',
      'Ara, sor, dinle, kapat. Sonra hepsi baştan.'),
    cue('late', 7,
      'And the kitchen can only answer. This pizza is ready, but nobody calls.',
      'Mutfak da yalnızca cevap verebiliyor. Pizza hazır ama arayan yok.'),
  ]),
  chapter('Stay on the line', 'Telefonu kapatma', [
    cue('stay', 7,
      'So the waiter calls once and does not hang up. The line stays open.',
      'Garson bu kez bir kez arıyor ve kapatmıyor. Hat hep açık kalıyor.'),
    cue('both', 8,
      'Now both sides can talk at any time. Nobody has to wait for a question.',
      'Artık iki taraf da istediği an konuşabilir. Kimse soru beklemez.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      'This is called a WebSocket: one open connection that works in both directions.',
      'Bunun adı WebSocket: iki yönde de çalışan, açık kalan tek bağlantı.'),
    cue('upgrade', 8,
      'It starts as a normal HTTP request. Then both sides agree to keep the line open.',
      'Normal bir HTTP isteğiyle başlar. Sonra iki taraf hattı açık tutmaya karar verir.'),
    cue('where', 7,
      'Chat apps do this. A friend’s message appears, and you never press refresh.',
      'Mesajlaşma uygulamaları böyledir. Mesaj, sen yenilemeden ekrana düşer.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('drop', 8,
      'On a phone, you hear when the line breaks. A program must send a ping to find out.',
      'Telefonda hattın koptuğunu duyarsın. Program bunu anlamak için ping yollar.'),
    cue('cost', 8,
      'Every open line also takes some memory on the server. A page that rarely changes needs none.',
      'Açık her hat server’da yer tutar. Seyrek değişen bir sayfanın buna ihtiyacı yok.'),
    cue('recap', 6,
      'WebSocket in one line: call once, then both sides can talk.',
      'Tek cümleyle WebSocket: bir kez ara, sonra iki taraf da konuşsun.'),
  ]),
])
