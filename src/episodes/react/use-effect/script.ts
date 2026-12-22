import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `useEffect(() => {
  const radio = turnOn(station)

  return () => radio.turnOff()
}, [station])`

export const script = buildScript([
  chapter('One radio too many', 'Bir radyo fazla', [
    cue('open', 6.5,
      'The cook likes music at work, and writes in the recipe: turn on a radio.',
      'Aşçı müzikle çalışmayı seviyor ve tarife yazıyor: bir radyo aç.'),
    cue('more', 7,
      'But the recipe runs again for every pizza. So every pizza turns on one more radio.',
      'Ama tarif her pizzada yeniden çalışıyor. Her pizza bir radyo daha açıyor.'),
    cue('loud', 5.5,
      'Three pizzas, three radios. Now nobody can hear the guests.',
      'Üç pizza, üç radyo. Artık müşterileri kimse duyamıyor.'),
  ]),
  chapter('When we open, when we close', 'Açarken ve kapatırken', [
    cue('once', 7,
      'Let us take it out of the recipe. Turn on one radio, after the shop has opened.',
      'Bunu tariften çıkaralım. Dükkân açıldıktan sonra tek bir radyo aç.'),
    cue('close', 6.5,
      'And write down how to clean up: when the shop closes, turn the radio off.',
      'Nasıl toparlanacağını da yaz: dükkân kapanınca radyoyu kapat.'),
    cue('station', 7,
      'The guests want another station? First turn the old one off, then the new one on.',
      'Müşteriler başka kanal mı istiyor? Önce eskisini kapat, sonra yenisini aç.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7.5,
      'In React this is called useEffect. It is for things outside React, like a timer or a chat.',
      'React’te bunun adı useEffect. React’in dışındaki şeyler içindir: bir sayaç, bir sohbet bağlantısı.'),
    cue('list', 8,
      'You give it a list of what it depends on. If nothing in the list changed, it does not run again.',
      'Ona neye bağlı olduğunu bir listeyle söylersin. Listede bir şey değişmediyse yeniden çalışmaz.'),
    cue('cleanup', 7.5,
      'Turning the radio off is called the cleanup. Forget it, and old connections stay open.',
      'Radyoyu kapatmaya cleanup denir. Unutursan eski bağlantılar açık kalır.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('without', 7,
      'Many things do not need it. To add up a bill, simply add it up while you render.',
      'Çoğu şey için gerekmez. Hesabı toplamak için render sırasında toplaman yeter.'),
    cue('recap', 6.5,
      'useEffect in one line: start something outside, and clean up after yourself.',
      'Tek cümleyle useEffect: dışarıda bir şey başlat, sonra arkanı topla.'),
  ]),
])
