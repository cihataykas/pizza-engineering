import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `<FlashList
  data={pizzas}
  renderItem={({ item }) => (
    <Plate name={item.name} photo={item.photo} />
  )}
/>`

export const script = buildScript([
  chapter('A thousand plates', 'Bin tabak', [
    cue('open', 6,
      'The truck wants to show one thousand pizzas, one after another.',
      'Kamyon bin çeşit pizzayı sırayla göstermek istiyor.'),
    cue('plates', 6,
      'One plate for each pizza? A thousand plates will never fit in here.',
      'Her pizzaya bir tabak mı? Bin tabak buraya asla sığmaz.'),
    cue('waste', 5,
      'And look: only four plates can be seen at a time.',
      'Üstelik bak: aynı anda yalnızca dört tabak görünüyor.'),
  ]),
  chapter('Use the same plates again', 'Aynı tabakları yeniden kullan', [
    cue('six', 6,
      'So we take only six plates. Four to show, and two spare ones.',
      'O zaman yalnızca altı tabak alalım. Dördü görünsün, ikisi yedek kalsın.'),
    cue('loop', 7,
      'When plate A leaves at the top, it comes back at the bottom with a new pizza.',
      'A tabağı üstten çıkınca alttan geri geliyor. Üstünde yeni bir pizza var.'),
    cue('many', 8,
      'The guest scrolls and scrolls. The pizzas change, but it is always the same six plates.',
      'Müşteri kaydırdıkça pizzalar değişiyor. Tabaklar ise hep aynı altı tabak.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      'This is called view recycling. A view is one piece of the screen, like our plate.',
      'Buna view recycling denir. View, ekrandaki bir parçadır. Tıpkı tabağımız gibi.'),
    cue('why', 7,
      'Making a new view is slow. Changing the text and the photo on it is fast.',
      'Yeni bir view yapmak yavaştır. Üstündeki yazıyı ve fotoğrafı değiştirmek hızlıdır.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('dirty', 7,
      'You wash a real plate. A recycled view keeps its old state until you change it.',
      'Gerçek tabağı yıkarsın. Yeniden kullanılan view ise sen değiştirene kadar eski hâlini taşır.'),
    cue('reset', 7,
      'So always set everything again, or pizza 7 may show the heart of pizza 1.',
      'Bu yüzden her şeyi yeniden ayarla. Yoksa pizza 1’in kalbi pizza 7’de görünebilir.'),
    cue('recap', 7,
      'View recycling in one line: a few plates are enough for a very long menu.',
      'Tek cümleyle view recycling: çok uzun bir menüye birkaç tabak yeter.'),
  ]),
])
