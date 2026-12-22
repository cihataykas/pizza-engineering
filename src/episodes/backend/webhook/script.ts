import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `app.post('/pizza-ready', async (request, response) => {
  if (!hasValidSignature(request)) {
    return response.status(401).end()
  }

  // Keep the slow work for later
  await queue.add(request.body)
  response.status(200).end()
})`

export const script = buildScript([
  chapter('Is it ready yet?', 'Hazır mı?', [
    cue('open', 6,
      'Ada ordered a big pizza from home. When will it be ready?',
      'Ada evden kocaman bir pizza istedi. Acaba ne zaman hazır olur?'),
    cue('ask', 7,
      'Ada calls every minute. Is it ready? No. Is it ready? Not yet.',
      'Ada her dakika arıyor. Hazır mı? Hayır. Peki şimdi? Daha değil.'),
    cue('waste', 7,
      'Nine calls, and only the last one was useful. The cook is tired of it.',
      'Dokuz aramadan yalnızca sonuncusu işe yaradı. Aşçı da bıktı.'),
  ]),
  chapter('Call me instead', 'Sen beni ara', [
    cue('leave', 6,
      'So Ada leaves a phone number: call me when it is ready.',
      'Ada bu kez numarasını bırakıyor: Hazır olunca siz arayın.'),
    cue('wait', 6,
      'Now Ada can read a book, and the cook can work in peace.',
      'Artık Ada kitabını okuyor, aşçı da rahatça çalışıyor.'),
    cue('ring', 6,
      'The pizza is ready, and the phone rings. One call, at the right time.',
      'Pizza hazır ve telefon çalıyor. Tek arama, tam zamanında.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 8,
      'This is called a webhook. You give a program your address, and it calls you.',
      'Bunun adı webhook. Bir programa adresini verirsin, o da seni arar.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('sign', 8,
      'You know the cook’s voice. A server must check a signature, or anyone could lie.',
      'Sen aşçıyı sesinden tanırsın. Server ise imzaya bakmalı, yoksa herkes kandırır.'),
    cue('quick', 8,
      'Answer fast and do the slow work later. If you do not answer, they call again.',
      'Hemen cevap ver, uzun işi sonraya bırak. Cevap gelmezse yeniden ararlar.'),
    cue('twice', 7,
      'So the same call may come twice. Look at its number, and handle it once.',
      'Yani aynı haber iki kez gelebilir. Numarasına bak ve bir kez işle.'),
    cue('recap', 6,
      'Webhook in one line: do not keep asking, let them tell you.',
      'Tek cümleyle webhook: sorup durma, olunca haber versinler.'),
  ]),
])
