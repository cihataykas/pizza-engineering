import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `// Runs on the server. Its code is not sent to the browser.
async function Menu() {
  const pizzas = await db.pizzas.all()

  return pizzas.map((pizza) => (
    <Card key={pizza.id} pizza={pizza}>
      <LikeButton id={pizza.id} />
    </Card>
  ))
}

// LikeButton.jsx starts with 'use client'. It reacts to clicks.`

export const script = buildScript([
  chapter('Cook it at the table', 'Masada pişir', [
    cue('open', 5.5,
      'In this shop, every guest makes the pizza at their own table.',
      'Bu dükkânda her müşteri pizzasını kendi masasında yapıyor.'),
    cue('carry', 6.5,
      'So we carry everything there: the flour, the oven, the thick recipe book.',
      'Bu yüzden her şeyi oraya taşıyoruz: unu, fırını, kalın tarif kitabını.'),
    cue('wait', 5.5,
      'The guest waits and waits, and the small table is already full.',
      'Müşteri bekliyor da bekliyor. Küçük masa çoktan doldu.'),
  ]),
  chapter('Cook it in the kitchen', 'Mutfakta pişir', [
    cue('kitchen', 6,
      'Let us cook in the kitchen, and carry out only the finished pizza.',
      'Mutfakta pişirelim, masaya yalnızca hazır pizzayı götürelim.'),
    cue('near', 7,
      'The kitchen is right next to the storeroom too, so getting the cheese takes a moment.',
      'Hem mutfak deponun hemen yanında. Peyniri almak bir an sürer.'),
    cue('table', 6,
      'But some things have to happen at the table, like ringing the bell.',
      'Ama bazı şeyler masada olmak zorunda. Zili çalmak gibi.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('server', 7.5,
      'Parts made only in the kitchen are called Server Components. Their code stays on the server.',
      'Yalnızca mutfakta hazırlanan parçalara Server Component denir. Kodları sunucuda kalır.'),
    cue('client', 6.5,
      'Parts that react to you are Client Components: a click, a text box, a counter.',
      'Sana tepki veren parçalar Client Component’tir: bir tıklama, bir yazı kutusu, bir sayaç.'),
    cue('mix', 6.5,
      'One page can mix the two: finished where you read, and live where you touch.',
      'Bir sayfada ikisi birlikte olabilir: okuduğun yer hazır, dokunduğun yer canlı.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('names', 8.5,
      'The names can fool you. A Client Component is often drawn once on the server too, so you see it sooner.',
      'Adlar yanıltabilir. Client Component de çoğu zaman bir kez sunucuda çizilir, böylece onu daha erken görürsün.'),
    cue('recap', 6.5,
      'Server Components in one line: cook in the kitchen, send only what is ready.',
      'Tek cümleyle Server Component: mutfakta pişir, yalnızca hazır olanı gönder.'),
  ]),
])
