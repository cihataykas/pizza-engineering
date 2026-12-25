import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `const SIZE = 1460 // bytes of content that fit into a usual packet

function* packets(photo, to) {
  for (let start = 0; start < photo.length; start += SIZE) {
    yield { to, start, content: photo.subarray(start, start + SIZE) }
  }
}

// A photo of 3,000,000 bytes becomes 2,055 packets.`

export const script = buildScript([
  chapter('Too big for one trip', 'Tek sefere sığmıyor', [
    cue('open', 5.5,
      'A party wants one giant pizza. It does not fit on any scooter.',
      'Bir parti dev bir pizza istiyor. Hiçbir scooter’a sığmıyor.'),
    cue('cut', 6,
      'So the cook cuts it into six pieces. Every piece gets its own box.',
      'Aşçı onu altı parçaya bölüyor. Her parça kendi kutusuna giriyor.'),
    cue('label', 6,
      'On every box it says where it goes, where it comes from, and its number.',
      'Her kutunun üstünde nereye gittiği, nereden geldiği ve numarası yazıyor.'),
  ]),
  chapter('Everyone on their own way', 'Herkes kendi yolundan', [
    cue('ways', 5.5,
      'One road is full? Then the next box simply takes another road.',
      'Bir yol dolu mu? Sıradaki kutu başka yoldan gidiyor.'),
    cue('order', 6.5,
      'They arrive all mixed up. No problem: the numbers put them back in order.',
      'Kutular karışık sırayla varıyor. Sorun değil: numaralar onları yeniden diziyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7.5,
      'On the internet, such a box is called a packet. Every song and every message travels in them.',
      'İnternette böyle bir kutunun adı packet. Her şarkı ve her mesaj bunlarla yolculuk eder.'),
    cue('size', 7.5,
      'One packet usually holds about 1,500 bytes. A photo needs around 2,000 packets.',
      'Bir packet genelde 1.500 byte kadar taşır. Bir fotoğrafa 2.000 kadar packet gerekir.'),
    cue('share', 7,
      'And because all boxes are small, many people can use the same road at the same time.',
      'Kutular küçük olduğu için aynı yolu aynı anda birçok kişi kullanabilir.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('copy', 7.5,
      'A lost pizza is gone. A lost packet is no drama: the sender still has it and sends it again.',
      'Kaybolan pizza gitti demektir. Packet kaybolursa dert değil: gönderen aynısını yine yollar.'),
    cue('alone', 7,
      'And the road does not know which boxes belong together. Only the two ends know that.',
      'Yol, hangi kutuların bir bütün olduğunu bilmez. Bunu yalnızca iki uç bilir.'),
    cue('recap', 6,
      'Packet in one line: a small box of data with an address on it.',
      'Tek cümleyle packet: üstünde adres yazan küçük bir veri kutusu.'),
  ]),
])
