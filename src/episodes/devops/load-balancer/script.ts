import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `upstream pizza_shop {
  server counter1:3000;
  server counter2:3000;
  server counter3:3000;
}

server {
  location / {
    proxy_pass http://pizza_shop;
  }
}`

export const script = buildScript([
  chapter('One long line', 'Tek uzun sıra', [
    cue('open', 6,
      'The shop has three counters now. But everyone goes to the first one.',
      'Dükkânda artık üç kasa var. Ama herkes ilkine gidiyor.'),
    cue('line', 6,
      'One cook cannot keep up, while two others have nothing to do.',
      'Bir aşçı yetişemiyor, diğer ikisi ise boş duruyor.'),
  ]),
  chapter('Someone at the door', 'Kapıda biri', [
    cue('host', 7,
      'So we put a host at the door, who sends each guest to the next counter in turn.',
      'O yüzden kapıya biri geçiyor ve herkesi sırayla bir kasaya yolluyor.'),
    cue('spread', 6,
      'One, two, three, and again from one. Now no line is long.',
      'Bir, iki, üç, sonra yine bir. Artık hiçbir sıra uzun değil.'),
    cue('broken', 7,
      'Oh no, counter 2 breaks down! The host notices and skips it.',
      'Eyvah, 2. kasa bozuldu! Kapıdaki fark ediyor ve orayı atlıyor.'),
    cue('back', 6,
      'When it is fixed, it gets guests again. Nobody had to leave.',
      'Tamir edilince oraya yine müşteri gidiyor. Kimse geri dönmedi.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      'The host is a load balancer. It shares requests between several servers.',
      'Kapıdaki kişi load balancer’dır. Gelen istekleri sunuculara dağıtır.'),
    cue('health', 7,
      'It keeps asking each server: “Are you okay?” That is a health check.',
      'Her sunucuya sık sık “İyi misin?” diye sorar. Buna health check denir.'),
    cue('code', 10,
      'Here nginx is the host. It knows three servers and shares the work between them.',
      'Burada kapıdaki kişi nginx. Üç sunucuyu tanır ve işi aralarında paylaştırır.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('memory', 8,
      'If your order is only at counter 1, counter 3 knows nothing. Servers must share notes.',
      'Siparişin yalnız 1. kasadaysa 3. kasa onu bilmez. Bilgi ortak yerde durmalı.'),
    cue('single', 8,
      'And what if the host gets sick? Big sites have a second one ready.',
      'Peki kapıdaki kişi hastalanırsa? Büyük sitelerde bir yedeği hazır bekler.'),
    cue('recap', 6,
      'Load balancer in one line: share the work, and skip what is broken.',
      'Tek cümleyle load balancer: işi paylaştır, bozuk olanı atla.'),
  ]),
])
