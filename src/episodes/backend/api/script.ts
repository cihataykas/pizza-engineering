import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `const response = await fetch('/orders', {
  method: 'POST',
  body: JSON.stringify({ pizza: 'Napoli' }),
})

const order = await response.json()
// { id: 12, status: 'preparing' }`

export const script = buildScript([
  chapter('Everyone in the kitchen', 'Herkes mutfakta', [
    cue('open', 6,
      'Hungry guests want pizza, so they walk straight into the kitchen.',
      'Acıkan müşteriler pizza istiyor ve doğruca mutfağa giriyor.'),
    cue('chaos', 7,
      'Everyone asks in their own way and touches everything. The cook cannot work.',
      'Herkes başka türlü istiyor, her şeye dokunuyor. Aşçı çalışamıyor.'),
  ]),
  chapter('Put a waiter in between', 'Araya bir garson koy', [
    cue('waiter', 6,
      'Now a waiter stands in between, with a menu in hand.',
      'Şimdi araya bir garson giriyor. Elinde de bir menü var.'),
    cue('ask', 7,
      'The guest picks something from the menu. The waiter takes the order to the kitchen.',
      'Müşteri menüden seçiyor. Garson siparişi mutfağa iletiyor.'),
    cue('answer', 7,
      'When the pizza is ready, the waiter brings it. The guest never sees the kitchen.',
      'Pizza hazır olunca garson getiriyor. Müşteri mutfağı hiç görmüyor.'),
    cue('unknown', 6,
      'If you ask for something that is not on the menu, you get a clear “no”.',
      'Menüde olmayan bir şey istersen net bir cevap alırsın: “Yok.”'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      'The waiter and the menu together are an API: the agreed way for programs to talk.',
      'Garson ve menü birlikte API’dir: programların anlaşarak konuşma yolu.'),
    cue('messages', 7,
      'What you ask for is a request. What comes back is a response.',
      'Senin istediğin şeye request, geri gelene response denir.'),
    cue('inside', 7,
      'The kitchen can change completely. If the menu stays the same, guests do not notice.',
      'Mutfak baştan aşağı değişebilir. Menü aynı kaldıkça müşteri fark etmez.'),
    cue('code', 9,
      'In code, you send a request to an address and wait for the response.',
      'Kodda bir adrese istek gönderir ve cevabını beklersin.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('exact', 8,
      'A waiter understands “the usual, please”. An API needs exactly the format it asked for.',
      'Garson “her zamankinden” deyince anlar. API ise tam istediği biçimi bekler.'),
    cue('recap', 6,
      'API in one line: a clear menu of what you can ask another program.',
      'Tek cümleyle API: başka bir programdan neler isteyebileceğinin menüsü.'),
  ]),
])
