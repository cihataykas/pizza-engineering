import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `struct Box<Item> {
  var items: [Item] = []
  mutating func put(_ item: Item) { items.append(item) }
}

extension Box where Item: Comparable {
  func sorted() -> [Item] { items.sorted() }
}

var names = Box<String>()
names.put("Napoli")
names.put("Funghi")
print(names.sorted())
// names.put(42) does not compile`

export const script = buildScript([
  chapter('Three boxes, one job', 'Üç kutu, tek iş', [
    cue('open', 7.5,
      'We make a box for pizza, a box for bread and a box for cake. All three work the same way.',
      'Pizzaya bir kutu, ekmeğe bir kutu, pastaya bir kutu yapıyoruz. Üçü de aynı şekilde çalışıyor.'),
    cue('again', 6,
      'If we want a better lid, we have to do the same work three times.',
      'Kapağı iyileştirmek istesek aynı işi üç kez yapmamız gerekiyor.'),
    cue('any', 7.5,
      'What about one box for anything? Then nobody knows what is in it, and the guest gets soap.',
      'Peki her şeye tek kutu? O zaman içinde ne olduğunu kimse bilmez ve müşteriye sabun gider.'),
  ]),
  chapter('One drawing, an empty label', 'Tek çizim, boş etiket', [
    cue('plan', 5.5,
      'So we draw the box only once, and leave its label empty.',
      'Biz de kutuyu yalnızca bir kez çiziyoruz ve etiketini boş bırakıyoruz.'),
    cue('fill', 7,
      'Write “pizza” on the label, and it is a pizza box. From now on, soap cannot go in.',
      'Etikete “pizza” yazınca pizza kutusu olur. Artık içine sabun giremez.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7.5,
      'In Swift this is called generics. You write the code once, with an open place for the type.',
      'Swift’te bunun adı generics. Kodu bir kez yazar, tipin yerini açık bırakırsın.'),
    cue('array', 7.5,
      'An array works like this. An array of pizzas takes only pizzas, and gives back only pizzas.',
      'Array de böyle çalışır. Pizza array’ine yalnızca pizza girer, içinden yalnızca pizza çıkar.'),
    cue('limit', 8,
      'You can also set a limit. A box that sorts needs things that can be compared. This is a constraint.',
      'Sınır da koyabilirsin. Sıralama yapan kutuya karşılaştırılabilen şeyler gerekir. Buna constraint denir.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('size', 7,
      'A cardboard box has one size. Swift makes the right amount of room for each type.',
      'Karton kutunun tek bir boyu vardır. Swift ise her tip için gereken yeri ayırır.'),
    cue('recap', 6.5,
      'Generics in one line: write it once for every type, and never lose the label.',
      'Tek cümleyle generics: her tip için bir kez yaz, etiketi hiç kaybetme.'),
  ]),
])
