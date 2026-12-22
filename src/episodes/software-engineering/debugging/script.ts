import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `git bisect start
git bisect bad              # today it is broken
git bisect good v1.4        # here it still worked

# Git jumps to the middle. Test it, then answer:
git bisect good             # or: git bisect bad

# After a few answers, Git names the change that broke it.`

export const script = buildScript([
  chapter('Fix everything at once?', 'Her şeyi birden düzeltmek mi?', [
    cue('open', 6,
      'The pizza is burnt again! The cook wants to fix it, fast.',
      'Pizza yine yandı! Aşçı bunu hemen düzeltmek istiyor.'),
    cue('all', 8,
      'New flour, less heat, a higher shelf, all at once. It works, but nobody knows why.',
      'Yeni un, az ateş, üst raf, hepsi birden. Oldu ama neden olduğunu bilen yok.'),
  ]),
  chapter('Be a detective', 'Dedektif gibi düşün', [
    cue('repeat', 7.5,
      'So put it all back. First, make it happen again: same steps, same burnt pizza.',
      'Hepsini geri al. Önce aynı hatayı tekrarla: aynı adımlar, yine yanık pizza.'),
    cue('clues', 6.5,
      'Then look for clues. It went in fine and came out black.',
      'Sonra ipuçlarına bak. Fırına iyi girdi, simsiyah çıktı.'),
    cue('halve', 8,
      'We have 8 suspects. In the other oven it bakes well, so only 4 are left.',
      'Elimizde 8 şüpheli var. Diğer fırında güzel pişti, demek ki 4 tane kaldı.'),
    cue('again', 8,
      'The heat is right too. But the timer says 5 minutes and my watch says 9!',
      'Isı da doğru. Ama sayaç 5 dakika diyor, saatim ise 9!'),
    cue('fix', 7.5,
      'Change only that one thing, then bake the same pizza again. Golden!',
      'Yalnızca onu değiştir ve aynı pizzayı bir daha pişir. Altın gibi!'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      'A mistake in a program is a bug. Finding and fixing it is debugging.',
      'Programdaki hataya bug denir. Onu bulup düzeltmeye de debugging.'),
    cue('logs', 7,
      'Programs leave clues too. A log is a diary of everything they did.',
      'Programlar da ipucu bırakır. Log, yaptıkları her şeyin günlüğüdür.'),
    cue('thousand', 7.5,
      'And halving is powerful: 1,000 suspects need only 10 checks.',
      'Yarıya bölmek de çok güçlü: 1.000 şüpheli için 10 kontrol yeter.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('rare', 7.5,
      'This oven burns every pizza. Some bugs appear only once in a while, and hide.',
      'Bu fırın her pizzayı yakıyor. Bazı bug’lar ise ara sıra çıkar, sonra saklanır.'),
    cue('recap', 7.5,
      'Debugging in one line: repeat it, halve the suspects, change one thing.',
      'Tek cümleyle debugging: tekrarla, şüphelileri yarıla, tek bir şeyi değiştir.'),
  ]),
])
