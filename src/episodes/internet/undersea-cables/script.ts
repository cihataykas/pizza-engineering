import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `const LIGHT_IN_GLASS = 200_000 // kilometers per second

const oneWay = (kilometers) => (kilometers / LIGHT_IN_GLASS) * 1000

oneWay(8_000)  // 40 ms, from Istanbul to New York
oneWay(17_000) // 85 ms, from London to Sydney

// Real cables are longer, because they go around the land.`

export const script = buildScript([
  chapter('An ocean in between', 'Arada bir okyanus', [
    cue('open', 6.5,
      'A friend in New York wants to see our menu. Between us lies a whole ocean.',
      'New York’taki bir arkadaş menümüzü görmek istiyor. Arada koca bir okyanus var.'),
    cue('sky', 5.5,
      'Does it fly up to a satellite? That is what many people think.',
      'Uyduya mı uçuyor? Birçok kişi böyle sanıyor.'),
    cue('sea', 8,
      'But almost everything between the continents goes under water, through cables on the sea floor.',
      'Ama kıtalar arasında neredeyse her şey suyun altından, deniz dibindeki kablolardan geçer.'),
  ]),
  chapter('A cable on the sea floor', 'Deniz dibinde bir kablo', [
    cue('ship', 6,
      'Special ships lay these cables, slowly, over thousands of kilometers.',
      'Bu kabloları özel gemiler döşer. Yavaş yavaş, binlerce kilometre boyunca.'),
    cue('inside', 8,
      'In the deep sea, a cable is only as thick as a garden hose. Inside is glass, as thin as a hair.',
      'Derin denizde kablo, bahçe hortumu kadar kalındır. İçinde saç teli kadar ince cam var.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 6.5,
      'This glass is called optical fiber. Our menu travels through it as light.',
      'Bu camın adı optical fiber. Menümüz içinden ışık olarak geçer.'),
    cue('boost', 8,
      'On the way, the light gets weaker. So about every 80 kilometers, a repeater makes it strong again.',
      'Işık yolda zayıflar. Bu yüzden yaklaşık her 80 kilometrede bir repeater onu yeniden güçlendirir.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('cold', 7.5,
      'By ship, a pizza would need more than a week. The light needs less than a tenth of a second.',
      'Pizza gemiyle bir haftadan uzun sürede giderdi. Işığa saniyenin onda birinden azı yeter.'),
    cue('cut', 6.5,
      'Anchors and fishing nets damage cables, more than a hundred times a year.',
      'Çapalar ve balık ağları kablolara zarar verir. Yılda yüzden fazla kez.'),
    cue('other', 7.5,
      'You hardly notice. The data takes another cable, until a ship has repaired the broken one.',
      'Sen pek fark etmezsin. Gemi kabloyu onarana kadar veri başka kablodan gider.'),
    cue('recap', 7.5,
      'Undersea cables in one line: between the continents, the internet lies on the sea floor.',
      'Tek cümleyle undersea cables: kıtalar arasında internet, deniz dibinde uzanır.'),
  ]),
])
