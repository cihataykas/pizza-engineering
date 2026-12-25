import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `$ traceroute -n pizza.example

 1  192.168.1.1      1 ms    # your router at home
 2  198.51.100.1     6 ms    # your internet provider
 3  198.51.100.62   11 ms
 4  192.0.2.17      24 ms    # another network
 5  192.0.2.90      25 ms
 6  203.0.113.7     27 ms    # pizza.example`

export const script = buildScript([
  chapter('Nobody knows the whole way', 'Bütün yolu bilen yok', [
    cue('open', 5.5,
      'This box has a long way to go. And no driver knows all of it.',
      'Bu kutunun yolu uzun. Ve hiçbir sürücü yolun tamamını bilmiyor.'),
    cue('ask', 7,
      'That is fine. At every crossing, someone reads the address and points: this way.',
      'Sorun değil. Her kavşakta biri adresi okuyup gösteriyor: buradan.'),
  ]),
  chapter('Only the next step', 'Yalnızca bir sonraki adım', [
    cue('table', 7,
      'They do not know the whole way either. A small table says only which road comes next.',
      'Onlar da yolun tamamını bilmiyor. Küçük bir tablo yalnızca sıradaki yolu söylüyor.'),
    cue('hop', 7.5,
      'The next crossing does the same, and the next one too. So the box comes closer and closer.',
      'Sonraki kavşak da, ondan sonraki de aynısını yapıyor. Kutu gittikçe yaklaşıyor.'),
    cue('broken', 6,
      'Is a road closed? Then the tables change, and the box takes another way.',
      'Yol kapalı mı? Tablolar değişiyor ve kutu başka yoldan gidiyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      'On the internet, the crossings are routers. Every step from one to the next is a hop.',
      'İnternette bu kavşakların adı router. Birinden diğerine her adım bir hop.'),
    cue('bgp', 8.5,
      'The internet is made of more than 70,000 networks. With BGP, they tell each other whom they can reach.',
      'İnternet 70.000’den fazla ağdan oluşur. Ağlar kime ulaşabildiklerini birbirine BGP ile anlatır.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('money', 7.5,
      'A driver takes the shortest way. Between networks, it is often the way that costs them less.',
      'Sürücü en kısa yolu seçer. Ağlar arasında ise çoğu zaman daha ucuz yol seçilir.'),
    cue('trust', 9,
      'And neighbors mostly believe each other. In 2008, one wrong message took YouTube offline for about two hours.',
      'Ağlar komşusuna çoğunlukla inanır. 2008’de tek bir yanlış mesaj YouTube’u iki saat kadar kapattı.'),
    cue('recap', 6.5,
      'Routing in one line: everyone knows only the next step, and that is enough.',
      'Tek cümleyle routing: herkes yalnızca sıradaki adımı bilir ve bu yeter.'),
  ]),
])
