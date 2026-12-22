import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `const page = await notebook.find('grandma pizza')

const answer = await model.generate(\`
Answer only from the page below.
Copy the line you used.
If the page does not say it, answer: I do not know.

Page: \${page.text}
Question: What was the secret of grandma's pizza?\`)

// The model can still be wrong, so check that the line really exists
if (answer.quote && !page.text.includes(answer.quote)) {
  showWarning('We could not find this in the notebook')
}`

export const script = buildScript([
  chapter('Grandma’s secret', 'Anneannemin sırrı', [
    cue('open', 7,
      'Ada asks: what was the secret of my grandma’s pizza? The robot never saw that recipe.',
      'Ada soruyor: Anneannemin pizzasının sırrı neydi? Robot o tarifi hiç görmedi.'),
    cue('sure', 6.5,
      'But it answers at once: honey and cinnamon! It sounds very sure.',
      'Ama hemen cevap veriyor: Bal ve tarçın! Üstelik kendinden çok emin.'),
    cue('wrong', 7,
      'Then Ada finds the old notebook. The secret was garlic. The robot made it up!',
      'Sonra Ada eski defteri buluyor. Sır sarımsakmış. Robot bunu uydurmuş!'),
    cue('why', 7.5,
      'It was not lying. It had a gap, and filled it with words that sound likely.',
      'Yalan söylemiyordu. Bir boşluk vardı, onu kulağa olası gelen sözlerle doldurdu.'),
  ]),
  chapter('Close the gap', 'Boşluğu kapat', [
    cue('page', 7,
      'First fix: give it the real page. Now it can read instead of guess.',
      'İlk çözüm: Gerçek sayfayı önüne koy. Artık tahmin etmek yerine okuyabilir.'),
    cue('allow', 7,
      'Second fix: tell it that I do not know is a good answer too.',
      'İkinci çözüm: Bilmiyorum demenin de iyi bir cevap olduğunu söyle.'),
    cue('source', 7,
      'Third fix: ask where the answer comes from. Then open that page and check it.',
      'Üçüncü çözüm: Cevabın nereden geldiğini sor. Sonra o sayfayı aç ve kontrol et.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7.5,
      'This is called a hallucination: it sounds right, but it is made up.',
      'Bunun adı hallucination: kulağa doğru gelir ama uydurmadır.'),
    cue('computer', 8,
      'A model can also invent a book, a link or a number. It writes them just as smoothly as true ones.',
      'Model bir kitap, bir link ya da bir sayı da uydurabilir. Hepsini doğrular kadar akıcı yazar.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('tone', 8.5,
      'A cook usually notices when they do not know. A model can sound just as sure when it is wrong.',
      'Aşçı bilmediğini çoğu zaman fark eder. Model ise yanılırken de aynı derecede emin konuşabilir.'),
    cue('less', 8,
      'The fixes make it rarer, but it never goes away completely. So check what matters.',
      'Bu çözümler onu azaltır ama tamamen bitirmez. Bu yüzden önemli olanı kontrol et.'),
    cue('recap', 6,
      'Hallucination in one line: a sure voice is not proof.',
      'Tek cümleyle hallucination: kendinden emin bir ses kanıt değildir.'),
  ]),
])
