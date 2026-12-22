import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `from sklearn.cluster import KMeans

# Each guest: visits in a month, pizzas in one order
guests = [[9, 1], [10, 2], [8, 2], [1, 7], [2, 8], [3, 7],
          [1, 1], [2, 2], [3, 1]]

model = KMeans(n_clusters=3, n_init=10, random_state=7).fit(guests)
model.labels_           # the group of each guest, a number without a name
model.cluster_centers_  # where the three flags stand`

export const script = buildScript([
  chapter('Who comes to the shop?', 'Dükkâna kimler geliyor?', [
    cue('open', 7,
      'Many people come to the shop. The owner wonders: what kinds of guests do we have?',
      'Dükkâna bir sürü insan geliyor. Dükkân sahibi merak ediyor: Kaç çeşit müşterimiz var?'),
    cue('nobody', 6.5,
      'Nobody knows. No guest wears a sign that says “I am this kind.”',
      'Bunu kimse bilmiyor. Hiçbir müşterinin üstünde “ben şu türdenim” yazmıyor.'),
  ]),
  chapter('Three flags', 'Üç bayrak', [
    cue('dots', 7.5,
      'So we put every guest on a map: how often they come, and how many pizzas they take.',
      'Her müşteriyi bir haritaya koyuyoruz: ne sıklıkta geliyor, kaç pizza alıyor?'),
    cue('flags', 7.5,
      'We put down three flags, just anywhere. Every guest goes to the nearest flag.',
      'Rastgele üç bayrak dikiyoruz. Her müşteri kendine en yakın bayrağa gidiyor.'),
    cue('move', 8.5,
      'Then each flag moves to the middle of its group. Now some guests have a nearer flag, so they change.',
      'Sonra her bayrak kendi grubunun ortasına kayıyor. Bazılarına artık başka bayrak daha yakın, onlar grup değiştiriyor.'),
    cue('repeat', 7.5,
      'We do it again and again. In round 4 nobody changes. The groups are ready.',
      'Aynı şeyi tekrarlıyoruz. 4. turda kimse yer değiştirmiyor. Gruplar hazır.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7.5,
      'This is called clustering: finding groups. Our way with the flags is called k-means.',
      'Bunun adı clustering, yani grupları bulmak. Bayraklı yöntemin adı ise k-means.'),
    cue('unsupervised', 7.5,
      'Nobody gave the right answers. Learning without them is unsupervised learning.',
      'Doğru cevapları kimse vermedi. Cevapsız öğrenmeye unsupervised learning denir.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('people', 8,
      'The computer finds groups, but it does not name them. People do, for example “families on Sunday”.',
      'Bilgisayar grupları bulur ama onlara isim vermez. İsmi insanlar koyar, mesela “pazar günü aileler”.'),
    cue('number', 7.5,
      'You also choose how many flags there are. With two flags, you get other groups.',
      'Kaç bayrak olacağını da sen seçersin. İki bayrakla başka gruplar çıkar.'),
    cue('truth', 8,
      'And a group is not the truth about a person. Next month, Ada may land in another one.',
      'Ayrıca grup, bir insan hakkındaki gerçek değildir. Ada gelecek ay başka bir gruba düşebilir.'),
    cue('recap', 7,
      'Clustering in one line: nobody has the answers, so let similar ones come together.',
      'Tek cümleyle clustering: cevap yoksa birbirine benzeyenleri bir araya getir.'),
  ]),
])
