import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `const prompt = (guest) => \`
You take pizza orders for a family restaurant.

Order: one pizza for \${guest.name}, who is \${guest.age} years old.
Limits: size small. Nothing spicy. No fish.
Example: { "size": "small", "toppings": ["tomato", "cheese"], "slices": 6 }
Answer with JSON in the same form as the example, and nothing else.
If something is missing, ask for it.\`

// One good answer can be luck, so try several guests
for (const guest of testGuests) {
  const answer = await model.generate(prompt(guest))
  console.log(guest.name, isGoodOrder(answer, guest))
}`

export const script = buildScript([
  chapter('Make a nice pizza', 'Güzel bir pizza yap', [
    cue('open', 6.5,
      'Ada tells the robot: make a nice pizza! What could go wrong?',
      'Ada robota diyor ki: Güzel bir pizza yap! Ne ters gidebilir ki?'),
    cue('five', 7.5,
      'We ask five times and get five different pizzas. One is huge. One has fish on it.',
      'Beş kez istiyoruz, beş farklı pizza geliyor. Biri kocaman. Birinin üstünde balık var.'),
    cue('why', 7,
      'Nice can mean a hundred things. The robot does not know yours, so it guesses.',
      'Güzel sözü yüz farklı anlama gelebilir. Robot seninkini bilmez, o yüzden tahmin eder.'),
  ]),
  chapter('A clear order', 'Net bir sipariş', [
    cue('who', 7.5,
      'So we write more. It is for Efe, who is six. One small pizza. Nothing spicy, no fish.',
      'Daha çok şey yazıyoruz. Efe için, altı yaşında. Bir küçük pizza. Acı yok, balık yok.'),
    cue('example', 7.5,
      'We add an example: like last week’s pizza. And how it should come: in six slices.',
      'Bir örnek ekliyoruz: Geçen haftaki pizza gibi. Nasıl gelsin? Altı dilim halinde.'),
    cue('better', 7,
      'We ask five times again. Now four of the five are what we wanted.',
      'Yine beş kez istiyoruz. Bu sefer beş pizzanın dördü tam istediğimiz gibi.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 8,
      'This is prompt engineering. A prompt is the text you give the model before it answers.',
      'Bunun adı prompt engineering. Prompt, cevap vermeden önce modele verdiğin metindir.'),
    cue('parts', 8,
      'A good prompt says who it is for, what to do, the limits, an example, and the form of the answer.',
      'İyi bir prompt şunları söyler: kim için, ne yapılacak, sınırlar, bir örnek ve cevabın biçimi.'),
    cue('test', 8,
      'Then try it on several orders, not just one. A single good answer can be luck.',
      'Sonra tek siparişle değil, birkaç siparişle dene. Tek bir iyi cevap şans olabilir.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('ask', 7.5,
      'A human cook would ask you back: how big? A model often just guesses.',
      'İnsan bir aşçı sana geri sorardı: Ne kadar büyük? Model ise çoğu zaman tahmin eder.'),
    cue('magic', 8,
      'And there is no magic spell. Clear words help, but they do not guarantee a good answer.',
      'Üstelik sihirli bir söz yoktur. Net sözler işe yarar ama iyi cevabı garanti etmez.'),
    cue('recap', 7,
      'Prompt engineering in one line: say clearly what you want, then test it.',
      'Tek cümleyle prompt engineering: ne istediğini açıkça söyle, sonra dene.'),
  ]),
])
