import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `function streetsTo(start, goal, neighbors) {
  const distance = new Map([[start, 0]])
  const line = [start]

  while (line.length > 0) {
    const house = line.shift()
    if (house === goal) return distance.get(house)
    for (const next of neighbors(house)) {
      if (distance.has(next)) continue // already marked
      distance.set(next, distance.get(house) + 1)
      line.push(next)
    }
  }
}`

export const script = buildScript([
  chapter('Leaflets for the town', 'Kasabaya el ilanı', [
    cue('open', 7.5,
      'We have leaflets for the whole town. The houses closest to the shop should get them first.',
      'Bütün kasaba için el ilanımız var. Dükkâna en yakın evler önce alsın istiyoruz.'),
    cue('far', 7.5,
      'If the waiter just keeps walking, a far house gets one while B, right next to us, waits.',
      'Garson hep ileri yürürse uzaktaki ev ilanı alır, yanı başımızdaki B hâlâ bekler.'),
    cue('twice', 5.5,
      'And without a plan, the waiter may ring at the same door twice.',
      'Plan olmazsa garson aynı kapıyı iki kez de çalabilir.'),
  ]),
  chapter('Ring by ring', 'Halka halka', [
    cue('one', 7.5,
      'First come all the houses that are one street away: A and B. Each of them gets a mark.',
      'Önce bir sokak uzaktaki bütün evler: A ve B. Her birine bir işaret koyuyoruz.'),
    cue('two', 7.5,
      'Then all that are two streets away. D is next to A and B, but it gets only one leaflet.',
      'Sonra iki sokak uzaktakiler. D hem A’ya hem B’ye komşu, ama tek ilan alıyor.'),
    cue('line', 7.5,
      'Every new house goes to the end of a line. The front one is next, so near comes before far.',
      'Her yeni ev sıranın sonuna geçer. En öndeki sıradakidir. Böylece yakın, uzaktan önce gelir.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      'This is BFS, breadth-first search: first wide, then far. The line is called a queue.',
      'Bunun adı BFS, breadth-first search: önce genişle, sonra uzaklaş. Sıranın adı ise queue.'),
    cue('path', 7,
      'Because it moves out ring by ring, it also finds a way with the fewest streets.',
      'Halka halka ilerlediği için en az sokaktan geçen yolu da bulur.'),
    cue('real', 6.5,
      'Programs use it to find friends of friends, or the fewest moves in a puzzle.',
      'Programlar bununla arkadaşının arkadaşlarını ya da bir bulmacadaki en az hamleyi bulur.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('jump', 7.5,
      'A waiter would run back and forth. A program just jumps. And it counts streets, not minutes.',
      'Garson bir ileri bir geri koşardı, program ise atlar. Bir de dakikayı değil, sokağı sayar.'),
    cue('recap', 5.5,
      'BFS in one line: first everything near, then one step further.',
      'Tek cümleyle BFS: önce yakındaki her şey, sonra bir adım ötesi.'),
  ]),
])
