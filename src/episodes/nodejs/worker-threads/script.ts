import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `// shop.js
import { Worker } from 'node:worker_threads'

const worker = new Worker(new URL('./sum.js', import.meta.url))
worker.postMessage([90, 80, 85]) // sends a copy
worker.on('message', (total) => console.log('Total:', total))

// sum.js: runs on its own thread
import { parentPort } from 'node:worker_threads'

parentPort.once('message', (receipts) => {
  parentPort.postMessage(receipts.reduce((sum, price) => sum + price, 0))
})`

export const script = buildScript([
  chapter('A year of receipts', 'Bir yıllık fiş', [
    cue('open', 7,
      'The owner wants the total of all receipts of the year. It is a mountain of paper.',
      'Dükkân sahibi bütün yılın fişlerinin toplamını istiyor. Dağ gibi kâğıt var.'),
    cue('alone', 5,
      'If the waiter adds them up, the tables get nothing.',
      'Toplamayı garson yaparsa masalara kimse bakmaz.'),
    cue('between', 6.5,
      'And one receipt at a time, between two tables, would take until next week.',
      'İki masa arasında birer birer toplasa bu iş haftaya kadar sürer.'),
  ]),
  chapter('A desk in the back room', 'Arka odada bir masa', [
    cue('desk', 6,
      'Let us put a helper in the back room, with a desk and a calculator.',
      'Arka odaya bir yardımcı koyalım. Bir masası, bir de hesap makinesi olsun.'),
    cue('copy', 7.5,
      'The waiter passes a copy of the receipts through the hatch, and goes back to the tables.',
      'Garson fişlerin bir kopyasını aradaki pencereden veriyor ve masalara dönüyor.'),
    cue('both', 6,
      'Both work at the same moment. Then a note with the total comes back.',
      'İkisi aynı anda çalışıyor. Sonra üstünde toplam yazan bir not geri geliyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      'This is a worker thread: a second thread in the same program, truly at the same time.',
      'Bunun adı worker thread: aynı programda, gerçekten aynı anda çalışan ikinci bir thread.'),
    cue('message', 7,
      'The two send each other messages. Normally the data is copied, so each has their own.',
      'İkisi birbirine mesaj gönderir. Veri normalde kopyalanır, herkesin kendi kopyası olur.'),
    cue('waiting', 6.5,
      'For waiting, you do not need one. The network and files already wait outside.',
      'Beklemek için buna gerek yok. Ağ ve dosyalar zaten dışarıda bekler.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('cost', 6.5,
      'A new thread takes time and memory to start. For a tiny sum, do it yourself.',
      'Yeni bir thread’i başlatmak zaman ve bellek ister. Ufacık bir toplamı kendin yap.'),
    cue('recap', 6.5,
      'Worker threads in one line: calculate in the back, so the front stays free.',
      'Tek cümleyle worker thread: arkada hesapla ki ön taraf boş kalsın.'),
  ]),
])
