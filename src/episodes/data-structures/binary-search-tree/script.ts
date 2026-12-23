import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `function insert(slip, number) {
  if (slip === null) return { number, left: null, right: null }
  if (number < slip.number) slip.left = insert(slip.left, number)
  if (number > slip.number) slip.right = insert(slip.right, number)
  return slip
}

function find(slip, number) {
  while (slip !== null && slip.number !== number) {
    slip = number < slip.number ? slip.left : slip.right
  }
  return slip // null when it is not there
}`

export const script = buildScript([
  chapter('Where is order 60?', '60 numara nerede?', [
    cue('open', 5,
      'Seven order slips hang on the wall, in no order at all.',
      'Duvarda yedi sipariş fişi asılı. Hiçbir sırası yok.'),
    cue('ask', 6,
      'A guest comes for order 60. The waiter reads one slip after the other.',
      'Bir müşteri 60 numara için geliyor. Garson fişleri tek tek okuyor.'),
    cue('slow', 5,
      'It is the last one. Seven slips, seven looks.',
      'En sonuncusu çıkıyor. Yedi fiş, yedi bakış.'),
  ]),
  chapter('Smaller left, larger right', 'Küçük sola, büyük sağa', [
    cue('rule', 7,
      'A new rule. Every slip starts at the top. Smaller goes left, larger goes right.',
      'Yeni bir kural: Her fiş en üstten başlar. Küçükse sola, büyükse sağa gider.'),
    cue('build', 7,
      'Slip 40 is smaller than 50: left. It is larger than 30: right. That is its place.',
      '40, 50’den küçük: sola. 30’dan büyük: sağa. Yeri işte orası.'),
    cue('find', 7,
      'Now we look for 60. Larger than 50, smaller than 70, and there it is. Three looks.',
      'Şimdi 60’ı arıyoruz. 50’den büyük, 70’ten küçük, işte burada. Üç bakış.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7.5,
      'This is a binary search tree. Binary means: at most two ways lead down from each slip.',
      'Bunun adı binary search tree. Binary, her fişten aşağıya en fazla iki yol iner demek.'),
    cue('levels', 7.5,
      'We take one look per level. When all levels are full, 20 of them hold a million slips.',
      'Her seviyede bir kez bakarız. Hepsi doluysa 20 seviyeye bir milyon fiş sığar.'),
    cue('sorted', 7,
      'And there is a present: read it from left to right, and all the slips are sorted.',
      'Bir de hediyesi var: soldan sağa okursan bütün fişler sıralıdır.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('chain', 8,
      'But if slips arrive in order, each one goes right. The tree becomes a chain: seven looks again.',
      'Ama fişler sırayla gelirse hepsi sağa gider. Tree bir zincire döner: yine yedi bakış.'),
    cue('recap', 7,
      'Binary search tree in one line: at every slip, go left or right, and skip the rest.',
      'Tek cümleyle binary search tree: her fişte ya sola ya sağa git, gerisini atla.'),
  ]),
])
