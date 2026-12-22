import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `strategy:
  canary:
    steps:
      - setWeight: 10
      - pause: { duration: 10m }
      - setWeight: 50
      - pause: { duration: 10m }

# Too many errors? Go back:
# kubectl argo rollouts undo pizza`

export const script = buildScript([
  chapter('Everybody at once', 'Herkese aynı anda', [
    cue('open', 6,
      'The cook has a new sauce. Tonight all 10 tables get it.',
      'Aşçının yeni bir sosu var. Bu akşam 10 masaya birden gidiyor.'),
    cue('salty', 6,
      'It is far too salty. Now 10 tables are unhappy.',
      'Ama sos fazla tuzlu olmuş. Şimdi 10 masa birden mutsuz.'),
  ]),
  chapter('One table first', 'Önce tek masa', [
    cue('one', 7,
      'Let us start over. This time only 1 table tastes the new sauce.',
      'Baştan alalım. Bu kez yeni sosu yalnızca 1 masa tadıyor.'),
    cue('watch', 7,
      'The other 9 keep the old one, and we watch the first table closely.',
      'Diğer 9 masa eskisini yiyor. Biz de ilk masayı dikkatle izliyoruz.'),
    cue('back', 7,
      'Too salty! We bring the old sauce back. Only 1 table was unhappy.',
      'Çok tuzlu! Hemen eski sosa dönüyoruz. Yalnızca 1 masa mutsuz oldu.'),
    cue('grow', 8,
      'We fix the salt and try again: first 1 table, then 5, then all 10.',
      'Tuzunu düzeltip yeniden deniyoruz: önce 1 masa, sonra 5, sonra 10.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 8,
      'Trying it on a few people first is a canary release. Going back is a rollback.',
      'Önce az kişide denemeye canary release denir. Eskiye dönmek ise rollback.'),
    cue('bird', 7,
      'Miners once took a canary with them. The small bird noticed bad air first.',
      'Eskiden madenciler yanlarına kanarya alırdı. Kötü havayı önce o fark ederdi.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('measure', 8,
      'A guest tastes salt at once. Software can fail quietly, so you must count the errors.',
      'Müşteri tuzu hemen fark eder. Yazılım ise sessizce bozulabilir, hataları sayman gerekir.'),
    cue('data', 8,
      'Old code comes back in a minute. Changed data may not, so plan that part first.',
      'Eski kod bir dakikada geri gelir. Değişen veri gelmeyebilir, onu önceden planla.'),
    cue('recap', 6,
      'In one line: try it on a few, watch, and be ready to go back.',
      'Tek cümleyle: önce az kişide dene, izle, geri dönmeye hazır ol.'),
  ]),
])
