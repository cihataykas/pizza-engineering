import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `{guests.map((guest) => (
  // Not the place in the line, but the guest.
  <Order key={guest.id} guest={guest} />
))}`

export const script = buildScript([
  chapter('Known by their place', 'Yerinden tanımak', [
    cue('open', 6,
      'Three guests wait in line. Above each one hangs a note with their wish.',
      'Üç müşteri sırada bekliyor. Her birinin üstünde isteği yazılı bir not asılı.'),
    cue('place', 5,
      'We know the notes by their place: first, second, third.',
      'Notları yerinden tanıyoruz: birinci, ikinci, üçüncü.'),
    cue('jump', 6.5,
      'A new guest comes in at the front. Now everyone stands one place further.',
      'Sıranın başına yeni bir müşteri geliyor. Herkes bir adım kayıyor.'),
    cue('wrong', 6,
      'But the notes did not move. Now all of them hang above the wrong guest.',
      'Ama notlar yerinde kaldı. Artık hepsi yanlış müşterinin üstünde.'),
  ]),
  chapter('Known by their name', 'Adından tanımak', [
    cue('tag', 7,
      'Let us start again. Each guest gets a name tag, and the same name goes on the note.',
      'Baştan alalım. Her müşteriye bir isim etiketi verelim, aynı ismi notuna da yazalım.'),
    cue('again', 7,
      'The new guest comes to the front again. This time every note follows its guest.',
      'Yeni müşteri yine başa geçiyor. Bu kez her not kendi müşterisini takip ediyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      'In a React list, this name tag is called a key. It tells React which item is which.',
      'React listelerinde bu isim etiketine key denir. React hangisinin hangisi olduğunu ondan anlar.'),
    cue('index', 6.5,
      'If you use the place in the line as the key, the old mistake comes back.',
      'Key olarak sıra numarasını kullanırsan eski hata geri gelir.'),
    cue('random', 7.5,
      'A new random key every time is bad too. React thinks everyone is new, and starts over.',
      'Her seferinde rastgele key vermek de kötüdür. React herkesi yeni sanır ve baştan başlar.'),
    cue('good', 7,
      'A good key belongs to the thing itself and never changes, like an order number.',
      'İyi bir key o şeye aittir ve hiç değişmez. Sipariş numarası gibi.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('scope', 6,
      'People may share a name. In one list, two keys must never be the same.',
      'İki insanın adı aynı olabilir. Ama aynı listede iki key asla aynı olamaz.'),
    cue('recap', 6,
      'Keys in one line: know things by who they are, not by where they stand.',
      'Tek cümleyle key: bir şeyi durduğu yerden değil, kendi adından tanı.'),
  ]),
])
