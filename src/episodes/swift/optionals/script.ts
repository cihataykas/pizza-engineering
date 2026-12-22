import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `struct Order {
  var pizza: String?
}

let order = Order(pizza: nil)

if let pizza = order.pizza {
  print("Serve the \\(pizza)")
} else {
  print("Bring some bread")
}

let dinner = order.pizza ?? "bread"`

export const script = buildScript([
  chapter('Full or empty?', 'Dolu mu, boş mu?', [
    cue('open', 7,
      'Every order goes out in a closed box. From the outside, they all look the same.',
      'Her sipariş kapalı bir kutuda gidiyor. Dışarıdan hepsi birbirinin aynısı.'),
    cue('carry', 6.5,
      'Today one box was never filled. The waiter does not know, and carries it out.',
      'Bugün bir kutu boş kalmış. Garson bunu bilmiyor ve kutuyu masaya götürüyor.'),
    cue('trouble', 6,
      'The guest opens it and reaches for a slice. There is nothing in it.',
      'Müşteri kutuyu açıp bir dilime uzanıyor. İçinde hiçbir şey yok.'),
  ]),
  chapter('A mark on the lid', 'Kapakta bir işaret', [
    cue('mark', 6.5,
      'So we make a rule. A box that may be empty gets a question mark on its lid.',
      'O zaman bir kural koyalım. Boş olabilecek kutunun kapağına soru işareti konur.'),
    cue('look', 6.5,
      'If you see the mark, look inside first. Is there a pizza? Then serve it.',
      'İşareti görünce önce içine bak. Pizza var mı? O zaman servis et.'),
    cue('plan', 6,
      'Is it empty? Then you have a plan for that too: bring some bread.',
      'Boş mu? Onun için de bir planın var: ekmek getir.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 8,
      'In Swift this box is called an optional. It holds a value, or nil, which means nothing at all.',
      'Swift’te bu kutunun adı optional. İçinde ya bir değer vardır ya da nil, yani hiçbir şey.'),
    cue('type', 6.5,
      'The question mark is part of the type. Without it, the box can never be empty.',
      'Soru işareti tipin bir parçasıdır. İşaret yoksa kutu hiçbir zaman boş olamaz.'),
    cue('safe', 7.5,
      'With it, you must open the box safely: look with “if let”, or have a spare value ready.',
      'İşaret varsa kutuyu güvenle açman gerekir: if let ile bak ya da yedek bir değer hazırla.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('force', 8,
      'Our guest only stays hungry. If you force a nil open with an exclamation mark, the app crashes.',
      'Bizim müşteri yalnızca aç kalır. Nil’i ünlem işaretiyle zorla açarsan uygulama çöker.'),
    cue('recap', 7,
      'Optionals in one line: maybe a value, maybe nothing, so look before you use it.',
      'Tek cümleyle optional: değer olabilir de olmayabilir de, kullanmadan önce bak.'),
  ]),
])
