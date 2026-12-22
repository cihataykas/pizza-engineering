import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `# Which pizzas made the alarm ring, and which ones really burnt?
rang = [heat >= level for heat in heats]

found = sum(r and b for r, b in zip(rang, burnt))

precision = found / sum(rang)   # 9 / 20 = 0.45
recall    = found / sum(burnt)  # 9 / 10 = 0.90`

export const script = buildScript([
  chapter('A camera at the oven', 'Fırının başında bir kamera', [
    cue('open', 6.5,
      'A camera watches the oven. When it thinks a pizza is burning, a bell rings.',
      'Fırını bir kamera izliyor. Pizzanın yandığını düşünürse zil çalıyor.'),
    cue('hundred', 6,
      'Today we bake 100 pizzas, and 10 of them really burn.',
      'Bugün 100 pizza pişiriyoruz. Bunların 10’u gerçekten yanıyor.'),
  ]),
  chapter('Count the alarms', 'Alarmları sayalım', [
    cue('first', 7,
      'Alarm one rings 20 times and finds 9 of the 10 burnt pizzas. Great!',
      'Birinci alarm 20 kez çalıyor ve yanan 10 pizzanın 9’unu buluyor. Harika!'),
    cue('ignore', 7,
      'But 11 times nothing was burning. After a while, the cook stops listening.',
      'Ama 11 kez boşuna çaldı. Bir süre sonra aşçı alarma aldırmıyor.'),
    cue('second', 7.5,
      'Alarm two is more careful. It rings 5 times, always right, but it misses 5 burnt pizzas.',
      'İkinci alarm daha temkinli. 5 kez çalıyor, hep haklı. Ama yanan 5 pizzayı kaçırıyor.'),
    cue('never', 7.5,
      'And an alarm that never rings? It is right for 90 of 100 pizzas, and still useless!',
      'Peki ya hiç çalmayan bir alarm? 100 pizzanın 90’ında haklı, ama hiçbir işe yaramıyor!'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('recall', 8,
      'How many of the burnt pizzas did it find? That is recall. For alarm one, 90 percent.',
      'Yanan pizzaların ne kadarını buldu? Bunun adı recall. Birinci alarmda yüzde 90.'),
    cue('precision', 8,
      'How many of the alarms were real? That is precision. For alarm one, only 45 percent.',
      'Çalan alarmların ne kadarı gerçekti? Bunun adı precision. Birinci alarmda yalnızca yüzde 45.'),
    cue('level', 8.5,
      'Both are the same camera with a different alarm level. Move it, and usually one goes up and one goes down.',
      'İkisi de aynı kamera, yalnızca alarm seviyesi farklı. Seviyeyi değiştirince genelde biri artar, öteki azalır.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('cost', 7.5,
      'A burnt pizza is a small problem. A missed fire is not. So a fire alarm may ring too often.',
      'Yanan pizza küçük bir derttir, fark edilmeyen yangın ise büyük. Yangın alarmı bazen boşuna çalabilir.'),
    cue('spam', 7.5,
      'A spam filter must not throw away a real letter. So it has to be very sure.',
      'Spam filtresi ise gerçek bir mektubu çöpe atmamalı. O yüzden çok emin olması gerekir.'),
    cue('recap', 7,
      'Precision and recall in one line: were the alarms real, and did we find everything?',
      'Tek cümleyle precision ve recall: alarmlar gerçek miydi, hepsini bulduk mu?'),
  ]),
])
