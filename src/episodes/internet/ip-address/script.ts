import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `import { BlockList } from 'node:net'

const street = new BlockList()
street.addSubnet('203.0.113.0', 24) // the first three numbers

street.check('203.0.113.7')  // true, it is in this network
street.check('198.51.100.7') // false, somewhere else`

export const script = buildScript([
  chapter('A box for Ada', 'Ada’ya bir kutu', [
    cue('open', 5.5,
      'This box is for Ada. But which Ada? There are many in the world.',
      'Bu kutu Ada’ya gidecek. Ama hangi Ada’ya? Dünyada çok Ada var.'),
    cue('need', 6.5,
      'A name is not enough. The house needs an address that no other house has.',
      'İsim yetmez. Evin, başka hiçbir evde olmayan bir adresi olmalı.'),
  ]),
  chapter('From big to small', 'Büyükten küçüğe', [
    cue('parts', 6,
      'A good address goes from big to small: country, city, street, house.',
      'İyi bir adres büyükten küçüğe gider: ülke, şehir, sokak, ev.'),
    cue('sort', 7,
      'Far away, only the first part matters. The house number matters at the very end.',
      'Uzaktayken yalnızca ilk kısım önemlidir. Kapı numarası en sonda lazım olur.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 6.5,
      'On the internet, this is the IP address: four numbers, each from 0 to 255.',
      'İnternette bunun adı IP adresi: her biri 0 ile 255 arasında dört sayı.'),
    cue('prefix', 7,
      'Here the first three numbers are the street, the network. The last one is the house.',
      'Burada ilk üç sayı sokağı, yani ağı gösterir. Son sayı ise evi.'),
    cue('count', 6.5,
      'That makes about 4 billion addresses. It sounded like plenty, but they ran out.',
      'Bu, yaklaşık 4 milyar adres eder. Çok gibi görünüyordu ama bitti.'),
    cue('six', 8,
      'So there is a longer kind, IPv6. It has more addresses than there are grains of sand on Earth.',
      'Bu yüzden daha uzunu var: IPv6. Dünyadaki kum tanelerinden daha çok adresi var.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('move', 6.5,
      'A house keeps its address. Your phone gets a new one in every network it joins.',
      'Evin adresi değişmez. Telefonun ise girdiği her ağda yeni bir adres alır.'),
    cue('who', 5,
      'And it shows which network you are in, but not your name.',
      'Bu adres hangi ağda olduğunu gösterir ama adını söylemez.'),
    cue('recap', 6,
      'IP address in one line: the number that tells packets where to go.',
      'Tek cümleyle IP adresi: packet’lara nereye gideceklerini söyleyen sayı.'),
  ]),
])
