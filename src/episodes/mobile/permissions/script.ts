import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `async function findMe() {
  const { status } = await requestLocation()

  if (status === 'granted') {
    return showNearestTruck()
  }
  // No is a fine answer
  return askForAddress()
}`

export const script = buildScript([
  chapter('Straight into the garden', 'Doğruca bahçeye', [
    cue('open', 7,
      'The pizza is ready. The courier wants to bring it to the table in the garden.',
      'Pizza hazır. Kurye onu bahçedeki masaya götürmek istiyor.'),
    cue('barge', 7,
      'The courier opens the gate and walks right in. The owner of the house is upset.',
      'Kurye kapıyı açıp içeri dalıyor. Ev sahibi buna çok kızıyor.'),
    cue('early', 7,
      'Asking for every key on the first day is no better. Who would say yes to that?',
      'İlk günden bütün anahtarları istemek de iyi değil. Buna kim evet der?'),
  ]),
  chapter('Ask at the gate', 'Kapıda sor', [
    cue('ask', 8,
      'So the courier waits at the gate, and says why: may I bring your pizza to the table?',
      'Kurye kapıda bekliyor ve nedenini söylüyor: Pizzanızı masaya bırakabilir miyim?'),
    cue('yes', 7,
      'The owner says yes, and the gate opens. Only this gate, not the house.',
      'Ev sahibi evet diyor ve kapı açılıyor. Yalnızca bu kapı, ev değil.'),
    cue('no', 7,
      'Sometimes the answer is no. Then the courier hands the pizza over the fence.',
      'Bazen cevap hayır olur. O zaman kurye pizzayı çitin üstünden uzatır.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 8,
      'On a phone, these are called permissions. Camera, location and contacts each have a gate.',
      'Telefonda bunun adı permissions. Kameranın, konumun ve rehberin ayrı kapıları vardır.'),
    cue('system', 7,
      'The app cannot open the gate itself. The phone asks you, and remembers your answer.',
      'Uygulama kapıyı kendisi açamaz. Telefon sana sorar ve cevabını hatırlar.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('once', 7,
      'A neighbor may let you ask again. A phone usually stops asking after a clear no.',
      'Komşuna yeniden sorabilirsin. Telefon ise net bir hayırdan sonra çoğunlukla bir daha sormaz.'),
    cue('settings', 8,
      'After that, only the person can change it in the settings. They can also take a yes back.',
      'Sonrasını yalnızca kişi ayarlardan değiştirebilir. Verdiği izni de geri alabilir.'),
    cue('recap', 7,
      'Permissions in one line: ask at the right moment, say why, and accept a no.',
      'Tek cümleyle permissions: doğru anda sor, nedenini söyle, hayırı kabul et.'),
  ]),
])
