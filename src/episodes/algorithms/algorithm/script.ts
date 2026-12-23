import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `function biggest(numbers) {
  let best = numbers[0]

  for (const number of numbers) {
    if (number > best) best = number
  }

  return best
}

biggest([4, 9, 2, 7]) // 9`

export const script = buildScript([
  chapter('Same order, two pizzas', 'Aynı sipariş, iki pizza', [
    cue('open', 6.5,
      'Two guests order the same pizza. Two cooks start at the same time.',
      'İki müşteri aynı pizzayı istiyor. İki aşçı aynı anda işe başlıyor.'),
    cue('differ', 7.5,
      'But each cook works from memory. One pizza is pale. The other one is burnt.',
      'Ama ikisi de aklında kaldığı gibi yapıyor. Biri çiğ kalıyor, öbürü yanıyor.'),
  ]),
  chapter('Write the steps down', 'Adımları yaz', [
    cue('recipe', 6,
      'So we write a recipe: small steps, one after the other.',
      'O zaman bir tarif yazıyoruz: küçük adımlar, sırayla.'),
    cue('same', 8.5,
      'Now both cooks follow the same five steps. And both pizzas come out the same.',
      'Artık iki aşçı da aynı beş adımı izliyor. İki pizza da aynı çıkıyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 6.5,
      'A recipe like this is called an algorithm: clear steps to a result.',
      'Böyle bir tarife algorithm denir: seni sonuca götüren net adımlar.'),
    cue('exact', 8,
      'Every step must be exact. “Bake it a little” is a guess. “Bake it for 8 minutes” is a step.',
      'Her adım net olmalı. “Biraz pişir” bir tahmindir. “8 dakika pişir” ise bir adımdır.'),
    cue('order', 7.5,
      'The order matters too. Bake first and add the cheese later, and it never melts.',
      'Sıra da önemli. Önce pişirip peyniri sonra koyarsan peynir hiç erimez.'),
  ]),
  chapter('Inside a computer', 'Bilgisayarın içinde', [
    cue('biggest', 6.5,
      'A computer works like this too. Which of these numbers is the biggest?',
      'Bilgisayar da böyle çalışır. Bu sayıların en büyüğü hangisi?'),
    cue('compare', 9.5,
      'It takes the first one, then looks at the next. It keeps the bigger one, and goes on until the end.',
      'İlkini alır, sonrakine bakar. Büyük olanı elinde tutar ve sona kadar böyle devam eder.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('guess', 8,
      'A cook can guess when a step is missing. A computer cannot. It does only what the steps say.',
      'Aşçı eksik adımı tahmin eder. Bilgisayar edemez. Yalnızca yazılan adımları yapar.'),
    cue('choice', 8,
      'And one job can have many algorithms. All give the same result, but some need fewer steps.',
      'Bir işin birçok algorithm’ı olabilir. Sonuç aynıdır, ama bazısı daha az adım ister.'),
    cue('recap', 6.5,
      'Algorithm in one line: clear steps, in order, that end with a result.',
      'Tek cümleyle algorithm: sırayla giden ve bir sonuçla biten net adımlar.'),
  ]),
])
