import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `git switch -c more-basil        # your own copy: a branch
git commit -am "Add more basil" # save a step, with a note

git switch main
git merge more-basil            # join it with the main recipe

git log --oneline               # every saved step
git revert HEAD                 # undo the last one, safely`

export const script = buildScript([
  chapter('One card, two cooks', 'Bir kart, iki aşçı', [
    cue('open', 7,
      'Mia and Leo both improve the same recipe. Each writes a new card.',
      'Mia ve Leo aynı tarifi geliştiriyor. İkisi de yeni bir kart yazıyor.'),
    cue('lost', 7.5,
      'Mia pins hers on the wall. Leo pins his over it. Mia’s change is lost.',
      'Mia kartını duvara asıyor. Leo üstüne kendininkini asıyor. Mia’nınki kayboldu.'),
  ]),
  chapter('Work on copies', 'Kopya üzerinde çalış', [
    cue('copy', 7,
      'New rule: the main card stays. Each cook works on their own copy.',
      'Yeni kural: ana kart yerinde kalır. Herkes kendi kopyasında çalışır.'),
    cue('save', 7.5,
      'After every good step they save it, with a short note about what changed.',
      'Her iyi adımda kaydederler ve neyin değiştiğini kısaca not ederler.'),
    cue('join', 7.5,
      'Then the copies are joined, line by line. Now both changes are there.',
      'Sonra kopyalar satır satır birleştirilir. Şimdi iki değişiklik de orada.'),
    cue('clash', 8,
      'What if both changed the same line? Then a person has to choose.',
      'Peki ikisi de aynı satırı değiştirdiyse? O zaman bir insan seçmek zorunda.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      'This idea is version control. The best-known tool for it is Git.',
      'Bu fikrin adı version control. En bilinen aracı ise Git.'),
    cue('words', 8.5,
      'A copy is a branch, a saved step is a commit, joining is a merge. A clash is a conflict.',
      'Kopya branch, kaydedilen adım commit, birleştirme merge, çakışma ise conflict.'),
    cue('history', 7.5,
      'No commit is thrown away. If today’s recipe is bad, go back to yesterday’s.',
      'Hiçbir commit atılmaz. Bugünkü tarif kötüyse dünküne dönersin.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('files', 7.5,
      'Git looks after a whole folder, and every computer keeps the full history.',
      'Git koca bir klasöre bakar ve her bilgisayarda geçmişin tamamı durur.'),
    cue('taste', 7.5,
      'But it compares lines, not taste. Two good changes can still be bad together.',
      'Ama satırları karşılaştırır, tadı değil. İki iyi değişiklik birlikte kötü olabilir.'),
    cue('recap', 7.5,
      'Version control in one line: work on copies, save each step, then join them.',
      'Tek cümleyle version control: kopyada çalış, her adımı kaydet, sonra birleştir.'),
  ]),
])
