import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `// The right child goes up. The old top goes down to its left.
function rotateLeft(top) {
  const middle = top.right
  top.right = middle.left
  middle.left = top
  return middle // the new top
}

const three = { number: 3, left: null, right: null }
const two = { number: 2, left: null, right: three }
const one = { number: 1, left: null, right: two }

rotateLeft(one).number // 2, with 1 on its left and 3 on its right`

export const script = buildScript([
  chapter('A long chain', 'Uzun bir zincir', [
    cue('open', 7.5,
      'Every table has a lantern with its number. Smaller hangs on the left, larger on the right.',
      'Her masanın numaralı bir feneri var. Küçük olan sola, büyük olan sağa asılıyor.'),
    cue('chain', 8,
      'Tables open in order, from 1 to 7. Each lantern is larger, so it hangs lower and to the right.',
      'Masalar 1’den 7’ye sırayla açılıyor. Her fener daha büyük, o yüzden hep sağa ve aşağıya asılıyor.'),
    cue('slow', 6,
      'Now the way to lantern 7 goes past all the others. That is seven looks.',
      'Artık 7 numaralı fenere giden yol hepsinden geçiyor. Tam yedi bakış.'),
  ]),
  chapter('A small turn', 'Küçük bir dönüş', [
    cue('turn', 7.5,
      'We start again. At three lanterns, number 2 goes up, and number 1 comes down on its left.',
      'Baştan alalım. Üç fener olunca 2 yukarı çıkıyor, 1 de onun soluna iniyor.'),
    cue('rule', 7,
      'The rule still holds: 1 is left of 2, and 3 is right of it. But the way is shorter.',
      'Kural bozulmadı: 1, 2’nin solunda, 3 sağında. Ama yol kısaldı.'),
    cue('more', 7,
      'We do this each time one side gets too long. Seven lanterns, but only three levels.',
      'Bir taraf fazla uzadıkça bunu yapıyoruz. Yedi fener var ama yalnızca üç seviye.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 6.5,
      'This is called a balanced tree. The turn is a rotation. It keeps the tree low.',
      'Bunun adı balanced tree. Bu dönüşe rotation denir. Ağacı alçak tutar.'),
    cue('tall', 7.5,
      'A chain of a million numbers has a million levels. Repaired our way, it has fewer than 30.',
      'Bir milyon sayılık zincirin bir milyon seviyesi olur. Bizim gibi düzeltirsen 30’dan az.'),
    cue('wide', 8,
      'For an index, many databases use a wide kind: the B-tree. Many numbers in one box, few levels.',
      'Birçok database, index için geniş bir türünü kullanır: B-tree. Bir kutuda çok sayı, az seviye.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('links', 8,
      'In a computer nothing swings. A few links change. Still, every change costs a little extra work.',
      'Bilgisayarda hiçbir şey sallanmaz, yalnızca birkaç bağlantı değişir. Yine de her değişiklik biraz ek iştir.'),
    cue('recap', 7.5,
      'Balanced tree in one line: a search tree that turns a little so that it never gets too tall.',
      'Tek cümleyle balanced tree: boyu fazla uzamasın diye biraz dönen bir arama ağacı.'),
  ]),
])
