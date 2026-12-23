import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `function findWay(place, goal, neighbors, marked = new Set()) {
  if (place === goal) return [place]
  marked.add(place)

  for (const next of neighbors(place)) {
    if (marked.has(next)) continue
    const way = findWay(next, goal, neighbors, marked)
    if (way) return [place, ...way]
  }
  return null // dead end: go back
}`

export const script = buildScript([
  chapter('Lost in the cellar', 'Mahzende kaybolmak', [
    cue('open', 7.5,
      'The old copper pan is somewhere in the cellar. It is dark, and there are many corridors.',
      'Eski bakır tava mahzende bir yerde. Aşağısı karanlık ve koridorlarla dolu.'),
    cue('light', 5.5,
      'There is no map, and the lamp shows only the next crossing.',
      'Harita yok. Lamba da yalnızca bir sonraki köşeyi gösteriyor.'),
    cue('loop', 6,
      'The waiter walks around without a plan and ends up at crossing 1 again.',
      'Garson plansız dolaşıyor ve kendini yine 1 numaralı köşede buluyor.'),
  ]),
  chapter('A thread and some chalk', 'İp ve tebeşir', [
    cue('thread', 7,
      'Now with a plan: tie a thread to the door, and follow one way as far as it goes.',
      'Şimdi bir planla: ipi kapıya bağla ve tek bir yolu gidebildiğin yere kadar izle.'),
    cue('back', 7,
      'A dead end! We follow the thread back to the last crossing and try the next corridor.',
      'Çıkmaz! İpi izleyip son köşeye dönüyoruz ve oradaki sıradaki koridoru deniyoruz.'),
    cue('found', 7,
      'Chalk marks tell us where we have been. One more dead end, and there is the pan!',
      'Nereye uğradığımızı tebeşir işaretleri söylüyor. Bir çıkmaz daha ve işte tava!'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      'This is DFS, depth-first search: first deep, then back. The thread is called a stack.',
      'Bunun adı DFS, depth-first search: önce derine, sonra geri. İpin adı ise stack.'),
    cue('call', 7,
      'A stack gives back the last place first. A function that calls itself does the same.',
      'Stack son girileni ilk geri verir. Kendini çağıran bir fonksiyon da aynı işi görür.'),
    cue('real', 7.5,
      'Programs use it to go through folders, or to find out if two things wait for each other.',
      'Programlar bununla klasörleri gezer ya da birbirini bekleyen iki iş var mı diye bakar.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('longer', 7.5,
      'It finds a way, but not always the shortest. Our thread is 6 corridors long. 4 would do.',
      'Bir yol bulur, ama hep en kısasını değil. İpimiz 6 koridor uzunluğunda. 4 yeterdi.'),
    cue('recap', 6,
      'DFS in one line: go as deep as you can, then back to the last crossing.',
      'Tek cümleyle DFS: gidebildiğin kadar derine git, sonra son köşeye dön.'),
  ]),
])
