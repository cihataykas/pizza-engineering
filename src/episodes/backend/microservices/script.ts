import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `const answer = await fetch('https://oven.example/bake', {
  method: 'POST',
  body: JSON.stringify(dough),
  signal: AbortSignal.timeout(2000),
}).catch(() => null)

if (!answer?.ok) return tryLater(dough)`

export const script = buildScript([
  chapter('One big kitchen', 'Tek büyük mutfak', [
    cue('open', 7,
      'One big kitchen does everything. It makes the dough, bakes and delivers.',
      'Tek bir büyük mutfak her işi yapıyor: hamur, pişirme ve teslimat.'),
    cue('stuck', 7,
      'Then the dough machine breaks and the fuse blows. Everything stops.',
      'Derken hamur makinesi bozuluyor, sigorta atıyor. Her şey duruyor.'),
    cue('grow', 7,
      'And if only the oven is slow, you still build a whole second kitchen.',
      'Yavaş olan yalnızca fırınsa bile koca bir mutfak daha kuruyorsun.'),
  ]),
  chapter('Three small kitchens', 'Üç küçük mutfak', [
    cue('split', 7,
      'So we make three small kitchens. Each one has a single job.',
      'Biz de üç küçük mutfak yapıyoruz. Her birinin tek bir işi var.'),
    cue('alone', 7,
      'Is the oven slow? We add one more oven and touch nothing else.',
      'Fırın mı yavaş? Bir fırın daha ekliyoruz, gerisine dokunmuyoruz.'),
    cue('broken', 7,
      'Now delivery loses its power. But dough and oven keep working.',
      'Bu kez teslimatın elektriği gidiyor. Ama hamur ve fırın çalışıyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 8,
      'These are microservices: small programs that run apart and talk to each other.',
      'Bunun adı microservices: ayrı çalışan ve birbiriyle konuşan küçük programlar.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('chain', 8,
      'Passing dough to a friend is quick. Between servers, each call takes time and can get lost.',
      'Hamuru yandakine uzatmak kolay. Server’lar arasında ise her çağrı zaman alır, bazen kaybolur.'),
    cue('limit', 7,
      'So never wait forever. After 2 seconds, give up and try again later.',
      'Bu yüzden sonsuza dek bekleme. 2 saniye sonra bırak, sonra yeniden dene.'),
    cue('mono', 7,
      'One big program is called a monolith. That is not a bad word.',
      'Tek büyük programa monolith denir. Bu kötü bir söz değil.'),
    cue('start', 8,
      'Start with one good kitchen. Split it when one part really has to grow alone.',
      'İyi bir mutfakla başla. Bir parçanın tek başına büyümesi gerekince ayır.'),
    cue('recap', 6,
      'Microservices in one line: small and separate, but they must talk.',
      'Tek cümleyle microservices: küçük ve ayrı, ama konuşmaları şart.'),
  ]),
])
