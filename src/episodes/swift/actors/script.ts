import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `actor Till {
  private(set) var total = 100

  func add(_ amount: Int) {
    total += amount
  }
}

let till = Till()
await till.add(20)
print(await till.total)  // 120
// till.total = 500 does not compile`

export const script = buildScript([
  chapter('Two hands in the till', 'Kasada iki el', [
    cue('open', 6,
      'The till stands in the middle, and everyone may use it. It says 100.',
      'Kasa ortada duruyor, isteyen kullanıyor. Üstünde 100 yazıyor.'),
    cue('both', 6.5,
      'Two waiters come at the same moment. Each brings 20, and each reads 100.',
      'İki garson aynı anda geliyor. İkisi de 20 getiriyor, ikisi de 100 okuyor.'),
    cue('lost', 6,
      'Both write 120. But there are 140 in the drawer. The number is wrong.',
      'İkisi de 120 yazıyor. Oysa çekmecede 140 var. Sayı yanlış.'),
  ]),
  chapter('One window', 'Tek pencere', [
    cue('booth', 6.5,
      'So we put the till behind glass, with one cashier. Nobody else touches it.',
      'Kasayı camın arkasına, tek bir kasiyere veriyoruz. Başka kimse ona dokunmuyor.'),
    cue('turn', 6.5,
      'You wait for your turn and hand in the money. The till says 120, and then 140.',
      'Sıranı bekleyip parayı uzatıyorsun. Kasada önce 120, sonra 140 yazıyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7.5,
      'In Swift this is an actor. It guards its own data, and only one caller is served at a time.',
      'Swift’te bunun adı actor. Kendi verisini korur ve aynı anda tek bir çağrıyla ilgilenir.'),
    cue('await', 6.5,
      'From outside you write await, because you may have to wait for your turn.',
      'Dışarıdan seslenirken await yazarsın, çünkü sıranı beklemen gerekebilir.'),
    cue('check', 7.5,
      'Try to reach into the drawer yourself, and the compiler stops you before the app runs.',
      'Çekmeceye kendin uzanmak istersen derleyici seni daha uygulama çalışmadan durdurur.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('again', 8,
      'Our cashier finishes first. While an actor awaits inside, others may come in, so check again after.',
      'Bizim kasiyer önce işini bitirir. Actor içeride await ederken başkası girebilir, sonra sayıya yeniden bak.'),
    cue('recap', 6.5,
      'Actors in one line: one window, one at a time, and the number stays right.',
      'Tek cümleyle actor: tek pencere, sırayla giriş, doğru sayı.'),
  ]),
])
