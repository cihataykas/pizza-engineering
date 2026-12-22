import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `SELECT pizza, paid
FROM orders
WHERE guest = 'Ada'

-- Find guests faster next time
CREATE INDEX by_guest ON orders (guest)`

export const script = buildScript([
  chapter('All in one head', 'Hepsi akılda', [
    cue('open', 6,
      'The cook keeps every order in mind: who wants what.',
      'Aşçı bütün siparişleri aklında tutuyor: kim, ne istedi?'),
    cue('leave', 6,
      'At the end of the day the cook goes home, and the orders go too.',
      'Gün bitince aşçı eve gidiyor. Siparişler de onunla gidiyor.'),
    cue('blank', 6,
      'The next cook knows nothing. Everything was in one head.',
      'Yeni gelen aşçı hiçbir şey bilmiyor. Her şey tek bir akıldaydı.'),
  ]),
  chapter('Write it down', 'Bir yere yaz', [
    cue('book', 7,
      'So we write orders in a book. Each row is one order.',
      'Biz de siparişleri bir deftere yazıyoruz. Her satır bir sipariş.'),
    cue('columns', 6,
      'Each column holds one kind of fact: number, guest, pizza, paid.',
      'Her sütun tek tür bilgi tutuyor: numara, müşteri, pizza, ödeme.'),
    cue('ask', 7,
      'Now anyone can ask: what did Ada order? The answer is in the third row.',
      'Artık herkes sorabilir: Ada ne istemişti? Cevap üçüncü satırda.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      'This is called a database. The orders live in a table, with rows and columns.',
      'Bunun adı database. Siparişler satır ve sütunlu bir table’da durur.'),
    cue('scan', 7,
      'With a million rows, reading them one by one takes far too long.',
      'Bir milyon satır olsa, hepsine tek tek bakmak çok uzun sürer.'),
    cue('index', 7,
      'An index is like the one at the back of a book. It takes you straight to the row.',
      'Index, kitabın arkasındaki dizin gibidir. Seni doğrudan o satıra götürür.'),
    cue('code', 9,
      'In SQL you say what you want, not how to find it.',
      'SQL’de nasıl bulunacağını değil, ne istediğini yazarsın.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('many', 8,
      'Only one person can write in a paper book. A database serves thousands at the same time.',
      'Kâğıt deftere tek kişi yazabilir. Database aynı anda binlerce kişiye hizmet eder.'),
    cue('cost', 7,
      'An index is not free either. Every new order has to update it too.',
      'Index de bedava değildir. Her yeni siparişte o da güncellenir.'),
    cue('recap', 6,
      'Database in one line: keep facts in order, so you can find them later.',
      'Tek cümleyle database: bilgiyi düzenli sakla, sonra kolayca bul.'),
  ]),
])
