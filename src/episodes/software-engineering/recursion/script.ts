import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `interface Folder { files: string[]; folders: Folder[] }

function countFiles(folder: Folder): number {
  let total = folder.files.length

  // The same job, on something smaller.
  // A folder with no folders inside stops here: that is the base case.
  for (const inside of folder.folders) {
    total += countFiles(inside)
  }
  return total
}`

export const script = buildScript([
  chapter('A box in a box', 'Kutu içinde kutu', [
    cue('open', 6,
      'A present for the owner! How many boxes are in it?',
      'Dükkân sahibine hediye gelmiş! İçinde kaç kutu var?'),
    cue('inside', 6,
      'They open it. Inside there is a smaller box. And another one in that.',
      'Kutuyu açıyor. İçinden daha küçük bir kutu çıkıyor. Onun içinden de bir tane.'),
    cue('same', 7,
      'The job never changes. Only the box gets smaller: open it and look inside.',
      'Yapılacak iş hiç değişmiyor, yalnızca kutu küçülüyor: aç ve içine bak.'),
  ]),
  chapter('Knowing when to stop', 'Nerede duracağını bilmek', [
    cue('stop', 7,
      'The last box has a coin in it and no more boxes. So here we stop.',
      'Son kutuda bir altın var, başka kutu yok. Demek ki burada duruyoruz.'),
    cue('back', 9,
      'Now the answer travels back. The last box says one. Each bigger box adds one. Four!',
      'Şimdi cevap geri dönüyor. Son kutu “bir” diyor. Her büyük kutu bir ekliyor. Dört!'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      'This is called recursion: a job that uses a smaller copy of itself.',
      'Bunun adı recursion: bir işin, kendisinin küçüğünü kullanması.'),
    cue('base', 6,
      'And the rule that says “stop here” is called the base case.',
      '“Burada dur” diyen kuralın adı da base case.'),
    cue('folders', 9,
      'Computers do this with folders. To count the files, count each folder inside in the same way.',
      'Bilgisayar bunu klasörlerde yapar. Dosyaları saymak için içteki her klasörü aynı yolla sayar.'),
  ]),
  chapter('Without a stop', 'Durmazsa ne olur?', [
    cue('endless', 8,
      'With no stop rule, it never ends. The computer must remember every open box.',
      'Dur kuralı yoksa iş hiç bitmez. Bilgisayar açık kalan her kutuyu aklında tutar.'),
    cue('overflow', 7,
      'Soon that memory is full and the program crashes. This is a stack overflow.',
      'Sonunda hafıza dolar ve program çöker. Bunun adı stack overflow.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('limits', 8,
      'Real boxes must get smaller, so they always end. In a program, you must write the stop yourself.',
      'Gerçek kutular küçüldüğü için mutlaka biter. Programda ise dur kuralını sen yazarsın.'),
    cue('recap', 7,
      'Recursion in one line: do the same on something smaller, and know when to stop.',
      'Tek cümleyle recursion: aynı işi daha küçüğüne yap, nerede duracağını bil.'),
  ]),
])
