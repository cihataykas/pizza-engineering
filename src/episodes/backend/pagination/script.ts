import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `-- The first page
SELECT id, guest, pizza FROM orders
ORDER BY id DESC LIMIT 4;

-- The next page: 97 was the last one we saw
SELECT id, guest, pizza FROM orders
WHERE id < 97
ORDER BY id DESC LIMIT 4;`

export const script = buildScript([
  chapter('A million orders', 'Bir milyon sipariş', [
    cue('open', 6,
      'The owner wants to look at old orders. There are a million of them.',
      'Dükkân sahibi eski siparişlere bakmak istiyor. Tam bir milyon tane var.'),
    cue('all', 7,
      'Bringing all of them takes forever, and nobody can read that pile.',
      'Hepsini getirmek saatler sürer. O yığını da kimse okuyamaz.'),
  ]),
  chapter('Page by page', 'Sayfa sayfa', [
    cue('page', 7,
      'So we bring one page: 4 orders. Ask again, and you get the next 4.',
      'Biz de tek sayfa getiriyoruz: 4 sipariş. İstersen sonraki 4 gelir.'),
    cue('name', 6,
      'This is called pagination: a long list in small parts.',
      'Bunun adı pagination: uzun listeyi küçük parçalara bölmek.'),
  ]),
  chapter('Two ways to turn the page', 'Sayfa çevirmenin iki yolu', [
    cue('offset', 7,
      'The simple way is an offset: skip the first 4 rows, then take 4.',
      'Kolay yolu offset: ilk 4 satırı atla, sonraki 4 satırı al.'),
    cue('new', 7,
      'But then a new order arrives on top. Every row moves down by one.',
      'Ama o sırada en üste yeni bir sipariş geliyor. Bütün satırlar kayıyor.'),
    cue('twice', 7,
      'Now page two begins with number 97. We have already seen that one.',
      'İkinci sayfa 97 numarayla başlıyor. Oysa onu zaten görmüştük.'),
    cue('cursor', 8,
      'A cursor works like a bookmark: give me 4 orders after number 97. Nothing repeats.',
      'Cursor ise kitap ayracı gibidir: 97’den sonraki 4 siparişi ver. Tekrar eden olmaz.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('deep', 8,
      'In a book you can open the middle. To skip a million rows, a database reads past them all.',
      'Kitabın ortasını hemen açarsın. Database ise atlayacağı satırları da tek tek geçer.'),
    cue('limits', 7,
      'But a cursor cannot jump to page 50. It only knows what comes next.',
      'Ama cursor’la 50. sayfaya atlayamazsın. O yalnızca sıradakini bilir.'),
    cue('recap', 6,
      'Pagination in one line: ask for a little, then ask for more.',
      'Tek cümleyle pagination: az iste, bitince devamını iste.'),
  ]),
])
