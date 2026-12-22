import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `# Every night at 03:00
0 3 * * * /opt/backup.sh

# backup.sh
pg_dump --format=custom shop > shop.dump
aws s3 cp shop.dump s3://far-away/$(date +%F).dump`

export const script = buildScript([
  chapter('One book', 'Tek defter', [
    cue('open', 6,
      'Every order is in one book, and the book lies next to the oven.',
      'Bütün siparişler tek bir defterde. Defter de fırının yanında duruyor.'),
    cue('fire', 6,
      'One spark, and the book is gone. So are all the orders.',
      'Tek bir kıvılcım ve defter yok oluyor. Bütün siparişler de.'),
  ]),
  chapter('A copy far away', 'Uzakta bir kopya', [
    cue('copy', 7,
      'We start a new book, and this time we copy it every night.',
      'Yeni bir deftere başlıyoruz. Bu kez her gece bir kopyasını çıkarıyoruz.'),
    cue('away', 8,
      'The copy must not lie next to the book. It goes to a house on another street.',
      'Kopya defterin yanında durmamalı. Onu başka bir sokaktaki eve götürüyoruz.'),
    cue('again', 6,
      'And one day, it happens again. The book burns.',
      'Ve bir gün yine oluyor. Defter yanıyor.'),
    cue('restore', 8,
      'This time we bring the copy back. Only the orders since last night are missing.',
      'Bu kez kopyayı geri getiriyoruz. Yalnızca dün geceden sonraki siparişler eksik.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 8,
      'The copy is called a backup. Bringing it back is called a restore.',
      'Bu kopyanın adı backup. Onu geri getirmeye de restore denir.'),
    cue('ask', 8,
      'Ask two things: how much may we lose, and how fast must we be back?',
      'İki şey sor: ne kadarını kaybedebiliriz ve ne kadar çabuk dönmeliyiz?'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('mirror', 9,
      'A second book that copies every move is not a backup. Tear out a page, and both lose it.',
      'Her hareketi anında kopyalayan ikinci defter backup değildir. Sayfa yırtılınca ikisinden de gider.'),
    cue('test', 8,
      'And a copy that nobody ever opened may be empty. So practice the restore.',
      'Kimsenin açmadığı bir kopya boş çıkabilir. Bu yüzden restore’u önceden dene.'),
    cue('recap', 6,
      'Backup in one line: a copy far away that you know how to bring back.',
      'Tek cümleyle backup: uzakta duran ve geri getirebildiğin bir kopya.'),
  ]),
])
