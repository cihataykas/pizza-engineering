import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `import { createSocket } from 'node:dgram'

const socket = createSocket('udp4')

// No connection, no answer. One small packet, 50 times a second.
setInterval(() => socket.send(nextSound(), 5004, 'leo.example'), 20)`

export const script = buildScript([
  chapter('A slice every second', 'Her saniye bir dilim', [
    cue('open', 6.5,
      'At the street festival, the cook throws a free slice to Leo every second.',
      'Sokak festivalinde aşçı Leo’ya her saniye bedava bir dilim atıyor.'),
    cue('fall', 6,
      'One slice falls down. Should we stop the show and throw that one again?',
      'Bir dilim yere düşüyor. Gösteriyi durdurup onu yeniden mi atalım?'),
  ]),
  chapter('The show goes on', 'Gösteri sürüyor', [
    cue('stop', 7.5,
      'If we stop for every lost slice, all the others come late, and Leo stands there with nothing.',
      'Her kayıp dilim için dursak, ötekiler hep gecikir. Leo da eli boş kalır.'),
    cue('on', 6.5,
      'So we just go on. One slice is missing, but the next one is already in the air.',
      'Biz de devam ediyoruz. Bir dilim eksik ama sonraki çoktan havada.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 6,
      'On the internet, this is UDP. It sends, and does not wait for an answer.',
      'İnternette bunun adı UDP. Gönderir ve cevap beklemez.'),
    cue('small', 6,
      'No hello, no counting, no sending again. That makes it small and simple.',
      'Selam yok, saymak yok, yeniden göndermek yok. Bu yüzden küçük ve basit.'),
    cue('where', 7,
      'Video calls and fast games use it. A picture from two seconds ago helps nobody.',
      'Görüntülü aramalar ve hızlı oyunlar onu kullanır. İki saniye önceki görüntü işe yaramaz.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('faster', 6.5,
      'But UDP is not a faster road. The cables are the same. It only does not wait.',
      'Ama UDP daha hızlı bir yol değildir. Kablolar aynı. Yalnızca beklemez.'),
    cue('care', 6,
      'If something must arrive, the program has to take care of that itself.',
      'Bir şeyin mutlaka varması gerekiyorsa, bununla programın kendisi ilgilenir.'),
    cue('recap', 6,
      'UDP in one line: send it, and look ahead.',
      'Tek cümleyle UDP: gönder ve önüne bak.'),
  ]),
])
