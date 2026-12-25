import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `# On a Linux router. Everything that leaves gets the address of the house:
iptables -t nat -A POSTROUTING -o eth0 -j MASQUERADE

# Port forwarding: whoever knocks on port 25565 belongs to Mia's computer.
iptables -t nat -A PREROUTING -i eth0 -p tcp --dport 25565 \\
  -j DNAT --to-destination 192.168.1.7`

export const script = buildScript([
  chapter('One house, one address', 'Bir ev, bir adres', [
    cue('open', 6.5,
      'Ada, Leo and Mia live in one house. From the street, it has only one address.',
      'Ada, Leo ve Mia aynı evde yaşıyor. Sokaktan bakınca tek bir adres var.'),
    cue('three', 7.5,
      'All three ask for something. Three boxes come back, all to the same address. Who gets which?',
      'Üçü de bir şey istiyor. Aynı adrese üç kutu geliyor. Hangisi kimin?'),
  ]),
  chapter('A notebook at the door', 'Kapıda bir defter', [
    cue('write', 6.5,
      'The doorkeeper helps. Every order gets the address of the house, and a number.',
      'Kapıdaki görevli yardım ediyor. Her siparişe evin adresini ve bir numara yazıyor.'),
    cue('book', 6,
      'The number goes into the notebook, too: 1 is Ada, 2 is Leo, 3 is Mia.',
      'Numarayı deftere de yazıyor: 1 Ada, 2 Leo, 3 Mia.'),
    cue('back', 6,
      'When a box comes back with number 2, one look is enough. It is for Leo.',
      '2 numaralı kutu gelince deftere bir bakış yetiyor. Bu Leo’nun.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      'This is NAT, network address translation. At home, your router is the doorkeeper.',
      'Bunun adı NAT, yani network address translation. Evde bu görevli, router’ın.'),
    cue('private', 6.5,
      'Inside, every device has a private address. Outside, all of them look like one.',
      'İçeride her cihazın özel bir adresi var. Dışarıdan hepsi tek adres gibi görünür.'),
    cue('ports', 7,
      'The number in the notebook is a port. So one address is enough for the whole house.',
      'Defterdeki numara bir port. Böylece bütün eve tek adres yeter.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('stranger', 6,
      'A box that nobody asked for is not in the notebook. It does not get in.',
      'Kimsenin istemediği kutu defterde yoktur. İçeri giremez.'),
    cue('forward', 7,
      'Do you want to host a game at home? Then you write a line yourself: port forwarding.',
      'Evde bir oyun mu kuracaksın? O zaman satırı kendin yazarsın: port forwarding.'),
    cue('six', 7,
      'With IPv6, every device can have its own address again. Then this trick is not needed.',
      'IPv6 ile her cihazın yine kendi adresi olabilir. O zaman bu numaraya gerek kalmaz.'),
    cue('recap', 6,
      'NAT in one line: many devices inside, one address outside.',
      'Tek cümleyle NAT: içeride çok cihaz, dışarıda tek adres.'),
  ]),
])
