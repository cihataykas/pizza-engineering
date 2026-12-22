import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `@Composable
fun Table() {
    var pizza by remember { mutableStateOf("Napoli") }

    Column {
        Plate(name = pizza)
        Plate(name = "Funghi") // Skipped: nothing changed.
        Button(onClick = { pizza = "Verdura" }) {
            Text("Change my order")
        }
    }
}`

export const script = buildScript([
  chapter('And the bill?', 'Ya hesap?', [
    cue('open', 6,
      'Four guests, four plates, and one bill in the middle of the table.',
      'Dört müşteri, dört tabak ve masanın ortasında tek bir hesap.'),
    cue('hand', 7,
      'Guest 2 wants another pizza. The waiter changes the plate, but forgets the bill.',
      '2 numaralı müşteri başka pizza istiyor. Garson tabağı değiştiriyor ama hesabı unutuyor.'),
    cue('all', 7,
      'To be safe, the waiter lays the whole table again. Five jobs for one small change.',
      'Garson işi sağlama alıp bütün masayı yeniden kuruyor. Küçücük bir değişikliğe beş iş.'),
  ]),
  chapter('A card for every part', 'Her parçaya bir kart', [
    cue('cards', 7,
      'Now every part has a card. It says how the part looks, and which orders it reads.',
      'Artık her parçanın bir kartı var. Nasıl göründüğü ve hangi siparişleri okuduğu yazıyor.'),
    cue('change', 6.5,
      'Guest 2 changes the order again. Who reads order 2? Only plate 2 and the bill.',
      '2 numara siparişini yine değiştiriyor. 2. siparişi kim okuyor? Yalnızca 2. tabak ve hesap.'),
    cue('two', 6,
      'So only these two are made again. The other three stay as they are.',
      'Öyleyse yalnızca bu ikisi yenileniyor. Öbür üçü olduğu gibi kalıyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7.5,
      'On Android this is Jetpack Compose. You describe every part of the screen with a function.',
      'Android’de bunun adı Jetpack Compose. Ekranın her parçasını bir fonksiyonla anlatırsın.'),
    cue('state', 6.5,
      'What can change is called state. Compose remembers which function has read it.',
      'Değişebilen bilgiye state denir. Compose onu hangi fonksiyonun okuduğunu aklında tutar.'),
    cue('again', 8,
      'The state changes, and only those functions run again: recomposition. The others are skipped.',
      'State değişince yalnızca o fonksiyonlar yeniden çalışır: recomposition. Öbürleri atlanır.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('often', 7.5,
      'A plate changes once in a while. A function can run many times a second, so keep it light.',
      'Tabak arada bir değişir. Fonksiyon ise saniyede defalarca çalışabilir, bu yüzden hafif olmalı.'),
    cue('recap', 7,
      'Jetpack Compose in one line: describe the table, and only what changed is laid again.',
      'Tek cümleyle Jetpack Compose: masayı anlat, yalnızca değişen yer yeniden kurulsun.'),
  ]),
])
