import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `import { expect, test } from 'vitest'
import { priceOf } from './prices'

test('two pizzas cost twice as much as one', () => {
  expect(priceOf({ pizzas: 1 })).toBe(90)
  expect(priceOf({ pizzas: 2 })).toBe(180)
})`

export const script = buildScript([
  chapter('One bad bite', 'Kötü bir ısırık', [
    cue('open', 6.5,
      'A guest takes one bite and pulls a face. This pizza is wrong.',
      'Müşteri bir ısırık alıp yüzünü buruşturuyor. Bu pizzada sorun var.'),
    cue('which', 7,
      'Is it the dough, the sauce, the cheese? Nobody tasted anything before.',
      'Hamur mu, sos mu, peynir mi? Önceden hiçbirinin tadına bakılmadı.'),
  ]),
  chapter('Taste small, then big', 'Önce küçük, sonra büyük', [
    cue('small', 7.5,
      'So taste each small part alone. It takes seconds. The sauce is sour!',
      'O zaman her parçayı tek başına tat. Saniyeler sürer. Sos ekşimiş!'),
    cue('swap', 6.5,
      'Now we know exactly what to replace. The rest can stay.',
      'Artık neyi değiştireceğimizi biliyoruz. Gerisi kalabilir.'),
    cue('pair', 8,
      'Good parts can still fail together. This sauce is tasty, but it soaks the dough.',
      'İyi parçalar da birlikte bozulabilir. Sos lezzetli ama hamuru ıslatıyor.'),
    cue('whole', 7.5,
      'Last, bake one whole pizza and eat it like a guest. Slow, but real.',
      'En son bütün bir pizza pişir ve müşteri gibi ye. Yavaş ama gerçek.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 8,
      'This is testing. The three sizes are called unit, integration and end-to-end.',
      'Bunun adı testing. Üç boyu var: unit, integration ve end-to-end.'),
    cue('many', 8,
      'Have many small ones: 12 take 2 minutes. Have few big ones: 1 takes 15.',
      'Küçükler çok olsun: 12 tanesi 2 dakika. Büyükler az olsun: 1 tanesi 15.'),
    cue('computer', 8,
      'On a computer, a test runs one piece of the app and compares the answer.',
      'Bilgisayarda test, uygulamanın bir parçasını çalıştırır ve cevabı karşılaştırır.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('repeat', 8,
      'A pizza you taste is gone. A computer can run the same test after every change.',
      'Tadına baktığın pizza biter. Bilgisayar aynı testi her değişiklikte çalıştırır.'),
    cue('proof', 8,
      'And all green is not proof. Nobody tested for olive stones, so nobody knew.',
      'Hepsinin yeşil olması kanıt değil. Zeytin çekirdeğini kimse test etmemişti.'),
    cue('recap', 7,
      'Testing in one line: check small parts often, and the whole thing sometimes.',
      'Tek cümleyle testing: küçük parçaları sık, bütünü ara sıra kontrol et.'),
  ]),
])
