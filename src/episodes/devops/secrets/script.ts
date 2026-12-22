import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `// Good: the value comes from outside
const key = process.env.PAYMENT_KEY

if (!key) {
  throw new Error('PAYMENT_KEY is missing')
}

await pay(order, { key })`

export const script = buildScript([
  chapter('A secret on the wall', 'Duvardaki sır', [
    cue('open', 6,
      'The sauce recipe hangs on the wall, secret ingredient and all.',
      'Sos tarifi duvarda asılı. Gizli malzemesi de üstünde yazıyor.'),
    cue('photo', 7,
      'A guest takes a photo. Soon the shop next door makes our sauce.',
      'Bir müşteri fotoğrafını çekiyor. Çok geçmeden yan dükkân da aynı sosu yapıyor.'),
    cue('erase', 7,
      'We cross it out, but too late. The photo is still out there.',
      'Hemen üstünü çiziyoruz ama iş işten geçti. Fotoğraf hâlâ dolaşıyor.'),
  ]),
  chapter('Put it in the safe', 'Kasaya koy', [
    cue('safe', 7,
      'So we change the secret, and lock the new one in a safe.',
      'Biz de sırrı değiştiriyoruz ve yenisini kasaya kilitliyoruz.'),
    cue('wall', 7,
      'The wall now says only where to look. Anyone may take a photo of that.',
      'Duvarda artık yalnızca nereye bakılacağı yazıyor. İsteyen fotoğrafını çeksin.'),
    cue('give', 7,
      'When the shop opens, the safe opens only for the cook who needs it.',
      'Dükkân açılınca kasa yalnızca ona ihtiyacı olan aşçıya açılıyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 8,
      'In software, passwords and API keys are secrets. They never go into the code.',
      'Yazılımda şifreler ve API anahtarları secret’tır. Kodun içine asla yazılmaz.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('history', 9,
      'Git remembers every version. If you delete a password from the file, it stays in the history.',
      'Git her sürümü hatırlar. Şifreyi dosyadan silsen de geçmişte kalır.'),
    cue('browser', 9,
      'And whatever you send to a browser is public. A key hidden there is not hidden at all.',
      'Tarayıcıya gönderdiğin her şey de herkese açıktır. Oraya saklanan anahtar saklı değildir.'),
    cue('recap', 7,
      'Secrets in one line: keep them out of the code, and change them if they leak.',
      'Tek cümleyle secrets: koddan uzak tut, sızarsa hemen değiştir.'),
  ]),
])
