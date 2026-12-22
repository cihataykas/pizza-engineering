import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `// Explicit: this one, by name.
startActivity(Intent(this, MenuActivity::class.java))

// Implicit: whoever can share a text.
val share = Intent(Intent.ACTION_SEND).apply {
    type = "text/plain"
    putExtra(Intent.EXTRA_TEXT, "Pizza at eight?")
}
startActivity(Intent.createChooser(share, null))`

export const script = buildScript([
  chapter('A photo of the pizza', 'Pizzanın fotoğrafı', [
    cue('open', 7,
      'A guest wants a photo of the pizza. But we are a pizza shop. We have no camera.',
      'Müşteri pizzasının fotoğrafını istiyor. Ama biz pizzacıyız, fotoğraf makinemiz yok.'),
    cue('buy', 6.5,
      'Should we buy a camera and learn to use it? And the next guest asks for a map.',
      'Makine alıp kullanmayı mı öğrenelim? Sıradaki müşteri de harita istiyor.'),
    cue('street', 6,
      'Yet in our street there are shops that do exactly this, all day long.',
      'Oysa sokağımızda bütün gün tam da bu işi yapan dükkânlar var.'),
  ]),
  chapter('A note for the street', 'Sokağa bir not', [
    cue('note', 7.5,
      'So we write a note: “Take a photo”. We give it to the owner, who knows the whole street.',
      'Biz de bir not yazıyoruz: “Fotoğraf çek”. Notu bütün sokağı tanıyan dükkân sahibine veriyoruz.'),
    cue('choose', 5.5,
      'Two shops can take photos. The guest chooses one of them.',
      'İki dükkân fotoğraf çekebiliyor. Müşteri birini seçiyor.'),
    cue('back', 5,
      'That shop does the job, and the photo comes back to us.',
      'O dükkân işi yapıyor, fotoğraf da bize geri geliyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      'On Android such a note is called an intent. It says what should be done, not how.',
      'Android’de böyle bir nota intent denir. Ne yapılacağını söyler, nasıl yapılacağını değil.'),
    cue('explicit', 7,
      'With a name on it, it is explicit. That is how an app opens its own activities.',
      'Üstünde bir ad varsa explicit’tir. Uygulama kendi activity’lerini böyle açar.'),
    cue('implicit', 7.5,
      'Without a name it is implicit. Android looks for apps that can do it, and you may choose.',
      'Ad yoksa implicit’tir. Android bunu yapabilen uygulamaları arar, sen de seçebilirsin.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('nobody', 8,
      'In our street somebody can always help. A phone may have no app for it, so be ready for that.',
      'Bizim sokakta hep yardım edecek biri var. Telefonda uygun uygulama olmayabilir. Buna hazır ol.'),
    cue('recap', 6,
      'Intent in one line: say what you need, and Android finds who can do it.',
      'Tek cümleyle intent: ne istediğini söyle, kimin yapacağını Android bulsun.'),
  ]),
])
