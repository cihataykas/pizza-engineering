import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `// sauces/tomato.js: our own module
export const tomato = (liters) => \`\${liters} l of tomato sauce\`

// shop.js
import { readFile } from 'node:fs/promises' // comes with Node.js
import express from 'express'               // a package from npm
import { tomato } from './sauces/tomato.js' // our own file

// package.json says which versions are fine:
// "dependencies": { "express": "^5.1.0" }`

export const script = buildScript([
  chapter('Every sauce by hand', 'Her sosu elde yapmak', [
    cue('open', 6,
      'The owner wants to make every sauce alone: tomato, pesto, mayonnaise.',
      'Dükkân sahibi bütün sosları kendisi yapmak istiyor: domates, pesto, mayonez.'),
    cue('slow', 6,
      'It is evening. The pesto is not finished, and nobody has made a pizza.',
      'Akşam oldu. Pesto hâlâ bitmedi ve kimse tek bir pizza bile yapmadı.'),
    cue('market', 6,
      'But there is a market, and a good pesto that many kitchens already use.',
      'Oysa bir pazar var, orada da birçok mutfağın kullandığı güzel bir pesto.'),
  ]),
  chapter('Jars and parcels', 'Kavanozlar ve koliler', [
    cue('jars', 6,
      'Let us keep each sauce of our own in its own jar, with a name on it.',
      'Kendi soslarımızın her birini ayrı bir kavanoza koyalım, üstüne de adını yazalım.'),
    cue('parcel', 6.5,
      'We order one pesto. Three parcels come, because pesto needs oil and nuts.',
      'Bir pesto sipariş ediyoruz. Üç koli geliyor, çünkü pestoya yağ ve fıstık da lazım.'),
    cue('list', 6.5,
      'We write down exactly what came. So the next order brings the same again.',
      'Tam olarak ne geldiğini yazıyoruz. Böylece bir dahaki sipariş aynısını getirir.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('module', 6,
      'A jar is a module: a file that shares only what it wants to share.',
      'Kavanoz bir module’dür: yalnızca istediğini paylaşan bir dosya.'),
    cue('package', 7.5,
      'A parcel is a package. npm brings it, together with its dependencies: the packages it needs.',
      'Koli bir package’dır. npm onu, dependency’leriyle yani ihtiyaç duyduğu paketlerle birlikte getirir.'),
    cue('range', 7.5,
      'You may ask for a range, like any version 2. The lock file keeps the exact one.',
      'Bir aralık isteyebilirsin, örneğin herhangi bir 2 sürümü. Lock file tam olarak hangisi geldiyse onu tutar.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('trust', 7,
      'A jar of pesto cannot open your till. A package can do whatever your own code can do.',
      'Bir kavanoz pesto kasanı açamaz. Bir paket ise senin kodunun yapabildiği her şeyi yapabilir.'),
    cue('recap', 7,
      'Modules and npm in one line: small parts with names, your own or carefully chosen.',
      'Tek cümleyle module ve npm: adı olan küçük parçalar, ya kendinin ya da özenle seçtiğin.'),
  ]),
])
