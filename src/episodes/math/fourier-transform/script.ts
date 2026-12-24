import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `// wave: numbers measured during one second
function strengthOf(tone, wave) {
  let across = 0, up = 0
  wave.forEach((value, i) => {
    const angle = 2 * Math.PI * tone * (i / wave.length)
    across += value * Math.cos(angle)
    up += value * Math.sin(angle)
  })
  return (2 * Math.hypot(across, up)) / wave.length
}
// Programs use a much faster way to do this: the FFT`

export const script = buildScript([
  chapter('What a noise!', 'Bu ne gürültü!', [
    cue('open', 6,
      'Our kitchen is loud today. A microphone draws the noise: one wild line.',
      'Mutfak bugün çok gürültülü. Mikrofon sesi çiziyor: karmakarışık tek bir çizgi.'),
    cue('who', 7,
      'Three machines run at the same time. Which one is so loud? The line does not tell.',
      'Üç makine aynı anda çalışıyor. Bu kadar gürültü yapan hangisi? Çizgiden anlaşılmıyor.'),
  ]),
  chapter('Find the ingredients', 'Malzemeleri bul', [
    cue('alone', 7.5,
      'Alone, each machine makes a calm, even wave: the fridge a slow one, the kettle a fast one.',
      'Tek başına her makine düzgün bir dalga çıkarır: buzdolabı yavaş, çaydanlık hızlı.'),
    cue('sum', 6,
      'The wild line is only these three, added up at every moment.',
      'Karmakarışık çizgi, bu üçünün her an toplanmış hâlinden başka bir şey değil.'),
    cue('back', 8,
      'It also works backwards, like tasting a sauce and finding the ingredients. The mixer is loudest!',
      'Tersi de olur: sosu tadıp içindekileri bulmak gibi. En gürültülü olan mikser!'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 8,
      'This is the Fourier transform. A wave goes in. Out come its tones, and how strong each one is.',
      'Bunun adı Fourier transform, yani Fourier dönüşümü. Bir dalga girer; tonları ve güçleri çıkar.'),
    cue('how', 8.5,
      'It multiplies the wave with a clean tone. If that tone is inside, much is left. If not, it cancels out.',
      'Dalgayı temiz bir tonla çarpar. O ton içindeyse geriye çok şey kalır. Değilse her şey birbirini siler.'),
  ]),
  chapter('Where engineers use it', 'Mühendis bunu nerede kullanır?', [
    cue('use1', 7.5,
      'MP3 and JPEG use a close relative of it. They store less of what we hardly hear or see.',
      'MP3 ve JPEG onun yakın bir akrabasını kullanır. Zor duyduğumuz ya da gördüğümüz şeyleri daha az saklarlar.'),
    cue('use2', 7,
      'To clean a recording, a program sets the bar of the hum to zero and adds up the rest.',
      'Program kaydı temizlemek için uğultunun çubuğunu sıfır yapar, kalanları yeniden toplar.'),
    cue('use3', 7.5,
      'Wi-Fi sends on many tones at once. Your phone uses the Fourier transform to pull them apart.',
      'Wi-Fi aynı anda birçok tonla gönderir. Telefonun onları Fourier transform ile ayırır.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('when', 9,
      'It says which tones are there, but not when. So programs often cut the sound into pieces first.',
      'Hangi tonların olduğunu söyler, ne zaman geldiklerini değil. Bu yüzden programlar sesi çoğu zaman önce kısa parçalara böler.'),
    cue('recap', 6,
      'Fourier transform in one line: take a wild wave apart into clean waves.',
      'Tek cümleyle Fourier transform: karmakarışık bir dalgayı temiz dalgalarına ayır.'),
  ]),
])
