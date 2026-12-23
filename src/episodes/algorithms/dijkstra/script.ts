import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `function dijkstra(streets, start) {
  const minutes = { [start]: 0 }
  const certain = new Set()

  while (true) {
    const open = Object.keys(minutes).filter((house) => !certain.has(house))
    if (open.length === 0) return minutes
    const closest = open.reduce((a, b) => (minutes[a] <= minutes[b] ? a : b))
    certain.add(closest)
    for (const [next, length] of Object.entries(streets[closest])) {
      minutes[next] = Math.min(minutes[next] ?? Infinity, minutes[closest] + length)
    }
  }
}`

export const script = buildScript([
  chapter('The pizza gets cold', 'Pizza soğuyor', [
    cue('open', 7,
      'A pizza has to go to house G. The direct street takes 10 minutes. That is long.',
      'Bir pizza G evine gidecek. Doğrudan giden sokak 10 dakika sürüyor. Bu uzun.'),
    cue('map', 7,
      'There are other streets too. The map shows how many minutes each of them takes.',
      'Başka sokaklar da var. Haritada her birinin kaç dakika sürdüğü yazıyor.'),
    cue('all', 6.5,
      'We could try every way. But in a big city there are far too many of them.',
      'Bütün yolları deneyebiliriz. Ama büyük bir şehirde yollar saymakla bitmez.'),
  ]),
  chapter('The closest one is certain', 'En yakını kesindir', [
    cue('start', 7.5,
      'We write down what we know: B takes 1 minute, A 4, G 10. B is closest, so B is certain.',
      'Bildiklerimizi yazıyoruz: B 1 dakika, A 4, G 10. En yakını B, demek ki B kesin.'),
    cue('better', 6.5,
      'Over B we reach A in 3 minutes, not 4. So we write down the better time.',
      'B üzerinden A’ya 4 değil, 3 dakikada varıyoruz. Daha iyi süreyi yazıyoruz.'),
    cue('go', 7,
      'Again we take the closest: A, then C. Each helps its neighbors. G drops from 10 to 7.',
      'Yine en yakını alıyoruz: önce A, sonra C. Her biri komşusuna yardım ediyor. G, 10’dan 7’ye iniyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      'This is Dijkstra’s algorithm, named after Edsger Dijkstra, who found it in 1956.',
      'Bunun adı Dijkstra’s algorithm. Adını, onu 1956’da bulan Edsger Dijkstra’dan alır.'),
    cue('certain', 6.5,
      'Why was B certain? Every other way starts with a street of 4 minutes or more.',
      'B neden kesindi? Çünkü başka her yol en az 4 dakikalık bir sokakla başlıyor.'),
    cue('streets', 7.5,
      'The quickest way has four streets: 1, 2, 2 and 2 minutes. The direct one is just one street.',
      'En hızlı yol dört sokak: 1, 2, 2 ve 2 dakika. Doğrudan yol ise tek sokak.'),
    cue('maps', 7.5,
      'Map apps build on this idea and add tricks, because a country has millions of crossings.',
      'Harita uygulamaları bu fikri ek numaralarla kullanır, çünkü bir ülkede milyonlarca kavşak vardır.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('minus', 7,
      'No street takes less than zero minutes. With negative numbers, this way can be wrong.',
      'Hiçbir sokak sıfırdan az sürmez. Eksi sayılar olursa bu yol yanlış sonuç verebilir.'),
    cue('recap', 6.5,
      'Dijkstra in one line: the closest one is certain, and it helps its neighbors.',
      'Tek cümleyle Dijkstra: en yakını kesindir ve komşularına yardım eder.'),
  ]),
])
