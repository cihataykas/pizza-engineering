import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `from sklearn.tree import DecisionTreeClassifier

# Features: minutes, golden crust (1 = yes), bubbles
X = [[3, 0, 0], [9, 1, 6], [5, 0, 2], [10, 1, 7]]
# Labels: the right answer for each pizza
y = ["not ready", "ready", "not ready", "ready"]

model = DecisionTreeClassifier().fit(X, y)
model.predict([[9, 1, 6]])  # ["ready"]`

export const script = buildScript([
  chapter('Is it ready?', 'Pişti mi?', [
    cue('open', 6.5,
      'A new trainee stands at the oven. Is this pizza ready? Hard to say.',
      'Yeni çırak fırının başında. Bu pizza pişti mi? Söylemesi zor.'),
    cue('rule', 7.5,
      'The cook just sees it, but cannot explain it exactly. So how can the trainee learn?',
      'Usta bakınca anlıyor ama tam olarak anlatamıyor. Peki çırak bunu nasıl öğrenecek?'),
  ]),
  chapter('Photos with answers', 'Arkasında cevap yazan fotoğraflar', [
    cue('photo', 8.5,
      'We take photos of old pizzas. On the front there are clues: the crust, the minutes, the bubbles.',
      'Eski pizzaların fotoğrafını çekiyoruz. Önünde ipuçları var: kenarın rengi, dakika, kabarcıklar.'),
    cue('back', 6.5,
      'On the back, the cook writes the right answer: ready or not ready.',
      'Arkasına usta doğru cevabı yazıyor: pişmiş ya da pişmemiş.'),
    cue('guess', 8.5,
      'The trainee studies many photos. Then a new pizza comes, with no answer. 9 minutes, golden: ready!',
      'Çırak bir sürü fotoğrafa çalışıyor. Sonra cevabı olmayan yeni bir pizza geliyor. 9 dakika, kenarı kızarmış: pişmiş!'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 6.5,
      'The clues are called features. The right answer is called the label.',
      'İpuçlarının adı feature. Doğru cevabın adı ise label.'),
    cue('supervised', 9,
      'Learning from examples with answers is supervised learning. A computer can use thousands of them.',
      'Cevabı belli örneklerden öğrenmeye supervised learning denir. Bilgisayar binlerce örnek kullanabilir.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('plate', 9,
      'A useless clue can fool it. If every ready pizza was on a blue plate, it may learn that blue means ready.',
      'Gereksiz bir ipucu onu yanıltabilir. Pişmiş pizzaların hepsi mavi tabaktaysa “mavi, pişmiş demek” sanabilir.'),
    cue('wrong', 8.5,
      'Wrong labels teach wrong things. Mark one raw pizza as ready, and the whole rule moves.',
      'Yanlış label yanlış şey öğretir. Tek bir çiğ pizzaya “pişmiş” yazarsan bütün kural kayar.'),
    cue('blind', 9,
      'And it knows only the clues you give it. Nobody wrote down that the oven is extra hot today.',
      'Üstelik yalnızca verdiğin ipuçlarını bilir. Fırının bugün fazla sıcak olduğunu kimse yazmamış.'),
    cue('recap', 7.5,
      'Features and labels in one line: show the clues and the answers, and let it find the rule.',
      'Tek cümleyle features ve labels: ipuçlarını ve cevapları göster, kuralı kendisi bulsun.'),
  ]),
])
