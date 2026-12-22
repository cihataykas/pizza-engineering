import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `-- Two steps: another cook can slip in between
SELECT count FROM stock WHERE item = 'mozzarella'
UPDATE stock SET count = 0 WHERE item = 'mozzarella'

-- One step: check and take together
UPDATE stock SET count = count - 1
WHERE item = 'mozzarella' AND count > 0`

export const script = buildScript([
  chapter('The last mozzarella', 'Son mozzarella', [
    cue('open', 6,
      'Two cooks, two orders, and just one mozzarella left.',
      'İki aşçı, iki sipariş ve yalnızca bir mozzarella kaldı.'),
    cue('look', 6,
      'Both cooks look at the same moment. Both see one mozzarella.',
      'İki aşçı aynı anda bakıyor. İkisi de bir mozzarella görüyor.'),
    cue('promise', 6,
      'So both of them tell their guest: “Yes, we have it!”',
      'İkisi de müşterisine “Evet, var!” diyor.'),
    cue('clash', 7,
      'They both reach for it. Only one can have it, and one guest is let down.',
      'İkisi de uzanıyor. Ama tek kişiye yeter, bir müşteri üzülüyor.'),
  ]),
  chapter('One key', 'Tek anahtar', [
    cue('key', 7,
      'So we add a rule. Only the cook with the key may look and take.',
      'O zaman bir kural koyalım: yalnızca anahtarı alan bakıp alabilir.'),
    cue('first', 7,
      'The first cook takes the key, looks, takes the mozzarella, and gives the key back.',
      'İlk aşçı anahtarı alıyor, bakıyor, mozzarellayı alıp anahtarı bırakıyor.'),
    cue('second', 7,
      'Now the second cook looks and sees the truth: none left. No false promise.',
      'Sonra ikinci aşçı bakıyor ve gerçeği görüyor: kalmamış. Boş söz yok.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      'This mix-up is called a race condition: the result depends on who comes first.',
      'Bu karışıklığa race condition denir: sonuç, kimin önce geldiğine bağlıdır.'),
    cue('gap', 7,
      'The trouble hides in the gap between looking and taking. Close the gap.',
      'Sorun, bakmakla almak arasındaki boşlukta. O boşluğu kapat.'),
    cue('code', 10,
      'A database can check and take in one step, so nobody can slip in between.',
      'Database, bakmayı ve almayı tek adımda yapabilir. Araya kimse giremez.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('blind', 7,
      'Cooks can see each other and talk. Programs cannot, unless you make them.',
      'Aşçılar birbirini görür ve konuşur. Programlar, sen sağlamadıkça göremez.'),
    cue('rare', 7,
      'It may go right a thousand times and then fail once. That makes it hard to find.',
      'Bin kez doğru çalışıp bir kez bozulabilir. Bu yüzden bulması zordur.'),
    cue('recap', 6,
      'Race condition in one line: look and take must be one step.',
      'Tek cümleyle race condition: bakmak ve almak tek adım olmalı.'),
  ]),
])
