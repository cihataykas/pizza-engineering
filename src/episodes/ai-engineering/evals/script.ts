import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `const orders = await loadTestOrders() // the same 20 every time

async function score(recipe) {
  let right = 0
  for (const order of orders) {
    const answer = await model.reply(recipe, order.text)
    if (order.isRight(answer)) right++
  }
  return right / orders.length
}

await score(oldRecipe) // 0.7
await score(newRecipe) // 0.85`

export const script = buildScript([
  chapter('One lucky pizza', 'Şanslı bir pizza', [
    cue('open', 7,
      'The robot cook gets a new recipe. The first pizza is great, and everybody cheers!',
      'Robot aşçıya yeni bir tarif veriyoruz. İlk pizza harika oluyor, herkes bayılıyor!'),
    cue('luck', 6,
      'But is the recipe really better? One good pizza can be luck.',
      'Peki tarif gerçekten daha mı iyi? Tek bir pizza şans eseri de güzel olabilir.'),
  ]),
  chapter('The same 20 orders', 'Hep aynı 20 sipariş', [
    cue('same', 7,
      'So we write 20 test orders. Every recipe has to cook exactly the same 20.',
      'Biz de 20 deneme siparişi yazıyoruz. Her tarif tam olarak bu 20 siparişi pişiriyor.'),
    cue('count', 8,
      'The old recipe gets 14 of 20 right, the new one 17. Now we count instead of guessing.',
      'Eski tarif 20 siparişin 14’ünü doğru yapıyor, yenisi 17’sini. Artık tahmin etmiyoruz, sayıyoruz.'),
    cue('worse', 7.5,
      'Look closely: 5 orders got better, but 2 got worse. We have to look at those two.',
      'Dikkatli bakalım: 5 sipariş düzelmiş, ama 2 sipariş bozulmuş. O ikisini incelemeliyiz.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      'These tests are called evals. They measure how well a model does its job.',
      'Bu denemelerin adı evals. Bir modelin işini ne kadar iyi yaptığını ölçerler.'),
    cue('graders', 8.5,
      'Who says what is right? A fixed rule, a person, or another model. But that one must be checked too.',
      'Neyin doğru olduğunu kim söyler? Sabit bir kural, bir insan ya da başka bir model. Ama o da denetlenmeli.'),
    cue('rate', 8.5,
      'A model can answer the same question differently each time. So we ask several times and measure a rate.',
      'Model aynı soruya her seferinde başka cevap verebilir. O yüzden çok kez sorar, doğru oranını ölçeriz.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('real', 7.5,
      'Test orders must look like real ones, and some must be hard, like half salami, half veggie.',
      'Deneme siparişleri gerçeğine benzemeli. Zorları da olmalı, yarısı sucuklu yarısı sebzeli gibi.'),
    cue('grow', 6.5,
      'When a guest finds a mistake, it becomes a new test order. The list grows.',
      'Bir müşteri hata bulursa, o da yeni bir deneme siparişi olur. Liste büyür.'),
    cue('few', 7,
      '20 orders are still few. Even 14 against 17 can be luck. More orders tell you more.',
      '20 sipariş yine de az. 14’e karşı 17 bile şans olabilir. Çok sipariş daha çok şey söyler.'),
    cue('recap', 7,
      'Evals in one line: ask every version the same questions, and count.',
      'Tek cümleyle evals: her sürüme aynı soruları sor ve doğruları say.'),
  ]),
])
