import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `console.log('1: take the order')

setTimeout(() => {
  console.log('4: bring the pizza')
}, 1000)

Promise.resolve().then(() => {
  console.log('3: a promise goes before the timer')
})

console.log('2: go on to the next table')`

export const script = buildScript([
  chapter('Three tables, one waiter', 'Üç masa, tek garson', [
    cue('open', 6,
      'Three tables, one waiter. Everybody wants something at the same moment.',
      'Üç masa, tek garson. Herkes aynı anda bir şey istiyor.'),
    cue('stay', 6.5,
      'The waiter stays at table 1 until that meal is over. The others only wait.',
      'Garson, yemek bitene kadar 1. masadan ayrılmıyor. Diğerleri bekleyip duruyor.'),
    cue('leave', 5,
      'Table 3 has waited so long that the guest goes home.',
      '3. masadaki müşteri o kadar bekledi ki kalkıp eve gidiyor.'),
  ]),
  chapter('One small job at a time', 'Her seferinde küçük bir iş', [
    cue('small', 7,
      'Let us cut the work into small jobs: take an order, bring a pizza, bring the bill.',
      'İşi küçük parçalara bölelim: sipariş al, pizza götür, hesap getir.'),
    cue('shelf', 7,
      'The kitchen does the slow part. When something is ready, it puts a note on the shelf.',
      'Yavaş kısmı mutfak yapıyor. Bir şey hazır olunca rafa bir not koyuyor.'),
    cue('next', 6.5,
      'The waiter takes the next note, does that one job, and comes back for another.',
      'Garson sıradaki notu alıyor, o tek işi yapıyor ve yenisi için geri geliyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7.5,
      'In Node.js, your JavaScript normally runs on one thread: one waiter, one job at a time.',
      'Node.js’te JavaScript kodun normalde tek thread’de çalışır: tek garson, her seferinde tek iş.'),
    cue('callback', 6.5,
      'The job on a note is a callback: a function that runs when something is ready.',
      'Nottaki işe callback denir: bir şey hazır olunca çalışan fonksiyon.'),
    cue('loop', 7,
      'Take the next callback, run it to the end, look again. This round is the event loop.',
      'Sıradaki callback’i al, sonuna kadar çalıştır, yine bak. Bu döngünün adı event loop.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('shelves', 7.5,
      'We have one shelf. Node.js has several, like timers and network, and visits them in turn.',
      'Bizde tek raf var. Node.js’te birkaç tane var, zamanlayıcılar ve ağ gibi. Onları sırayla dolaşır.'),
    cue('recap', 7,
      'Event loop in one line: one waiter, always taking the next small job that is ready.',
      'Tek cümleyle event loop: tek garson, hep hazır olan sıradaki küçük işi alır.'),
  ]),
])
