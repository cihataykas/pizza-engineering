import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `const { granted } = await askForNotifications()
if (!granted) return

const token = await getPushToken()
await server.saveToken(guest.id, token)

// Later, on the server
await push.send(token, { title: 'Your pizza is ready' })`

export const script = buildScript([
  chapter('Is it ready yet?', 'Hazır mı?', [
    cue('open', 6,
      'The pizza takes a while, so the guest goes to wait under a tree.',
      'Pizzanın pişmesi sürüyor. Müşteri gidip bir ağacın altında bekliyor.'),
    cue('ask', 6,
      'Every minute the guest walks back to ask: is it ready? Not yet!',
      'Müşteri her dakika gelip soruyor: Hazır mı? Daha değil!'),
    cue('tired', 7,
      'Four walks, and only the last one was useful. That is a lot of walking.',
      'Dört kez yürüdü, yalnızca sonuncusu işe yaradı. Ne çok yol!'),
  ]),
  chapter('Let the shop tell you', 'Bırak dükkân haber versin', [
    cue('address', 6,
      'This time the guest leaves an address, and stays under the tree.',
      'Müşteri bu kez adresini bırakıyor ve ağacın altında kalıyor.'),
    cue('ring', 8,
      'When the pizza is ready, a messenger rides over and rings a bell. One trip is enough.',
      'Pizza hazır olunca haberci gelip zili çalıyor. Tek yolculuk yetiyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 8,
      'This is a push notification. The server sends the news, so the app does not have to ask.',
      'Bu bir push notification. Haberi sunucu gönderir, uygulamanın sorması gerekmez.'),
    cue('service', 8,
      'The messenger is a service from Apple or Google. It keeps one line open to each phone.',
      'Haberci, Apple’ın ya da Google’ın servisidir. Her telefona tek bir hat açık tutar.'),
    cue('token', 8,
      'The address is called a token. It belongs to one app on one phone, and it can change.',
      'Adresin adı token. Tek telefondaki tek uygulamaya aittir ve değişebilir.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('maybe', 7,
      'A bell always rings. A notification can be late, turned off, or never arrive.',
      'Zil hep çalar. Bildirim ise gecikebilir, kapatılmış olabilir ya da hiç gelmeyebilir.'),
    cue('truth', 8,
      'So the message is only a hint. When the app opens, it asks the server for the truth.',
      'Yani bildirim yalnızca bir işarettir. Uygulama açılınca doğrusunu sunucudan öğrenir.'),
    cue('recap', 8,
      'Push notification in one line: do not keep asking, leave an address and get a message.',
      'Tek cümleyle push notification: sorup durma, adresini bırak, haber gelsin.'),
  ]),
])
