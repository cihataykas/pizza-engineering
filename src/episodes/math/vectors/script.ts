import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `const add = (a, b) => a.map((n, i) => n + b[i])
const dot = (a, b) => a.reduce((sum, n, i) => sum + n * b[i], 0)
const length = (a) => Math.sqrt(dot(a, a))

add([6, 1], [-1, 1]) // [5, 2]: the drone and the wind

// 1 means the same direction, 0 means a right angle
const alike = (a, b) => dot(a, b) / (length(a) * length(b))

alike([8, 2], [4, 1]) // 1
alike([8, 2], [1, 6]) // about 0.4`

export const script = buildScript([
  chapter('The wind pushes', 'Rüzgâr itiyor', [
    cue('open', 7,
      'Our pizza drone flies straight at the red house. But it lands next to another one!',
      'Pizza drone’umuz dosdoğru kırmızı eve uçuyor. Ama başka bir yere iniyor!'),
    cue('wind', 6.5,
      'The wind has pushed it all the way. How do we work out where it really goes?',
      'Rüzgâr onu yol boyunca itti. Gerçekte nereye gideceğini nasıl hesaplarız?'),
  ]),
  chapter('Arrows, tip to tail', 'Oklar uç uca', [
    cue('arrows', 7,
      'We draw two arrows. One is the flight, one is the wind. A longer arrow is stronger.',
      'İki ok çizelim. Biri uçuş, biri rüzgâr. Uzun ok daha güçlü demek.'),
    cue('add', 8,
      'Now we put the wind at the tip of the flight. From the start to the end: that is the real way.',
      'Rüzgârı uçuşun ucuna koyalım. Baştan sona giden ok, gerçek yoldur.'),
    cue('aim', 7,
      'So the drone aims a bit against the wind. Now both arrows together end at the house.',
      'O zaman drone biraz rüzgâra karşı nişan alsın. Artık iki ok birlikte evde bitiyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7.5,
      'Such an arrow is called a vector: a direction and a length. A computer keeps it as numbers.',
      'Böyle bir oka vector, yani vektör denir: bir yönü ve uzunluğu vardır. Bilgisayar onu sayılarla saklar.'),
    cue('taste', 8,
      'The numbers can mean anything: how sweet, how spicy. Arrows that point the same way taste alike.',
      'Sayılar her şeyi anlatabilir: ne kadar tatlı, ne kadar acı. Aynı yöne bakan okların tadı benzer.'),
  ]),
  chapter('Where engineers use it', 'Mühendis bunu nerede kullanır?', [
    cue('use1', 7,
      'In a game, speed is a vector. For every picture, the program adds it to the place.',
      'Oyunda hız bir vektördür. Program her karede onu bulunduğu yere ekler.'),
    cue('use2', 8,
      '“You may also like”: you are an arrow, each film is an arrow. The app picks the closest direction.',
      '“Bunu da sevebilirsin”: sen bir oksun, her film bir ok. Uygulama yönü en yakın olanı seçer.'),
    cue('use3', 8,
      'AI turns a word into an arrow with hundreds of numbers. Dog and puppy point almost the same way.',
      'AI bir kelimeyi yüzlerce sayılı bir oka çevirir. Köpek ile yavru köpek neredeyse aynı yöne bakar.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('many', 7.5,
      'Nobody can draw an arrow with 300 numbers. But adding and comparing work just the same.',
      '300 sayılı bir oku kimse çizemez. Ama toplama ve karşılaştırma aynı şekilde çalışır.'),
    cue('recap', 6.5,
      'Vectors in one line: arrows made of numbers that you can add and compare.',
      'Tek cümleyle vectors: toplayıp karşılaştırabildiğin, sayılardan yapılmış oklar.'),
  ]),
])
