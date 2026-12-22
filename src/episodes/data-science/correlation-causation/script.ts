import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `const mean = (list) => list.reduce((a, b) => a + b, 0) / list.length

// 1: both go up together, 0: no connection, -1: one goes up, one goes down
function correlation(a, b) {
  const [ma, mb] = [mean(a), mean(b)]
  let together = 0, spreadA = 0, spreadB = 0
  a.forEach((value, i) => {
    together += (value - ma) * (b[i] - mb)
    spreadA += (value - ma) ** 2
    spreadB += (b[i] - mb) ** 2
  })
  return together / Math.sqrt(spreadA * spreadB)
}

correlation(iceCream, pizza) // 0.99, but it does not say why`

export const script = buildScript([
  chapter('Two things go up', 'İki şey birlikte artıyor', [
    cue('open', 7,
      'Every evening we write down how many ice creams and pizzas we sell.',
      'Her akşam kaç dondurma ve kaç pizza sattığımızı yazıyoruz.'),
    cue('dots', 7.5,
      'Each dot is one evening. On days with more ice cream, we sell more pizza too.',
      'Her nokta bir akşam. Dondurmanın çok satıldığı günlerde pizza da çok satılıyor.'),
    cue('idea', 7,
      'So the owner thinks: if I sell more ice cream, I will sell more pizza!',
      'Dükkân sahibi düşünüyor: Daha çok dondurma satarsam pizza da artar!'),
  ]),
  chapter('A truck full of ice cream', 'Bir kamyon dondurma', [
    cue('truck', 7,
      'A whole truck of ice cream arrives, almost for free. But it is a cold day.',
      'Bir kamyon dondurma geliyor, neredeyse bedava. Ama hava soğuk.'),
    cue('nothing', 7,
      'The ice cream is gone, but we sell hardly any pizza. The plan did not work.',
      'Dondurma bitiyor ama pizza neredeyse hiç satılmıyor. Plan işe yaramadı.'),
    cue('hidden', 7.5,
      'What did we miss? The weather! On warm evenings more people go out, and they buy both.',
      'Neyi gözden kaçırdık? Havayı! Sıcak akşamlarda insanlar dışarı çıkar ve ikisinden de alır.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 8.8,
      'Two things that change together: that is correlation. One thing that makes the other happen: that is causation.',
      'İki şey birlikte değişiyorsa bunun adı correlation. Biri ötekine yol açıyorsa bu causation.'),
    cue('computer', 8,
      'A computer finds correlations in millions of numbers. But the numbers alone do not tell it why.',
      'Bilgisayar milyonlarca sayıda correlation bulur. Ama nedenini sayılar tek başına söylemez.'),
    cue('test', 7,
      'To find out, change one thing on purpose, keep the rest the same, and compare.',
      'Nedeni bulmak için tek bir şeyi bilerek değiştir, gerisini aynı tut ve karşılaştır.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('useful', 7.5,
      'Correlation is still useful. 30 ice creams sold? Then expect about 45 pizzas.',
      'Correlation yine de işe yarar. 30 dondurma mı satıldı? O zaman 45 kadar pizza bekle.'),
    cue('reasons', 7.3,
      'But real life has many reasons at once, and some stay hidden. Sometimes it is just luck.',
      'Gerçek hayatta aynı anda birçok neden vardır, bazıları gizli kalır. Bazen de sadece şanstır.'),
    cue('recap', 8,
      'Correlation and causation in one line: going up together does not prove that one causes the other.',
      'Tek cümleyle correlation ve causation: birlikte artmaları, birinin ötekine yol açtığını kanıtlamaz.'),
  ]),
])
