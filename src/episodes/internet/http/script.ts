import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `GET /menu HTTP/1.1
Host: pizza.example
Accept-Language: tr

HTTP/1.1 200 OK
Content-Type: text/html

<h1>Menü</h1>`

export const script = buildScript([
  chapter('Everyone writes the same slip', 'Herkes aynı fişi yazıyor', [
    cue('open', 7.5,
      'Guests shout their orders, and each one says it differently. The kitchen gets it wrong.',
      'Müşteriler siparişi bağırıyor, herkes başka türlü söylüyor. Mutfak karıştırıyor.'),
    cue('slip', 7,
      'So everybody fills in the same slip. What should we do? With what? And any wishes?',
      'Bu yüzden herkes aynı fişi dolduruyor. Ne yapalım? Neyi? Özel bir istek var mı?'),
  ]),
  chapter('The kitchen answers with a slip', 'Mutfak da fişle cevap veriyor', [
    cue('answer', 6.5,
      'The kitchen answers in the same way: first a number, then the thing itself.',
      'Mutfak da aynı şekilde cevap veriyor: önce bir sayı, sonra istenen şey.'),
    cue('codes', 7.5,
      '200 means: here you are. 404 means: we do not have that. 500: something broke in the kitchen.',
      '200, buyur demek. 404, bizde yok demek. 500 ise mutfakta bir şey bozuldu demek.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      'These slips are HTTP: a request from the browser, and a response from the server.',
      'Bu fişlerin adı HTTP: tarayıcıdan bir request, server’dan bir response.'),
    cue('verbs', 6.5,
      'GET asks for something. POST sends something new. DELETE takes something away.',
      'GET bir şey ister. POST yeni bir şey gönderir. DELETE bir şeyi siler.'),
    cue('digit', 7.5,
      'The first digit already helps. With 4, check your slip. With 5, the kitchen has to act.',
      'İlk rakam bile yardım eder. 4 ise fişine bak. 5 ise iş mutfağa düşer.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('forget', 6.5,
      'A waiter remembers you. HTTP does not. Every slip has to say everything again.',
      'Garson seni hatırlar. HTTP hatırlamaz. Her fiş her şeyi baştan anlatmalı.'),
    cue('card', 6.5,
      'And a plain HTTP slip is like a postcard. Everyone on the way can read it.',
      'Düz bir HTTP fişi kartpostal gibidir. Yoldaki herkes okuyabilir.'),
    cue('recap', 6,
      'HTTP in one line: one slip asks, one slip answers.',
      'Tek cümleyle HTTP: bir fiş sorar, bir fiş cevap verir.'),
  ]),
])
