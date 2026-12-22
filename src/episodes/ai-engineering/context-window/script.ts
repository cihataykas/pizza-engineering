import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `function buildContext(rules, summary, notes, question) {
  const papers = [rules, summary, question]
  let used = countTokens(papers)

  // The newest notes first, for as long as they fit
  for (const note of notes.toReversed()) {
    if (used + countTokens(note) > LIMIT - ROOM_FOR_ANSWER) break
    papers.splice(2, 0, note)
    used += countTokens(note)
  }
  return papers
}

// The model remembers nothing, so we send everything again each time
const answer = await model.generate(buildContext(rules, summary, notes, question))`

export const script = buildScript([
  chapter('A long evening', 'Uzun bir akşam', [
    cue('open', 7.5,
      'Ada tells the robot: no nuts for me, please! The robot puts a note on the counter.',
      'Ada robota diyor ki: Benimki fıstıksız olsun, lütfen! Robot tezgâha bir not koyuyor.'),
    cue('fill', 7,
      'The evening goes on. Every new order is one more paper on the counter.',
      'Akşam ilerliyor. Her yeni sipariş, tezgâhta bir kâğıt daha demek.'),
    cue('fall', 7,
      'Only six papers fit. When a new one comes, the oldest one falls off.',
      'Yalnızca altı kâğıt sığıyor. Yenisi gelince en eskisi yere düşüyor.'),
    cue('oops', 7.5,
      'Ada orders again, and the robot adds nuts! It only knows what is on the counter.',
      'Ada yine sipariş veriyor. Robot fıstık koyuyor! Çünkü yalnızca tezgâhtakini biliyor.'),
  ]),
  chapter('Keep what matters', 'Önemli olanı tut', [
    cue('short', 7.5,
      'One fix: turn the old papers into one short summary. No nuts stays on it.',
      'Bir çözüm: Eski kâğıtları tek bir kısa özete çevir. Fıstık uyarısı orada kalsın.'),
    cue('fetch', 7.5,
      'Another fix: keep old papers in a drawer, and bring back only the one you need.',
      'Başka bir çözüm: Eski kâğıtları çekmecede sakla, yalnızca gerekeni geri getir.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 8,
      'The counter is the context window: all the text a model can see at once, with its own answer.',
      'Bu tezgâhın adı context window: modelin bir anda görebildiği bütün metin. Kendi cevabı da dahil.'),
    cue('memory', 8.5,
      'It has no memory between visits. The app has to put the notes back on the counter every time.',
      'İki ziyaret arasında hiçbir şey hatırlamaz. Notları her seferinde uygulama geri koymalıdır.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('tokens', 9,
      'A real window is counted in tokens, not papers. If too many come, the app must drop some, or it gets an error.',
      'Gerçekte kâğıt değil token sayılır. Fazlası gelirse uygulama bir kısmını çıkarır, yoksa hata alır.'),
    cue('bigger', 8.5,
      'A bigger counter helps, but it costs more. And the robot can still miss a paper in the middle.',
      'Daha büyük tezgâh işe yarar ama pahalıdır. Robot ortadaki bir kâğıdı yine de kaçırabilir.'),
    cue('recap', 7,
      'Context window in one line: what is not on the counter, the model does not know.',
      'Tek cümleyle context window: tezgâhta olmayan şeyi model bilmez.'),
  ]),
])
