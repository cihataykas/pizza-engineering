import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `app.get('/napoli.jpg', (req, res) => {
  // One day, in seconds
  res.set('Cache-Control', 'public, max-age=86400')
  res.sendFile(photo)
})`

export const script = buildScript([
  chapter('One kitchen, far away', 'Uzakta tek mutfak', [
    cue('open', 6,
      'Our only kitchen is in Naples, but guests order from all over the world.',
      'Tek mutfağımız Napoli’de. Ama dünyanın her yerinden sipariş geliyor.'),
    cue('far', 7,
      'A slice for Tokyo has a very long way to go. The guest waits and waits.',
      'Tokyo’ya giden dilimin yolu çok uzun. Müşteri bekledikçe bekliyor.'),
  ]),
  chapter('A cabinet in every city', 'Her şehre bir dolap', [
    cue('case', 7,
      'So we put a small cabinet for slices in every big city.',
      'Biz de her büyük şehre küçük bir dilim dolabı koyuyoruz.'),
    cue('first', 8,
      'The first guest still waits. The slice comes from Naples, and a copy stays here.',
      'İlk müşteri yine bekliyor. Dilim Napoli’den geliyor, bir kopyası burada kalıyor.'),
    cue('next', 7,
      'Everyone after that gets a slice from around the corner.',
      'Sonraki herkes dilimini hemen köşe başından alıyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 9,
      'This is a CDN, a content delivery network: copies of your files, close to people.',
      'Bunun adı CDN, yani content delivery network: dosyalarının insanlara yakın kopyaları.'),
    cue('what', 8,
      'It is best for things that are the same for everyone, like pictures and videos.',
      'En çok, herkes için aynı olan şeylere yarar: resimler ve videolar gibi.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('own', 8,
      'But my order is not your order. That still has to come from the kitchen.',
      'Ama benim siparişim seninki değil. O yine mutfaktan gelmek zorunda.'),
    cue('purge', 9,
      'And a wrong picture is wrong in every city. Then you clear the copies everywhere.',
      'Yanlış bir resim de her şehirde yanlıştır. O zaman kopyaları her yerden silersin.'),
    cue('recap', 6,
      'CDN in one line: keep copies near the people who want them.',
      'Tek cümleyle CDN: kopyaları isteyenlerin yakınında tut.'),
  ]),
])
