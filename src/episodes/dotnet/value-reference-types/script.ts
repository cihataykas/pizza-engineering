import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `var small = new Size { Slices = 4 };
var other = small;      // a copy
other.Slices = 8;       // small.Slices is still 4

var mine = new Recipe();
var yours = mine;       // the same recipe, a second reference
yours.Sauce = "chili";  // mine.Sauce is "chili" now

struct Size { public int Slices; }
class Recipe { public string Sauce = "tomato"; }`

export const script = buildScript([
  chapter('Who put chili in it?', 'Buna kim acı koydu?', [
    cue('open', 6.5,
      'Cook 1 keeps a recipe on shelf 7, and tells cook 2: you can find it there.',
      'Aşçı 1’in tarifi 7 numaralı rafta. Aşçı 2’ye söylüyor: tarif orada.'),
    cue('chili', 6,
      'Cook 2 likes it hot, goes to shelf 7 and writes “chili” on the recipe.',
      'Aşçı 2 acı seviyor. 7 numaralı rafa gidip tarife “acı biber” yazıyor.'),
    cue('hot', 7,
      'Cook 1 makes the same pizza as always. It is far too hot! Both were using one sheet.',
      'Aşçı 1 her zamanki pizzayı yapıyor. Çok acı! Meğer ikisi de aynı kâğıdı kullanıyormuş.'),
  ]),
  chapter('A copy or the address?', 'Kopya mı, adres mi?', [
    cue('copy', 7,
      'This time cook 2 gets a copy. Chili on the copy does not change the first recipe.',
      'Bu kez aşçı 2’ye bir kopya veriyoruz. Kopyaya yazılan acı, ilk tarifi değiştirmiyor.'),
    cue('both', 6.5,
      'So there are two ways to pass something on: give a copy, or give the address.',
      'Demek ki bir şeyi vermenin iki yolu var: kopyasını vermek ya da adresini vermek.'),
    cue('size', 6,
      'A small note is quick to copy. For a thick book, the address is better.',
      'Küçük bir not çabuk kopyalanır. Kalın bir kitap içinse adres daha iyi.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('struct', 6.5,
      'In C#, a struct is a value type. Whoever gets it has a copy of their own.',
      'C#’ta struct bir value type’tır. Onu alan, kendi kopyasını alır.'),
    cue('class', 7.5,
      'A class is a reference type. You pass on the reference: the address of one shared object.',
      'Class ise reference type’tır. Verdiğin şey reference’tır, yani ortak bir nesnenin adresi.'),
    cue('usual', 7.5,
      'Numbers and dates are structs. Bigger things, like a guest or an order, are usually classes.',
      'Sayılar ve tarihler struct’tır. Müşteri ya da sipariş gibi büyük şeyler çoğunlukla class olur.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('look', 7.5,
      'In the shop you see what you hold. In code both look the same, so you must know the type.',
      'Dükkânda elinde ne olduğunu görürsün. Kodda ikisi aynı görünür, türünü bilmen gerekir.'),
    cue('recap', 6.5,
      'Value and reference types in one line: a struct is copied, a class is shared.',
      'Tek cümleyle value ve reference type: struct kopyalanır, class paylaşılır.'),
  ]),
])
