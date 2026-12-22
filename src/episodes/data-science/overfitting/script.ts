import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `from sklearn.tree import DecisionTreeRegressor

# No limit: it can remember every practice pizza
deep = DecisionTreeRegressor().fit(X_train, y_train)
# Simpler: only a few questions are allowed
small = DecisionTreeRegressor(max_depth=2).fit(X_train, y_train)

for model in (deep, small):
    print(model.score(X_train, y_train),  # practice
          model.score(X_test, y_test))    # new pizzas
# Good in practice but bad in the test? Overfitting.`

export const script = buildScript([
  chapter('Two trainees', 'İki çırak', [
    cue('open', 7.5,
      'Leo and Mia learn how long a pizza must bake. They practise with seven pizzas.',
      'Leo ile Mia bir pizzanın kaç dakika pişeceğini öğreniyor. Yedi pizzayla çalışıyorlar.'),
    cue('leo', 7.5,
      'Leo remembers everything about each pizza, even the scratch on the plate.',
      'Leo her pizzanın her şeyini ezberliyor, tabaktaki çiziği bile.'),
    cue('mia', 6.5,
      'Mia looks for one simple rule: a bigger pizza needs more time.',
      'Mia basit bir kural arıyor: büyük pizza daha uzun pişer.'),
  ]),
  chapter('Then new pizzas come', 'Sonra yeni pizzalar geliyor', [
    cue('practice', 7.5,
      'On the practice pizzas, Leo is perfect. Mia is wrong by about half a minute.',
      'Çalıştıkları pizzalarda Leo kusursuz. Mia ise yaklaşık yarım dakika yanılıyor.'),
    cue('fresh', 8,
      'But on new pizzas, Leo is wrong by almost 2 minutes. Mia is still close: half a minute.',
      'Ama yeni pizzalarda Leo neredeyse 2 dakika yanılıyor. Mia hâlâ yakın: yarım dakika.'),
    cue('curve', 9,
      'Here you see why. Leo’s line bends to touch every dot. The new dots are closer to Mia’s calm line.',
      'Nedeni burada. Leo’nun çizgisi her noktaya değmek için kıvrılıyor. Yeni noktalar Mia’nın sakin çizgisine daha yakın.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      'This is called overfitting: learning the examples too exactly, accidents included.',
      'Bunun adı overfitting: örnekleri, tesadüfleriyle birlikte, fazla ezberlemek.'),
    cue('under', 7.5,
      'The opposite is underfitting: a rule that is too simple. “Every pizza: 7 minutes.”',
      'Tersi underfitting: fazla basit bir kural. “Her pizza 7 dakika.”'),
    cue('notice', 6.5,
      'How do you notice? Overfitting is good in practice and bad in the test.',
      'Nasıl anlarsın? Overfitting olunca çalışırken iyi, sınavda kötüdür.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('fix', 8,
      'What helps? More and different examples, a simpler model, or stopping the training earlier.',
      'Ne işe yarar? Daha çok ve çeşitli örnek, daha basit bir model ya da eğitimi erken bitirmek.'),
    cue('limit', 8,
      'A person gets tired of remembering. A big model does not, so always test it with new examples.',
      'İnsan ezberlemekten yorulur. Büyük bir model yorulmaz. Onu hep yeni örneklerle sına.'),
    cue('recap', 7,
      'Overfitting in one line: perfect with the old examples, lost with new ones.',
      'Tek cümleyle overfitting: eski örneklerde kusursuz, yenilerinde şaşkın.'),
  ]),
])
