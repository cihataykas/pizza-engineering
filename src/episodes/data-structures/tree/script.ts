import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `const menu = {
  name: 'Menu',
  children: [
    { name: 'Pizza', children: [{ name: 'Funghi', children: [] }] },
    { name: 'Drinks', children: [{ name: 'Lemonade', children: [] }] },
  ],
}

function show(item, depth = 0) {
  console.log('  '.repeat(depth) + item.name)
  for (const child of item.children) show(child, depth + 1)
}

show(menu)`

export const script = buildScript([
  chapter('A menu in a mess', 'Karışık menü', [
    cue('open', 5.5,
      'Our menu is one long list, and everything in it is mixed up.',
      'Menümüz tek bir uzun liste ve içinde her şey karışık.'),
    cue('want', 6,
      'A guest wants a lemonade, and reads line after line: pizza, cake, tea.',
      'Müşteri limonata istiyor ve satır satır okuyor: pizza, kek, çay.'),
    cue('slow', 5,
      'It is the very last line. Seven looks for one lemonade.',
      'En son satırda çıkıyor. Tek bir limonata için yedi bakış.'),
  ]),
  chapter('Signs that hang from signs', 'Tabelaya asılı tabelalar', [
    cue('root', 6,
      'So we hang up signs. At the very top there is only one: the menu.',
      'O zaman tabelalar asalım. En tepede yalnızca bir tane var: menü.'),
    cue('groups', 7.5,
      'Pizza, drinks and sweets hang from it. And from each of those hangs what belongs to it.',
      'Ona pizza, içecek ve tatlı asılı. Bunların her birine de ona ait olanlar asılı.'),
    cue('path', 7.5,
      'Now the guest goes down: menu, drinks, lemonade. Three signs, and the rest is skipped.',
      'Müşteri şimdi aşağı iniyor: menü, içecek, limonata. Üç tabela yetiyor, gerisine bakmıyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 8,
      'This is called a tree. It grows down: the root is at the top, and the leaves are at the ends.',
      'Bunun adı tree, yani ağaç. Aşağı doğru büyür: kökü, yani root en üstte, yaprakları, yani leaf’ler uçlarda.'),
    cue('parent', 7.5,
      'Everything below the root hangs from exactly one parent. A parent can have many children.',
      'Root’un altındaki her şey tek bir parent’a asılıdır. Bir parent’ın birçok child’ı olabilir.'),
    cue('use', 6.5,
      'Folders on a computer are a tree. A web page is one too: boxes inside boxes.',
      'Bilgisayardaki klasörler bir tree’dir. Web sayfası da öyle: kutu içinde kutular.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('two', 8.5,
      'Affogato is coffee with ice cream: a drink and a sweet. Hang it from both, and it is no tree anymore.',
      'Affogato dondurmalı kahvedir: hem içecek hem tatlı. İkisine birden asarsan bu artık bir tree değildir.'),
    cue('recap', 7,
      'Tree in one line: one beginning, and everything else hangs from exactly one thing.',
      'Tek cümleyle tree: tek bir başlangıç var, geri kalan her şey tek bir şeye asılı.'),
  ]),
])
