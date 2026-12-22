import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `// embed() asks a trained model for the numbers of a text
const question = await embed('I am hungry')

function similarity(a, b) { // 1 means the same direction
  let dot = 0, sizeA = 0, sizeB = 0
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i]
    sizeA += a[i] ** 2
    sizeB += b[i] ** 2
  }
  return dot / Math.sqrt(sizeA * sizeB)
}

const nearest = texts.toSorted((x, y) =>
  similarity(question, y.numbers) - similarity(question, x.numbers))[0]`

export const script = buildScript([
  chapter('Another one like this', 'Buna benzeyen bir tane', [
    cue('open', 7,
      'Ada loves the Volcano, but it is sold out. Which pizza tastes like this one?',
      'Ada Volkan’a bayılıyor ama bugün kalmamış. Hangi pizza buna benziyor?'),
    cue('names', 7,
      'The names do not help. Volcano and Dragon sound different, but both are hot.',
      'İsimlere bakmak işe yaramaz. Volkan ile Ejderha farklı isimler, ama ikisi de acı.'),
  ]),
  chapter('A map of taste', 'Lezzet haritası', [
    cue('taste', 7,
      'So we taste each pizza and write two numbers: how spicy, and how cheesy.',
      'Her pizzayı tadıp iki sayı yazıyoruz: ne kadar acı, ne kadar peynirli.'),
    cue('place', 7,
      'Volcano is 8 and 3. Those two numbers are also a place on a map.',
      'Volkan 8 ve 3 alıyor. Bu iki sayı aynı zamanda haritada bir yer.'),
    cue('near', 8,
      'Similar pizzas are near each other. We measure, and Dragon is the closest. Ada likes it!',
      'Benzer pizzalar yan yana duruyor. Ölçüyoruz: En yakını Ejderha. Ada da onu seviyor!'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7.5,
      'This is called an embedding: a list of numbers that is a place on a map.',
      'Bunun adı embedding: haritada bir yer gösteren sayı listesi.'),
    cue('meaning', 8.5,
      'It works for meaning too. “I am hungry” is near “Let’s eat”, although they share no word.',
      'Anlam için de işe yarar. “Karnım aç” ile “Yemek yiyelim” yakındır, ortak kelimeleri olmasa da.'),
    cue('model', 8,
      'A trained model makes these numbers. Not two, but hundreds or thousands for each text.',
      'Bu sayıları eğitilmiş bir model üretir. Her metin için iki değil, yüzlerce ya da binlerce.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('nameless', 8,
      'Our numbers have names, like spicy. In a real embedding, one number alone has no simple name.',
      'Bizim sayıların adı var: acı, peynirli. Gerçekte ise tek bir sayının basit bir adı yoktur.'),
    cue('similar', 8.5,
      'And near only means similar, not true. “The oven is on” is close to “The oven is off”.',
      'Yakın olmak da doğru olmak değildir. “Fırın açık” ile “Fırın kapalı” birbirine yakındır.'),
    cue('recap', 7,
      'Embedding in one line: turn meaning into a place, then look who lives nearby.',
      'Tek cümleyle embedding: anlamı haritada bir yere çevir, sonra komşularına bak.'),
  ]),
])
