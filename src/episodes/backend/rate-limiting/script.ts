import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `const seconds = (now - bowl.time) / 1000
bowl.tokens = Math.min(5, bowl.tokens + seconds / 2)
bowl.time = now

if (bowl.tokens < 1) return error(429)

bowl.tokens = bowl.tokens - 1
return makePizza(request)`

export const script = buildScript([
  chapter('One loud guest', 'Sesi çok çıkan biri', [
    cue('open', 6,
      'One guest keeps shouting orders. Ten, fifty, a hundred.',
      'Bir müşteri durmadan sipariş veriyor. On, elli, yüz.'),
    cue('others', 6,
      'The cook only hears this guest. Nobody else gets a turn.',
      'Aşçı yalnızca onu duyuyor. Başkasına sıra gelmiyor.'),
  ]),
  chapter('A bowl of tokens', 'Bir kâse jeton', [
    cue('bowl', 7,
      'So each guest gets a bowl with 5 tokens. One order costs one token.',
      'Biz de herkese 5 jetonluk bir kâse veriyoruz. Her sipariş bir jeton.'),
    cue('empty', 7,
      'Five quick orders, and the bowl is empty. The sixth one has to wait.',
      'Arka arkaya beş sipariş ve kâse boş. Altıncı sipariş bekleyecek.'),
    cue('refill', 7,
      'Every 2 seconds, one new token drops in. Then you can order again.',
      'Her 2 saniyede bir yeni jeton düşüyor. O zaman yine sipariş verebilirsin.'),
    cue('fair', 6,
      'Now the other guests get their pizza too.',
      'Artık diğer müşteriler de pizzasını alıyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      'This is called rate limiting: a limit on how often you may ask.',
      'Bunun adı rate limiting: ne sıklıkta isteyebileceğinin sınırı.'),
    cue('status', 7,
      'The server answers 429: too many requests. It can also say when to come back.',
      'Server 429 der: çok fazla istek. Ne zaman döneceğini de söyleyebilir.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('who', 8,
      'We can see our guests. A server only sees an address, and many people can share one.',
      'Biz müşteriyi görürüz. Server ise bir adres görür ve onu çok kişi paylaşabilir.'),
    cue('many', 8,
      'And with three servers, all of them must look at the same bowl. If not, 5 becomes 15.',
      'Üç server varsa hepsi aynı kâseye bakmalı. Yoksa 5 jeton 15 olur.'),
    cue('recap', 6,
      'Rate limiting in one line: nobody takes it all, so everyone gets some.',
      'Tek cümleyle rate limiting: kimse hepsini alamaz, herkese yeter.'),
  ]),
])
