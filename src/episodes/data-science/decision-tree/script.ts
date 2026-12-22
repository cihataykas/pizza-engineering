import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `from sklearn.tree import DecisionTreeClassifier, export_text

# Old orders: eats meat, likes it hot, wears a hat (1 = yes)
X = [[0, 0, 1], [1, 1, 0], [0, 1, 0], [1, 0, 1], [1, 1, 1], [0, 0, 0]]
y = ["Margherita", "Diavola", "Margherita", "Prosciutto", "Diavola", "Margherita"]

tree = DecisionTreeClassifier(max_depth=2).fit(X, y)
print(export_text(tree, feature_names=["meat", "hot", "hat"]))
tree.predict([[1, 1, 0]])  # ["Diavola"]`

export const script = buildScript([
  chapter('Which pizza?', 'Hangi pizza?', [
    cue('open', 7,
      'A new guest cannot decide. Which pizza should the waiter suggest?',
      'Yeni bir müşteri karar veremiyor. Garson ona hangi pizzayı önersin?'),
    cue('meat', 7,
      'The waiter asks one question: do you eat meat? If not, a Margherita fits.',
      'Garson bir soru soruyor: Et yer misin? Yemiyorsan Margherita sana uyar.'),
    cue('hot', 7.5,
      'This guest says yes. So one more question: do you like it hot? Yes! Then take a Diavola.',
      'Bu müşteri evet diyor. O zaman bir soru daha: Acı sever misin? Evet! Öyleyse Diavola.'),
  ]),
  chapter('Which question is best?', 'En iyi soru hangisi?', [
    cue('past', 7,
      'But who picks the questions? We look at 12 old orders and simply count.',
      'Peki soruları kim seçiyor? 12 eski siparişe bakıp sayıyoruz.'),
    cue('compare', 9,
      'Give all of them a Margherita, and 6 are wrong. Ask about hats: still 6. Ask about meat: only 3.',
      'Herkese Margherita versek 6 kişi yanlış pizza alır. Şapkayı sorsak yine 6. Eti sorsak yalnızca 3.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 8,
      'This is called a decision tree. All guests start at the top, and each answer is a branch.',
      'Bunun adı decision tree. Herkes en üstten başlar, her cevap bir daldır.'),
    cue('machine', 8.5,
      'A computer tries every question and keeps the best one. Then it does the same in each group.',
      'Bilgisayar bütün soruları dener, en iyisini seçer. Sonra her grupta aynısını yapar.'),
    cue('explain', 7.5,
      'And you can read why it decided: eats meat, likes it hot, so it is a Diavola.',
      'Neden öyle karar verdiğini de okuyabilirsin: et yiyor, acı seviyor, demek ki Diavola.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('deep', 9,
      'But a tree with too many questions only memorizes: a hat, blue shoes, a Tuesday. That is overfitting.',
      'Ama çok fazla soru soran ağaç ezberler: şapkalı, mavi ayakkabılı, günlerden salı. Buna overfitting denir.'),
    cue('forest', 8,
      'So people often grow many different trees and let them vote. That is a random forest.',
      'Bu yüzden çoğu zaman birbirinden farklı birçok ağaç oy verir. Bunun adı random forest.'),
    cue('recap', 7,
      'Decision tree in one line: ask the best question first, then ask again.',
      'Tek cümleyle decision tree: önce en iyi soruyu sor, sonra bir daha sor.'),
  ]),
])
