import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `// vite.config.ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({ plugins: [react()] })

// npx vite         opens at once, for you while you work
// npx vite build   packs everything into dist/, for your guests`

export const script = buildScript([
  chapter('300 small jars', '300 küçük kavanoz', [
    cue('open', 8.5,
      'Our menu is made of 300 small parts, each in its own jar. If we fetch them one by one, that is 300 trips.',
      'Menümüz 300 küçük parçadan oluşuyor, her biri kendi kavanozunda. Tek tek getirirsek 300 sefer eder.'),
    cue('pack', 9,
      'So before we open, a packer puts them into a few boxes. Jars that nobody uses stay behind.',
      'Bu yüzden açılmadan önce bir paketçi hepsini birkaç kutuya koyuyor. Kimsenin kullanmadığı kavanozlar geride kalıyor.'),
  ]),
  chapter('Two packers', 'İki paketçi', [
    cue('first', 9.5,
      'While we are still trying things out, there are two ways. The first packer packs everything, and then opens the door.',
      'Daha deneme yaparken iki yol var. İlk paketçi her şeyi paketliyor, kapıyı ondan sonra açıyor.'),
    cue('second', 7.5,
      'The second one opens the door at once, and brings only the jars that somebody asks for.',
      'İkincisi kapıyı hemen açıyor ve yalnızca istenen kavanozları getiriyor.'),
    cue('change', 8,
      'You change one recipe? The first one packs that box again. The second one swaps a single jar.',
      'Bir tarifi mi değiştirdin? İlki o kutuyu yeniden paketliyor. İkincisi tek bir kavanozu değiştiriyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 6.5,
      'A packer is called a bundler. The first one is Webpack, the second one is Vite.',
      'Paketçinin adı bundler. İlki Webpack, ikincisi Vite.'),
    cue('why', 9.5,
      'When Webpack was born in 2012, browsers could not load modules on their own. Today they can, and Vite uses that.',
      'Webpack 2012’de doğduğunda tarayıcılar module’leri kendileri yükleyemiyordu. Bugün yükleyebiliyor, Vite da bundan yararlanıyor.'),
    cue('live', 8,
      'But for your real guests, Vite packs everything, too. Over the internet, 300 trips would be slow.',
      'Ama gerçek müşteriler için Vite da her şeyi paketler. İnternette 300 sefer yavaş olurdu.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('choose', 10,
      'Which one? New projects often start with Vite, because there is little to set up. Many big, older ones run well with Webpack.',
      'Hangisi? Yeni projeler çoğunlukla Vite ile başlar, çünkü ayarı azdır. Büyük ve eski birçok proje ise Webpack ile gayet iyi çalışır.'),
    cue('tools', 7.5,
      'These tools change every year. The idea stays: small jars for us, a few boxes for the guests.',
      'Bu araçlar her yıl değişir. Fikir aynı kalır: bize küçük kavanozlar, müşteriye birkaç kutu.'),
    cue('recap', 7.5,
      'In one line: Webpack packs and then opens, Vite opens first, and both pack for the guests.',
      'Tek cümleyle: Webpack paketleyip açar, Vite önce açar, müşteri için ikisi de paketler.'),
  ]),
])
