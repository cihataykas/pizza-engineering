import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `import { createReadStream, createWriteStream } from 'node:fs'
import { pipeline } from 'node:stream/promises'
import { createGzip } from 'node:zlib'

// Read, compress and write, one chunk after another
await pipeline(
  createReadStream('orders.txt'),
  createGzip(),
  createWriteStream('orders.txt.gz'),
)`

export const script = buildScript([
  chapter('One giant pot', 'Kocaman bir kazan', [
    cue('open', 6,
      'A hundred guests want soup. The cook makes it all in one giant pot.',
      'Yüz müşteri çorba istiyor. Aşçı hepsini kocaman bir kazanda yapıyor.'),
    cue('wait', 6.5,
      'Nobody gets a bowl until the pot is full to the top. The guests are hungry.',
      'Kazan ağzına kadar dolmadan kimse çorba alamıyor. Müşteriler aç.'),
    cue('heavy', 5.5,
      'And now it is so big and heavy that the waiter cannot lift it.',
      'Üstelik kazan artık o kadar büyük ve ağır ki garson onu kaldıramıyor.'),
  ]),
  chapter('Let it flow', 'Bırak aksın', [
    cue('pipe', 7.5,
      'Let us use a small pot and a pipe. The soup flows to the table while it is being made.',
      'Küçük bir tencere ve bir boru kullanalım. Çorba yapılırken bir yandan masaya aksın.'),
    cue('first', 6.5,
      'The first guest is already eating while the cook still cooks for the last one.',
      'Aşçı sonuncusu için hâlâ pişirirken ilk müşteri çoktan yemeye başladı.'),
    cue('parsley', 6.5,
      'On the way we can even add parsley. The soup does not have to stop for it.',
      'Yolda maydanoz bile ekleyebiliriz. Bunun için çorbanın durması gerekmez.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      'This is a stream. The data comes in small pieces, called chunks, one after another.',
      'Bunun adı stream. Veri, chunk denen küçük parçalar hâlinde art arda gelir.'),
    cue('memory', 7,
      'So a program can read a 10 gigabyte file and hold only a small part of it in memory.',
      'Böylece bir program 10 gigabaytlık dosyayı okurken bellekte yalnızca küçük bir parçasını tutar.'),
    cue('pipeline', 7.5,
      'You can join streams with pipeline: read, compress, save. That is our pipe with parsley.',
      'Stream’leri pipeline ile birleştirebilirsin: oku, sıkıştır, kaydet. Bizim maydanozlu boru gibi.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('cut', 6.5,
      'Soup has no words, but a text does. A chunk can end in the middle of a word.',
      'Çorbada kelime yoktur ama metinde vardır. Bir chunk, kelimenin tam ortasında bitebilir.'),
    cue('recap', 6,
      'Streams in one line: use the first piece before the last one is there.',
      'Tek cümleyle stream: son parça gelmeden ilkini kullanmaya başla.'),
  ]),
])
