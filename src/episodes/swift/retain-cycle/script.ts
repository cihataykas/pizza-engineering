import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `final class Guest {
  var waiter: Waiter?
  deinit { print("The guest goes home") }
}
final class Waiter {
  weak var guest: Guest?  // does not count
}

var guest: Guest? = Guest()
let waiter = Waiter()
guest?.waiter = waiter
waiter.guest = guest
guest = nil           // prints "The guest goes home"
print(waiter.guest as Any)  // nil`

export const script = buildScript([
  chapter('After you!', 'Önce sen!', [
    cue('open', 7,
      'It is late and the shop is closed. The rule: you can go home when nobody holds you.',
      'Geç oldu, dükkân kapandı. Kural şu: seni kimse tutmuyorsa eve gidebilirsin.'),
    cue('hold', 5.5,
      'But the guest holds the waiter, and the waiter holds the guest.',
      'Ama müşteri garsonu tutuyor, garson da müşteriyi.'),
    cue('stuck', 6,
      'Each waits for the other to let go first. They stand there all night.',
      'İkisi de önce ötekinin bırakmasını bekliyor. Bütün gece orada kalıyorlar.'),
  ]),
  chapter('A phone number is enough', 'Telefon numarası yeter', [
    cue('let', 5.5,
      'So the waiter lets go, and keeps only the guest’s phone number.',
      'Garson ipi bırakıyor ve müşterinin yalnızca telefon numarasını saklıyor.'),
    cue('home', 7.5,
      'Now nobody holds the guest, who goes home. After that, nobody holds the waiter either.',
      'Artık müşteriyi tutan yok, evine gidiyor. Ondan sonra garsonu da tutan kalmıyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7.5,
      'In Swift this is a retain cycle. Two objects hold each other, so no count gets to zero.',
      'Swift’te bunun adı retain cycle. İki nesne birbirini tutar, sayıları hiç sıfıra inmez.'),
    cue('leak', 7.5,
      'Nobody uses them any more, but they still take up memory. That is a leak, and leaks add up.',
      'Artık onları kullanan yok ama bellekte yer kaplıyorlar. Buna leak denir ve üst üste birikir.'),
    cue('weak', 7,
      'So make one side weak. A weak reference does not count, and the circle is open.',
      'Bir tarafı weak yap. Weak referans sayıya katılmaz, çember de açılır.'),
    cue('nil', 7.5,
      'When the object is gone, the weak reference turns into nil. So look before you use it.',
      'Nesne gidince weak referans nil olur. Bu yüzden kullanmadan önce bak.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('see', 8,
      'In the street, somebody would notice the two. Swift does not. You have to look for them yourself.',
      'Sokakta o ikisini biri fark ederdi. Swift fark etmez. Onları aramak sana düşer.'),
    cue('recap', 7.5,
      'Retain cycle in one line: two that hold each other never leave, so one must hold weakly.',
      'Tek cümleyle retain cycle: birbirini tutan ikisi hiç gidemez, biri weak tutmalı.'),
  ]),
])
