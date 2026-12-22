import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `import { readFile } from 'node:fs'

readFile('menu.txt', 'utf8', (error, text) => {
  if (error) return console.error('No menu today')
  console.log('2: the menu is here', text)
})

console.log('1: meanwhile, answer the phone')`

export const script = buildScript([
  chapter('Watching the oven', 'Fırının başında', [
    cue('open', 5.5,
      'The waiter puts a pizza in the oven. It needs eight minutes.',
      'Garson fırına bir pizza koyuyor. Pişmesi sekiz dakika sürecek.'),
    cue('stand', 6.5,
      'The waiter stands there and watches. The phone rings, and nobody picks it up.',
      'Garson başında durup bakıyor. Telefon çalıyor, kimse açmıyor.'),
    cue('idle', 6,
      'Eight minutes later there is one pizza, and nothing else got done.',
      'Sekiz dakika sonra bir pizza var, başka hiçbir iş yapılmadı.'),
  ]),
  chapter('Ring when it is done', 'Bitince zil çalsın', [
    cue('start', 5,
      'Let us start the oven, set its bell, and walk away.',
      'Fırını çalıştıralım, zilini kuralım ve başından ayrılalım.'),
    cue('go', 6,
      'While it bakes, the waiter answers the phone and takes an order.',
      'Pizza pişerken garson telefonu açıyor ve sipariş alıyor.'),
    cue('ring', 6.5,
      'The bell rings. Only now does the waiter come back and take the pizza out.',
      'Zil çalıyor. Garson ancak şimdi dönüp pizzayı çıkarıyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7.5,
      'This is called non-blocking I/O. I/O is input and output: reading a file, asking a server.',
      'Buna non-blocking I/O denir. I/O giriş ve çıkış demektir: dosya okumak, bir sunucuya sormak.'),
    cue('os', 8,
      'For the network, the operating system does the waiting. It can watch thousands of connections.',
      'Ağ işlerinde beklemeyi işletim sistemi üstlenir. Binlerce bağlantıyı aynı anda gözleyebilir.'),
    cue('pool', 7.5,
      'File work goes to a small team in the back, the thread pool. It has four threads by default.',
      'Dosya işleri arkadaki küçük bir ekibe gider: thread pool. Ayarlamazsan dört thread’i vardır.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('sync', 7.5,
      'But not every call walks away. Those that end in Sync, like readFileSync, stand and wait.',
      'Ama her çağrı başından ayrılmaz. readFileSync gibi Sync ile bitenler durup bekler.'),
    cue('recap', 6.5,
      'Non-blocking I/O in one line: start it, go on, and get called when it is done.',
      'Tek cümleyle non-blocking I/O: işi başlat, yoluna devam et, bitince sana haber gelsin.'),
  ]),
])
