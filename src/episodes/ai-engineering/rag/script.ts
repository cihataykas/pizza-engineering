import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `const question = 'Are there nuts in the pesto today?'

// 1. Retrieve: find the two best pieces of text
const pages = await search(question, { limit: 2 })

// 2. Augment: put them next to the question
const prompt = \`Answer only from these pages and name the page.
If the answer is not there, say so.

\${pages.map((p) => \`Page \${p.number}: \${p.text}\`).join('\\n')}

Question: \${question}\`

// 3. Generate: let the model write the answer
const answer = await model.generate(prompt)`

export const script = buildScript([
  chapter('Last year’s answer', 'Geçen yılın cevabı', [
    cue('open', 7,
      'Leo must not eat nuts. “Are there nuts in the pesto today?”',
      'Leo’nun fındığa, cevize alerjisi var. “Bugünkü pestoda bunlardan var mı?”'),
    cue('stale', 8,
      'The robot learned everything last year. The recipe is new, but the robot still says: no nuts!',
      'Robot her şeyi geçen yıl öğrendi. Tarif değişti, ama robot hâlâ “Yok!” diyor.'),
  ]),
  chapter('Look it up first', 'Önce kitaba bak', [
    cue('find', 7.5,
      'What if it looks it up first? A helper searches the shop’s binder for the right pages.',
      'Önce kitaba baksa ne olur? Bir yardımcı dükkânın dosyasında doğru sayfaları arıyor.'),
    cue('put', 7,
      'It finds two good pages and puts them on the counter, next to the question.',
      'İki uygun sayfa buluyor ve onları tezgâha, sorunun yanına koyuyor.'),
    cue('answer', 7.5,
      'The robot reads them first. “Yes, there are walnuts in it. It is on page 12.”',
      'Robot önce onları okuyor: “Evet, içinde ceviz var. 12. sayfada yazıyor.”'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 8.5,
      'This is RAG: retrieval-augmented generation. Retrieve means find. Then the model writes.',
      'Bunun adı RAG: retrieval-augmented generation. Önce bilgi bulunur, sonra model yazar.'),
    cue('pieces', 8.5,
      'A computer cuts long documents into pieces. It finds them by word search or with embeddings.',
      'Bilgisayar uzun belgeleri parçalara böler. Parçaları kelime aramasıyla ya da embedding ile bulur.'),
    cue('prompt', 7.5,
      'The pieces travel to the model with the question. The model itself learns nothing new.',
      'Parçalar soruyla birlikte modele gider. Modelin kendisi yeni bir şey öğrenmez.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('wrong', 8,
      'But if the helper brings the wrong page, the answer is wrong too. And it still sounds sure.',
      'Ama yardımcı yanlış sayfayı getirirse cevap da yanlış olur. Üstelik yine çok emin konuşur.'),
    cue('source', 8.5,
      'So always show the source. Then Leo can open the page and check, and ask a real person if it matters.',
      'Bu yüzden kaynağı hep göster. Leo sayfayı açıp bakar, önemliyse gerçek bir insana da sorar.'),
    cue('recap', 7,
      'RAG in one line: look it up first, then answer, and say where you read it.',
      'Tek cümleyle RAG: önce bak, sonra cevap ver ve nerede okuduğunu söyle.'),
  ]),
])
