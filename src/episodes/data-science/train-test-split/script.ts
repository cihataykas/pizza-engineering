import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier

# Mixes the photos first, then puts 20 of 100 aside
X_train, X_test, y_train, y_test = train_test_split(
    photos, answers, test_size=0.2, random_state=7)

model = DecisionTreeClassifier(max_depth=3)
model.fit(X_train, y_train)   # practise with 80
model.score(X_test, y_test)   # open the box: 20 new ones`

export const script = buildScript([
  chapter('10 out of 10!', '10’da 10!', [
    cue('open', 8.5,
      'The trainee practises with 10 pizzas: ready or not ready? We test with the same 10. All correct!',
      'Çırak 10 pizzayla çalışıyor: pişmiş mi, pişmemiş mi? Aynı 10 pizzayla sınav yapıyoruz. Hepsi doğru!'),
    cue('new', 6.5,
      'Now we bring 10 new pizzas. This time, only 6 answers are right.',
      'Şimdi 10 yeni pizza getiriyoruz. Bu kez yalnızca 6 cevap doğru.'),
    cue('why', 6.5,
      'The first test was too easy. The trainee just remembered the answers.',
      'İlk sınav fazla kolaydı. Çırak cevapları ezberlemişti.'),
  ]),
  chapter('A closed box', 'Kapalı bir kutu', [
    cue('box', 7,
      'So before we start, we mix 100 photos and lock 20 of them in a box.',
      'Bu yüzden baştan 100 fotoğrafı karıştırıp 20 tanesini bir kutuya kilitliyoruz.'),
    cue('practice', 6,
      'The trainee practises with the other 80. The box stays closed.',
      'Çırak kalan 80 fotoğrafla çalışıyor. Kutu kapalı kalıyor.'),
    cue('exam', 7,
      'Only at the end do we open it. 17 of 20 are right. We can trust that number.',
      'Kutuyu ancak en sonda açıyoruz. 20’de 17 doğru. Bu sayıya güvenebiliriz.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 8,
      'This is a train and test split. The 80 are the training set, the 20 are the test set.',
      'Bunun adı train test split. 80 fotoğraf training set, 20 fotoğraf ise test set.'),
    cue('computer', 8,
      'A computer can remember millions of examples. Only new ones show what it has really learned.',
      'Bilgisayar milyonlarca örneği ezberleyebilir. Ne öğrendiğini ancak yeni örnekler gösterir.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('mix', 8,
      'Do not forget to mix. Without it, the box may hold only one kind of pizza.',
      'Karıştırmayı unutma. Yoksa kutuya yalnızca tek çeşit pizza düşebilir.'),
    cue('peek', 9.5,
      'And do not peek again and again, or the test is no longer honest. For trying things out, keep a third part.',
      'Kutuya ikide bir bakma, yoksa sınav dürüst olmaktan çıkar. Denemeler için üçüncü bir parça ayır.'),
    cue('time', 8,
      'Do things change with time, like the weather? Then practise on old days and test on later ones.',
      'Hava durumu gibi zamanla değişen bir şey mi? O zaman eski günlerle çalış, sonrakilerle sına.'),
    cue('recap', 6.5,
      'Train and test split in one line: never test with what you practised.',
      'Tek cümleyle train test split: çalıştığın sorularla sınav yapma.'),
  ]),
])
