import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `const hooks = Array.from({ length: 10 }, () => [])

function hookFor(name) {
  let sum = 0
  for (const letter of name) sum += numberOf(letter)
  return sum % hooks.length // the last digit
}

hooks[hookFor('ada')].push(adasCoat)

// JavaScript has this built in
const coats = new Map()
coats.set('ada', adasCoat)
coats.get('ada')`

export const script = buildScript([
  chapter('500 coats', '500 palto', [
    cue('open', 7.5,
      '500 coats hang by the door. Ada wants hers back, so we check them one by one.',
      'Kapıda 500 palto asılı. Ada kendi paltosunu istiyor. Tek tek bakıyoruz.'),
    cue('idea', 5.5,
      'What if the name itself could tell us the hook?',
      'Peki ya ismin kendisi bize askıyı söyleseydi?'),
  ]),
  chapter('Count the letters', 'Harfleri topla', [
    cue('sum', 8,
      'Give each letter a number and add them up. Ada is 1, 4 and 1. That makes 6: hook 6.',
      'Her harfe bir sayı ver ve topla. Ada: 1, 4 ve 1. Toplam 6. Demek ki 6. askı.'),
    cue('digit', 7.5,
      'Leo makes 32. We only have ten hooks, so we keep the last digit: hook 2.',
      'Leo’nun toplamı 32. Ama yalnızca on askımız var. Son rakamı alıyoruz: 2. askı.'),
    cue('find', 7.5,
      'Ada comes back. We do the same sum, get 6 again, and go straight to her coat.',
      'Ada geri geliyor. Aynı toplamı yapıyoruz, yine 6. Doğrudan paltosuna gidiyoruz.'),
  ]),
  chapter('Two coats, one hook', 'İki palto, tek askı', [
    cue('crash', 7.5,
      'Now Efe arrives. 5, 6 and 5 make 16. That is hook 6 again, and it is taken!',
      'Şimdi Efe geliyor. 5, 6 ve 5, toplam 16. Yine 6. askı, ama orası dolu!'),
    cue('share', 7.5,
      'No problem: both hang there, with name tags. We check two coats, not 500.',
      'Sorun değil. İkisi de oraya asılır, üstünde ismi yazar. 500 değil, 2 paltoya bakarız.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 8.5,
      'This is a hash map. The name is the key, the coat is the value, and our rule is the hash function.',
      'Bunun adı hash map. İsim key, palto value, kuralımız ise hash function.'),
    cue('computer', 8,
      'Computers use it all day. A user name goes in, and the right profile comes out, without a search.',
      'Bilgisayar bunu hep yapar. Kullanıcı adı girer, doğru profil çıkar. Arama yoktur.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('grow', 9,
      'When too many share a hook, it gets slow. So a hash map adds hooks and gives everyone a new place.',
      'Bir askıya çok palto düşerse iş yavaşlar. Hash map askı ekler ve herkesi yeniden yerleştirir.'),
    cue('sorted', 6.5,
      'And the hooks are not in alphabetical order. For that, you need a sorted list.',
      'Askılar alfabetik sırada da değildir. Bunun için sıralı bir liste gerekir.'),
    cue('recap', 7,
      'Hash map in one line: the name tells you where to look, so you never search.',
      'Tek cümleyle hash map: nereye bakacağını isim söyler, aramana gerek kalmaz.'),
  ]),
])
