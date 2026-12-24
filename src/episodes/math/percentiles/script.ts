import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `// The "nearest rank" rule: sort, then take one from the list.
function percentile(numbers, p) {
  const sorted = [...numbers].sort((a, b) => a - b)
  const place = Math.ceil((p / 100) * sorted.length)
  return sorted[place - 1]
}

const waits = [5, 3, 40, 6, 2, 7, 4, 5, 10, 3, 6, 30, 4, 8, 2, 5, 7, 3, 6, 4]

percentile(waits, 50) // 5 minutes
percentile(waits, 95) // 30 minutes`

export const script = buildScript([
  chapter('A good average', 'Güzel bir ortalama', [
    cue('open', 7.5,
      'Tonight 20 guests waited for their pizza. On average it took 8 minutes. That sounds good.',
      'Bu akşam 20 müşteri pizza bekledi. Ortalama 8 dakika sürdü. Kulağa iyi geliyor.'),
    cue('angry', 7,
      'But one waited 30 minutes, and one 40. They are angry, and the average hides them.',
      'Ama biri 30, biri 40 dakika bekledi. İkisi de kızgın ve ortalama onları saklıyor.'),
  ]),
  chapter('Put them in order', 'Sıraya dizelim', [
    cue('sort', 6,
      'So let us put them in order, from the shortest wait to the longest.',
      'Müşterileri sıraya dizelim, en az bekleyenden en çok bekleyene.'),
    cue('middle', 6.5,
      'Guest number 10 waited 5 minutes. Half of all guests waited 5 minutes or less.',
      '10. müşteri 5 dakika bekledi. Müşterilerin yarısı 5 dakika ya da daha az bekledi.'),
    cue('late', 7,
      'Guest number 19 waited 30 minutes. 95 out of 100 waited that long or less.',
      '19. müşteri 30 dakika bekledi. 100 kişiden 95’i bu kadar ya da daha az bekledi.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      'These places in the line are called percentiles. The middle is p50, this one is p95.',
      'Sıradaki bu yerlere percentile denir. Ortadaki p50, buradaki p95.'),
    cue('rule', 9.5,
      'To find p95, take 95% of 20 guests. That is 19, so look at number 19. This is one common rule.',
      'p95 için 20 müşterinin %95’ini al. 19 eder, 19. kişiye bak. Yaygın kurallardan biri bu.'),
  ]),
  chapter('Where engineers use it', 'Mühendis bunu nerede kullanır?', [
    cue('use1', 8,
      'Teams watch how long a server takes to answer. The p50 looks calm, the p99 shows the trouble.',
      'Ekipler sunucunun ne kadar sürede cevap verdiğini izler. p50 sakin görünür, sorunu p99 gösterir.'),
    cue('use2', 8,
      'One page asks 20 servers. If each is slow 1 time in 100, about 18 pages in 100 are slow.',
      'Bir sayfa 20 sunucuya sorar. Her biri 100’de 1 yavaşsa 100 sayfanın yaklaşık 18’i yavaş olur.'),
    cue('use3', 7,
      'And it helps to decide: when p95 climbs over the line, one more server is started.',
      'Karar vermeye de yarar: p95 çizgiyi aşınca bir sunucu daha açılır.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('few', 7.5,
      'You cannot take the average of two p95 numbers. Put all guests in one line and look again.',
      'İki p95 sayısının ortalaması alınmaz. Bütün müşterileri tek sıraya diz, yeniden bak.'),
    cue('recap', 7,
      'Percentiles in one line: put them in order, and see how long 95 out of 100 waited.',
      'Tek cümleyle percentile: sıraya diz, 100 kişiden 95’i en çok ne kadar beklemiş, bak.'),
  ]),
])
