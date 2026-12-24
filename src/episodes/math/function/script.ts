import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `// Pure: the same in, the same out.
const dough = (pizzas) => 250 * pizzas
dough(4) // 1000, today and next year

// Not pure: it also looks at the clock.
const greeting = (name) => {
  const hour = new Date().getHours()
  return hour < 12 ? \`Good morning, \${name}\` : \`Hello, \${name}\`
}`

export const script = buildScript([
  chapter('The cook with moods', 'Bir gün öyle, bir gün böyle', [
    cue('open', 7.5,
      'Dough for 4 pizzas, please! On Monday the cook makes 900 grams, on Tuesday 1,200.',
      '4 pizzalık hamur lütfen! Aşçı pazartesi 900 gram yapıyor, salı günü 1.200.'),
    cue('plan', 7,
      'Nobody can plan like that. One day there is too little dough, the next day too much.',
      'Böyle plan yapılmaz. Bir gün hamur yetmiyor, ertesi gün artıyor.'),
  ]),
  chapter('The dough machine', 'Hamur makinesi', [
    cue('machine', 8,
      'The dough machine follows one rule: 250 grams for each pizza. 4 goes in, 1,000 comes out.',
      'Hamur makinesinin tek kuralı var: her pizzaya 250 gram. 4 giriyor, 1.000 çıkıyor.'),
    cue('again', 7,
      'In the morning, at night, on a bad day: 4 goes in, and 1,000 comes out. Every time.',
      'Sabah, gece, kötü bir günde: 4 giriyor ve 1.000 çıkıyor. Her seferinde.'),
    cue('others', 7,
      'Another number in, another number out. We can know it before we press the button.',
      'Başka sayı girince başka sayı çıkar. Düğmeye basmadan önce bile bilebiliriz.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7.5,
      'This is called a function: one thing goes in, one comes out, and a rule stands in between.',
      'Buna function, yani fonksiyon denir: bir şey girer, bir şey çıkar, arada bir kural vardır.'),
    cue('write', 6.5,
      'It is written like this: y = f(x). x goes in, f is the rule, and y comes out.',
      'Şöyle yazılır: y = f(x). x girer, f kuraldır, y çıkar.'),
  ]),
  chapter('Where engineers use it', 'Mühendis bunu nerede kullanır?', [
    cue('use1', 8,
      'The same in gives the same out, so a program can keep the answer in a cache and save the work.',
      'Aynı şey girince aynı şey çıkar. Program cevabı cache’te saklar ve işi tekrar yapmaz.'),
    cue('use2', 7.5,
      'A test uses it too: put in 4, and look for 1,000. If something else comes out, it is red.',
      'Test de bunu kullanır: 4 ver, 1.000 bekle. Başka bir şey çıkarsa kırmızı yanar.'),
    cue('use3', 7.5,
      'A photo filter is a function for one dot: color in, new color out. It runs for every dot.',
      'Fotoğraf filtresi tek bir nokta için bir fonksiyondur: renk girer, yeni renk çıkar. Her noktada çalışır.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('clock', 8.5,
      'In code, a function may also look at the clock and answer differently. One without such tricks is pure.',
      'Kodda bir fonksiyon saate de bakıp farklı cevap verebilir. Böyle şeyler yapmayana pure denir.'),
    cue('recap', 5,
      'Function in one line: the same in, the same out.',
      'Tek cümleyle function: aynı şey girer, aynı şey çıkar.'),
  ]),
])
