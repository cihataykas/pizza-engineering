import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `protocol Baker {
  func makeDough()
  func bake()
  func greet()
}
extension Baker {
  func greet() { print("Welcome!") }
}
struct Robot: Baker {
  func makeDough() { print("Mixes at full speed") }
  func bake() { print("Reads the temperature") }
}
Robot().greet()  // Welcome!`

export const script = buildScript([
  chapter('The white hat', 'Beyaz şapka', [
    cue('open', 6,
      'The shop needs a baker. A cook, a robot and a toaster want the job.',
      'Dükkâna bir fırıncı lazım. Bir aşçı, bir robot ve bir tost makinesi işe talip.'),
    cue('looks', 6,
      'The owner only looks at who they are. A cook? Yes. A robot? No.',
      'Dükkân sahibi yalnızca kim olduklarına bakıyor. Aşçı mı? Olur. Robot mu? Olmaz.'),
    cue('wrong', 5.5,
      'But the robot bakes well too. We just asked the wrong question.',
      'Oysa robot da iyi pizza yapıyor. Biz yanlış soruyu sorduk.'),
  ]),
  chapter('A list of skills', 'Beceri listesi', [
    cue('list', 6.5,
      'So the owner writes a list instead. A baker can make dough, and can bake.',
      'Dükkân sahibi bunun yerine bir liste yazıyor. Fırıncı hamur yapar ve pişirir.'),
    cue('test', 8,
      'The cook does both by hand. The robot does both in its own way. The toaster cannot make dough.',
      'Aşçı ikisini de eliyle yapıyor. Robot kendi yöntemiyle yapıyor. Tost makinesi hamur yapamıyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7.5,
      'In Swift this list is called a protocol. It says what you must be able to do, not how.',
      'Swift’te bu listenin adı protocol. Neyi yapabilmen gerektiğini söyler, nasıl yapacağını söylemez.'),
    cue('types', 7.5,
      'Very different types can sign it. The compiler checks the list before the program ever runs.',
      'Çok farklı tipler buna uyabilir. Derleyici, program daha çalışmadan listeyi kontrol eder.'),
    cue('ext', 7.5,
      'An extension can add a ready answer: all bakers say “Welcome!”, unless they write their own.',
      'Extension hazır bir cevap ekleyebilir: kendi sözünü yazmayan her fırıncı “Hoş geldin!” der.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('promise', 7.5,
      'The owner can taste the pizza. The compiler sees that a skill is there, not that it is good.',
      'Dükkân sahibi pizzayı tadabilir. Derleyici becerinin var olduğunu görür, iyi olup olmadığını görmez.'),
    cue('recap', 5.5,
      'Protocols in one line: not who you are, but what you can do.',
      'Tek cümleyle protocol: kim olduğun değil, ne yapabildiğin.'),
  ]),
])
