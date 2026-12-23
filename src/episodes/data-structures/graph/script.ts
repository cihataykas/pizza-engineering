import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `// For every house: who is next to it, and how many minutes away
const streets = {
  shop: { ada: 3, leo: 4 },
  ada: { shop: 3, leo: 2, mia: 5 }, // ada to leo is one-way
  leo: { shop: 4, can: 3 },
  mia: { ada: 5, zoe: 4 },
  can: { leo: 3, zoe: 6 },
  zoe: { mia: 4, can: 6 },
}

Object.keys(streets.ada) // ['shop', 'leo', 'mia']
'zoe' in streets.leo     // false, no street
streets.can.zoe          // 6 minutes`

export const script = buildScript([
  chapter('Who lives next to whom?', 'Kim kimin yanında?', [
    cue('open', 6,
      'The courier has pizzas for five houses. Here is the list of names.',
      'Kuryenin beş eve götüreceği pizza var. İşte isimlerin listesi.'),
    cue('list', 6,
      'But the list does not say how to get from one house to the next.',
      'Ama liste bir evden ötekine nasıl gidileceğini söylemiyor.'),
    cue('lost', 7,
      'From Leo straight to Zoe? There is no such street. The courier has to turn around.',
      'Leo’dan doğruca Zoe’ye mi? Öyle bir sokak yok. Kurye geri dönmek zorunda.'),
  ]),
  chapter('Circles and lines', 'Yuvarlaklar ve çizgiler', [
    cue('draw', 6,
      'So we draw it: a circle for every place, and a line for every street.',
      'O zaman çizelim: her yer için bir yuvarlak, her sokak için bir çizgi.'),
    cue('ways', 7.5,
      'Now we can see it: four ways lead from the shop to Zoe. You could even ride in circles.',
      'Artık görüyoruz: dükkândan Zoe’ye dört yol var. İstersen daire bile çizersin.'),
    cue('more', 6.5,
      'One street is one-way: it gets an arrow. And every line can carry its minutes.',
      'Bir sokak tek yönlü, ona ok koyuyoruz. Her çizgiye kaç dakika sürdüğünü de yazabiliriz.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 6,
      'This is called a graph. The circles are nodes. The lines are edges.',
      'Bunun adı graph. Yuvarlaklar node, çizgiler edge.'),
    cue('kinds', 7.5,
      'With one-way lines it is a directed graph. With numbers on the lines it is a weighted graph.',
      'Çizgiler tek yönlüyse adı directed graph olur. Çizgilerde sayı varsa weighted graph.'),
    cue('use', 7.5,
      'Friends in an app are a graph. Web pages are one too: each link points to another page.',
      'Bir uygulamadaki arkadaşlar bir graph’tır. Web sayfaları da öyle: her link başka bir sayfayı gösterir.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('place', 8.5,
      'A map knows where a house is. A graph only knows what is connected. Move a circle: same graph.',
      'Harita evin nerede olduğunu bilir. Graph yalnızca neyin neye bağlı olduğunu bilir. Yuvarlağı kaydır, graph aynı kalır.'),
    cue('recap', 5.5,
      'Graph in one line: things, and the lines that connect them.',
      'Tek cümleyle graph: bir şeyler ve onları birbirine bağlayan çizgiler.'),
  ]),
])
