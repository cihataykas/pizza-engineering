import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `# Who signed this app, and is the seal still whole?
codesign --display --verbose=2 PizzaShop.app
codesign --verify --verbose=2 PizzaShop.app

# Pack and sign a version for TestFlight and the App Store
xcodebuild archive -scheme PizzaShop \\
  -destination "generic/platform=iOS" \\
  -archivePath build/PizzaShop.xcarchive
xcodebuild -exportArchive \\
  -archivePath build/PizzaShop.xcarchive \\
  -exportOptionsPlist ExportOptions.plist \\
  -exportPath build`

export const script = buildScript([
  chapter('Is it really ours?', 'Gerçekten bizim mi?', [
    cue('open', 7,
      'A pizza arrives. Our name is on the box, but anybody can write a name on a box.',
      'Bir pizza geliyor. Kutuda bizim adımız yazıyor ama kutunun üstüne herkes ad yazabilir.'),
    cue('swap', 5.5,
      'On the way, somebody opened it and put in a different pizza.',
      'Yolda biri kutuyu açıp içine başka bir pizza koymuş.'),
    cue('same', 6,
      'From the outside, both boxes look the same. How can a guest know?',
      'Dışarıdan iki kutu da aynı görünüyor. Müşteri nereden bilsin?'),
  ]),
  chapter('A seal on every box', 'Her kutuya bir mühür', [
    cue('seal', 6,
      'So we close every box with a seal. Only our shop has this stamp.',
      'O zaman her kutuyu mühürleyelim. Bu damga yalnızca bizim dükkânda var.'),
    cue('broken', 7.5,
      'If anyone opens the box, the seal breaks. The caretaker at the door does not let it in.',
      'Biri kutuyu açarsa mühür kırılır. Kapıdaki bina görevlisi onu içeri almaz.'),
    cue('taste', 6.5,
      'And before we sell a new pizza to everyone, a few guests get to test it.',
      'Yeni pizzayı herkese satmadan önce de birkaç müşteri deniyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7.5,
      'For apps, the seal is called code signing. The iPhone checks it before the app may run.',
      'Uygulamalarda bu mührün adı code signing. iPhone, uygulama çalışmadan önce onu kontrol eder.'),
    cue('cert', 6,
      'A certificate says whose stamp it is. Developers get theirs from Apple.',
      'Damganın kime ait olduğunu certificate söyler. Geliştiriciler onu Apple’dan alır.'),
    cue('testflight', 7,
      'With TestFlight, invited testers try the app first. Their reports help to fix it.',
      'TestFlight ile uygulamayı önce davetli testçiler dener. Yazdıkları, hataları düzeltmeye yarar.'),
    cue('review', 7,
      'Then comes the review: Apple looks at the app before it goes into the App Store.',
      'Sonra review gelir: uygulama App Store’a girmeden önce Apple ona bakar.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('taste2', 7,
      'A seal does not say that the pizza is good. A signed app can still have mistakes.',
      'Mühür, pizzanın güzel olduğunu söylemez. İmzalı bir uygulamada da hata olabilir.'),
    cue('recap', 7,
      'Code signing in one line: it shows who made the app, and that nobody changed it.',
      'Tek cümleyle code signing: uygulamayı kimin yaptığını ve kimsenin değiştirmediğini gösterir.'),
  ]),
])
