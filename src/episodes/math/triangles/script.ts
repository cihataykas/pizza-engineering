import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `// The corners of the terrace, in meters, in order
const corners = [[1, 0], [6, 1], [9, 0], [10, 4], [5, 5], [0, 4]]

const half = ([ax, ay], [bx, by], [cx, cy]) =>
  ((bx - ax) * (cy - ay) - (cx - ax) * (by - ay)) / 2

// One triangle for every side, all from the first corner.
// Parts outside the shape count as minus and cancel out.
let area = 0
for (let i = 1; i < corners.length - 1; i++) {
  area += half(corners[0], corners[i], corners[i + 1])
}
Math.abs(area) // 37 square meters`

export const script = buildScript([
  chapter('A crooked terrace', 'Yamuk teras', [
    cue('open', 6,
      'We want new tiles for our terrace. How many square meters must we buy?',
      'Terasımıza yeni karo döşeyeceğiz. Kaç metrekare almalıyız?'),
    cue('odd', 7.5,
      'For a rectangle it is easy: length times width. But this shape has six crooked corners.',
      'Dikdörtgende kolay: en çarpı boy. Ama bu şeklin altı yamuk köşesi var.'),
  ]),
  chapter('Cut it into triangles', 'Üçgenlere böl', [
    cue('cut', 7,
      'So we stretch strings from corner to corner. Now the terrace is four triangles.',
      'O zaman köşeden köşeye ipler gerelim. Teras artık dört üçgen.'),
    cue('half', 6,
      'A triangle is easy: its area is always half of base times height.',
      'Üçgen kolaydır: alanı hep taban çarpı yüksekliğin yarısıdır.'),
    cue('sum', 5,
      'We add the four of them, and know it: 37 square meters.',
      'Dördünü toplayınca sonucu biliyoruz: 37 metrekare.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      'This is called triangulation. A shape with n corners gives n minus 2 triangles.',
      'Buna triangulation, yani üçgenlere bölme denir. n köşeli bir şekilden n eksi 2 üçgen çıkar.'),
    cue('legs', 8,
      'Triangles are special: three points are always flat. So a table with three legs never wobbles.',
      'Üçgenin bir özelliği var: üç nokta hep düz durur. Bu yüzden üç ayaklı masa hiç sallanmaz.'),
  ]),
  chapter('Where engineers use it', 'Mühendis bunu nerede kullanır?', [
    cue('use1', 7,
      'In games and films, 3D things are nets of triangles. This pepper has 128 of them.',
      'Oyunlarda ve filmlerde 3D şeyler üçgenlerden bir ağdır. Bu biberde 128 tane var.'),
    cue('use2', 7,
      'A graphics card asks for each pixel: is it inside the triangle? Then it colors it.',
      'Ekran kartı her piksele sorar: üçgenin içinde misin? İçindeyse onu boyar.'),
    cue('use3', 7,
      'A map app lays triangles over hills, so that you see how steep the way is.',
      'Harita uygulaması tepelerin üstüne üçgenler serer. Böylece yolun ne kadar dik olduğunu görürsün.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('round', 7,
      'Something round never fits exactly. More corners come closer, but they are more work.',
      'Yuvarlak bir şey tam uymaz. Köşe arttıkça yaklaşır, ama iş de artar.'),
    cue('recap', 7,
      'Triangles in one line: cut a hard shape into simple pieces that are always flat.',
      'Tek cümleyle triangles: zor bir şekli hep düz duran basit parçalara böl.'),
  ]),
])
