import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `function isPrime(n) {
  if (n < 2) return false
  for (let d = 2; d * d <= n; d++) {
    if (n % d === 0) return false
  }
  return true
}

function firstFactor(n) {
  let d = 2
  while (n % d !== 0) d++
  return d
}
firstFactor(3233) // 53, and 3233 / 53 is 61`

export const script = buildScript([
  chapter('The 13th pizza', '13. pizza', [
    cue('open', 5.5,
      '12 pizzas fit on a tray in full rows: 3 by 4, or 2 by 6.',
      '12 pizza tepsiye tam sıralarla sığar: 3’e 4 ya da 2’ye 6.'),
    cue('thirteen', 7,
      'Now one more. With 13 there is always a gap somewhere. Only one long row is full.',
      'Şimdi bir tane daha. 13’te hep bir yer boş kalıyor. Yalnızca tek uzun sıra tam doluyor.'),
  ]),
  chapter('Easy there, hard back', 'Gidişi kolay, dönüşü zor', [
    cue('times', 7.5,
      '53 and 61 are such numbers too. Multiplying them is quick: 3,233.',
      '53 ve 61 de böyle sayılar. Onları çarpmak kolay: 3.233.'),
    cue('safe', 7,
      'The owner writes only 3,233 on the safe. It opens for the two numbers that made it.',
      'Dükkân sahibi kasaya yalnızca 3.233 yazıyor. Kasa, onu oluşturan iki sayıyla açılıyor.'),
    cue('back', 8,
      'Who does not know them must try: 2, 3, 5, 7 ... Only the 16th try fits, and this number is small.',
      'Bilmeyen denemek zorunda: 2, 3, 5, 7 ... Ancak 16. deneme tutuyor. Üstelik bu küçük bir sayı.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 6.5,
      'A number like 13 is a prime number. Only 1 and the number itself divide it.',
      '13 gibi sayılara prime number, yani asal sayı denir. Onu yalnızca 1 ve kendisi böler.'),
    cue('build', 7.5,
      'All other numbers above 1 are built from primes, each in only one way: 12 is 2 × 2 × 3.',
      '1’den büyük bütün öbür sayılar asallardan kurulur, hem de tek bir yolla: 12, 2 × 2 × 3’tür.'),
  ]),
  chapter('Where engineers use it', 'Mühendis bunu nerede kullanır?', [
    cue('use1', 8,
      'Many websites prove who they are with RSA. Its key hides two primes of about 300 digits each.',
      'Birçok site kim olduğunu RSA ile kanıtlar. Anahtarında yaklaşık 300 basamaklı iki asal sayı saklıdır.'),
    cue('use2', 7.5,
      'Older book numbers use the prime 11. Type one digit wrong, and the sum no longer fits.',
      'Eski kitap numaraları 11 asalını kullanır. Tek rakamı yanlış yazarsan toplam artık tutmaz.'),
    cue('use3', 7.5,
      'Some hash tables have a prime number of places. Then things spread out instead of piling up.',
      'Bazı hash table’larda yer sayısı asaldır. Böylece eşyalar yığılmaz, her yere dağılır.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('hard', 8.5,
      'Nobody has proved that this must stay hard. A big quantum computer could do it, so new locks are coming.',
      'Bunun hep zor kalacağını kimse kanıtlamadı. Büyük bir quantum computer bunu yapabilir, o yüzden yeni kilitler geliyor.'),
    cue('recap', 6.5,
      'Prime number in one line: it never makes a full tray, only one long row.',
      'Tek cümleyle prime number: tepsiyi tam sıralarla doldurmaz, yalnızca tek uzun sıra olur.'),
  ]),
])
