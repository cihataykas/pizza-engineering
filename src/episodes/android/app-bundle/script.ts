import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `// build.gradle.kts
android {
    defaultConfig {
        minSdk = 26 // Android 8. Older phones cannot install it.
        targetSdk = 36
    }
}

// ./gradlew bundleRelease
// makes one file for the store: app-release.aab`

export const script = buildScript([
  chapter('One box for everybody', 'Herkese aynı kutu', [
    cue('open', 6,
      'We send our pizza set by post. But no two kitchens are the same.',
      'Pizza setimizi postayla yolluyoruz. Ama hiçbir mutfak öbürüne benzemiyor.'),
    cue('all', 7,
      'So every box gets everything: all plate sizes, all languages, all plugs.',
      'Bu yüzden her kutuya her şeyi koyuyoruz: bütün tabak boylarını, dilleri ve elektrik fişlerini.'),
    cue('heavy', 5.5,
      'The box is heavy, and each guest uses only a small part of it.',
      'Kutu çok ağır. Üstelik her müşteri içindekilerin azını kullanıyor.'),
  ]),
  chapter('One crate, many boxes', 'Tek sandık, çok kutu', [
    cue('crate', 6.5,
      'Now we send one big crate to the warehouse. Inside, everything is sorted.',
      'Artık depoya tek bir büyük sandık yolluyoruz. İçinde her şey ayrı ayrı duruyor.'),
    cue('pick', 6.5,
      'Small plate, Turkish, round plug? The warehouse packs exactly these three.',
      'Küçük tabak, Türkçe, yuvarlak fiş mi? Depo tam olarak bu üçünü paketliyor.'),
    cue('other', 6,
      'The next kitchen is different. It gets another box from the same crate.',
      'Sıradaki mutfak farklı. O da aynı sandıktan başka bir kutu alıyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('many', 7.5,
      'There are thousands of different Android devices. That is called device fragmentation.',
      'Binlerce farklı Android cihazı var. Buna device fragmentation denir.'),
    cue('name', 8,
      'The big crate is an Android App Bundle. The store makes a small package from it for each phone.',
      'Büyük sandığın adı Android App Bundle. Mağaza ondan her telefon için küçük bir paket yapar.'),
    cue('parts', 7.5,
      'It picks the pictures for your screen, your language, and the code for your processor.',
      'Ekranına uygun resimleri, senin dilini ve işlemcine uygun kodu seçer.'),
    cue('min', 7,
      'Android versions differ too. You choose the oldest one that your app still works on.',
      'Android sürümleri de farklıdır. Uygulamanın çalışacağı en eski sürümü sen seçersin.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('test', 7.5,
      'A plate that fits is fine. An app that fits can still break, so test it on several phones.',
      'Tabak sığdıysa tamamdır. Uygulama ise sığsa da bozulabilir. Bu yüzden birkaç telefonda dene.'),
    cue('recap', 7,
      'App Bundle in one line: send everything once, and each phone gets only its part.',
      'Tek cümleyle App Bundle: her şeyi bir kez yolla, her telefon yalnızca kendi payını alsın.'),
  ]),
])
