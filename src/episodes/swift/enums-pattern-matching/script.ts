import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `enum OrderState {
  case new, delivered
  case inOven(minutes: Int)
  case onTheWay(with: String)
}

func plan(for state: OrderState) -> String {
  switch state {
  case .new: "Make the pizza"
  case .inOven(let minutes): "Wait \\(minutes) minutes"
  case .onTheWay(let name): "Ask \\(name)"
  case .delivered: "Say thank you"
  }
}`

export const script = buildScript([
  chapter('Two signs, one pizza', 'Tek pizzada iki işaret', [
    cue('open', 6,
      'We stick signs on every order: in the oven, on the way, delivered.',
      'Her siparişe işaret yapıştırıyoruz: fırında, yolda, teslim edildi.'),
    cue('both', 7,
      'But somebody forgets to take one off. Now this order is in the oven, and delivered.',
      'Ama biri eski işareti çıkarmayı unutuyor. Bu sipariş hem fırında hem de teslim edilmiş.'),
    cue('what', 5,
      'That cannot be true. And nobody knows what to do next.',
      'Bu doğru olamaz. Şimdi ne yapılacağını da kimse bilmiyor.'),
  ]),
  chapter('One hook at a time', 'Her fiş tek askıda', [
    cue('one', 6.5,
      'So we put four hooks on the wall. A ticket can hang on only one of them.',
      'Duvara dört askı koyuyoruz. Bir fiş bunlardan yalnızca birinde asılı durabilir.'),
    cue('data', 7,
      'Some hooks need a little more. In the oven: how many minutes? On the way: with whom?',
      'Bazı askılarda biraz daha bilgi gerekir. Fırında: kaç dakika? Yolda: kiminle?'),
    cue('rule', 6,
      'And for every hook we write down what to do. We may not skip one.',
      'Her askı için ne yapılacağını da yazıyoruz. Hiçbirini atlamak yok.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7.5,
      'In Swift this is an enum: a fixed list of cases. A value is always exactly one of them.',
      'Swift’te bunun adı enum: sabit bir case listesi. Bir değer her zaman bunlardan tam olarak biridir.'),
    cue('assoc', 7.5,
      'A case can carry its own data. In the oven carries minutes. On the way carries a name.',
      'Bir case kendi verisini taşıyabilir. Fırında olan dakikayı, yolda olan bir adı taşır.'),
    cue('switch', 7.5,
      'A switch looks at the case and picks the plan. Forget a case, and the app does not build.',
      'Switch, case’e bakıp planı seçer. Bir case’i unutursan uygulama derlenmez.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('new', 7.5,
      'A fifth hook is quick to hang. In code, every switch that lists the cases must learn it too.',
      'Beşinci askıyı takmak kolay. Kodda ise case’leri tek tek sayan her switch onu da öğrenmelidir.'),
    cue('recap', 6,
      'Enums in one line: exactly one from a fixed list, and a plan for each.',
      'Tek cümleyle enum: sabit bir listeden tam biri ve her biri için bir plan.'),
  ]),
])
