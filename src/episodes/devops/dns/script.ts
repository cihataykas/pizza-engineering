import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `$ dig +short napoli.example
203.0.113.7

# The record behind it:
# name            seconds      address
napoli.example.   300    IN A  203.0.113.7`

export const script = buildScript([
  chapter('A name is not a place', 'Ad, adres değildir', [
    cue('open', 6,
      'You want to eat at Pizza Napoli. You know only its name.',
      'Pizza Napoli’de yemek istiyorsun. Ama yalnızca adını biliyorsun.'),
    cue('need', 6,
      'A taxi cannot drive to a name. It needs an address.',
      'Taksi bir ada gidemez. Ona bir adres lazım.'),
  ]),
  chapter('Ask the information desk', 'Danışmaya sor', [
    cue('ask', 7,
      'So you ask the information desk. The answer is in its book: 12 Oven Street.',
      'Sen de danışmaya soruyorsun. Cevap defterinde yazıyor: Fırın Sokak 12.'),
    cue('go', 6,
      'You write it on a note, and the taxi takes you there.',
      'Adresi bir kâğıda yazıyorsun, taksi seni oraya götürüyor.'),
    cue('again', 7,
      'Next time you do not have to ask. You just look at your note.',
      'Bir dahaki sefere sormana gerek yok. Kâğıdına bakman yeter.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 8,
      'On the internet this desk is called DNS. It turns a name into an IP address.',
      'İnternette bu danışmanın adı DNS. Bir adı IP adresine çevirir.'),
    cue('chain', 8,
      'One desk does not know every name. It asks others, step by step, until one knows.',
      'Tek bir danışma her adı bilemez. Bilen birini bulana kadar adım adım sorar.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('move', 8,
      'When the shop moves, people with an old note still go to the old street.',
      'Dükkân taşınınca, elinde eski kâğıt olanlar hâlâ eski sokağa gider.'),
    cue('ttl', 8,
      'So notes have a time limit, called TTL. Make it short before you move.',
      'Bu yüzden kâğıtların bir süresi var: TTL. Taşınmadan önce onu kısalt.'),
    cue('many', 8,
      'A shop has one address. One name on the internet can point to many servers.',
      'Bir dükkânın tek adresi olur. İnternette ise bir ad birçok sunucuyu gösterebilir.'),
    cue('recap', 6,
      'DNS in one line: the address book of the internet.',
      'Tek cümleyle DNS: internetin adres defteri.'),
  ]),
])
