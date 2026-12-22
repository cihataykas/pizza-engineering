import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `struct PaperMenu { var pizzas = ["Napoli", "Oliva"] }
final class WallMenu { var pizzas = ["Napoli", "Oliva"] }

let mine = PaperMenu()
var yours = mine
yours.pizzas.removeLast()
print(mine.pizzas.count)  // 2: only your copy changed

let wall = WallMenu()
let sameWall = wall
sameWall.pizzas.removeLast()
print(wall.pizzas.count)  // 1: there is only one menu`

export const script = buildScript([
  chapter('One menu on the wall', 'Duvarda tek menü', [
    cue('open', 7,
      'This shop has one menu, and it hangs on the wall. All the guests read the same one.',
      'Bu dükkânda tek bir menü var, o da duvarda. Bütün müşteriler aynı menüyü okuyor.'),
    cue('change', 6,
      'One guest does not like olives, and crosses out the olive pizza.',
      'Bir müşteri zeytin sevmiyor ve zeytinli pizzanın üstünü çiziyor.'),
    cue('gone', 5.5,
      'Now it is gone for everyone. The others never asked for that.',
      'Artık o pizza herkes için silindi. Oysa diğerleri bunu hiç istememişti.'),
  ]),
  chapter('A menu for each guest', 'Herkese ayrı menü', [
    cue('copies', 5,
      'So let us give every guest a paper menu of their own.',
      'O zaman her müşteriye kâğıttan kendi menüsünü verelim.'),
    cue('own', 5.5,
      'Cross out whatever you like. The other menus stay as they were.',
      'İstediğini çiz. Diğer menüler olduğu gibi kalır.'),
    cue('again', 7.5,
      'A friend wants the same list as you? We copy yours. After that, each goes its own way.',
      'Arkadaşın seninkiyle aynı listeyi mi istiyor? Seninkini kopyalarız. Sonra ikisi kendi yoluna gider.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 8,
      'In Swift, a struct is copied, like the paper menu. A class is shared, like the one on the wall.',
      'Swift’te struct, kâğıt menü gibi kopyalanır. Class ise duvardaki menü gibi paylaşılır.'),
    cue('prefer', 6,
      'Swift likes structs best. Nobody can change your copy behind your back.',
      'Swift’te önce struct düşünülür. Senin kopyanı kimse haberin olmadan değiştiremez.'),
    cue('shared', 6.5,
      'Take a class when everyone must see the same thing, like the sign on the door.',
      'Herkes aynı şeyi görmeliyse class kullan. Kapıdaki tabela gibi.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('cow', 7.5,
      'Paper is copied right away. A big Swift array is really copied only when someone changes it.',
      'Kâğıt hemen kopyalanır. Swift’te büyük bir array ise ancak biri onu değiştirince gerçekten kopyalanır.'),
    cue('recap', 6,
      'Struct vs class in one line: a copy for each, or one thing for all.',
      'Tek cümleyle struct ve class: herkese bir kopya ya da herkes için tek bir şey.'),
  ]),
])
