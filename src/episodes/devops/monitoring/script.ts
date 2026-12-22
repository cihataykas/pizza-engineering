import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `alert: OvenTooHot
expr: oven_temperature_celsius > 450
for: 2m
annotations:
  summary: "The oven is over 450 degrees"`

export const script = buildScript([
  chapter('Nobody is watching', 'Kimse bakmıyor', [
    cue('open', 6,
      'The oven has been on all day. Nobody checks how hot it is.',
      'Fırın bütün gün yanıyor. Kaç derece olduğuna kimse bakmıyor.'),
    cue('hotter', 6,
      'Slowly it gets hotter and hotter. From outside, all looks fine.',
      'Yavaş yavaş ısınıyor. Dışarıdan bakınca her şey yolunda.'),
    cue('burnt', 6,
      'Smoke! We find out only when the pizza is already burnt.',
      'Duman! Sorunu ancak pizza yandıktan sonra fark ediyoruz.'),
  ]),
  chapter('Measure it', 'Ölç', [
    cue('gauge', 6,
      'So we hang up a thermometer and write down the number every minute.',
      'Bir termometre asıyoruz ve her dakika sayıyı not ediyoruz.'),
    cue('graph', 7,
      'The numbers become a line. Now you can see trouble coming.',
      'Sayılar bir çizgiye dönüşüyor. Artık sorunun geldiği görülüyor.'),
    cue('alarm', 8,
      'We also draw a limit. If the line crosses it, a bell rings before anything burns.',
      'Bir de sınır çiziyoruz. Çizgi onu geçince, daha bir şey yanmadan zil çalıyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      'This is called monitoring: watching your system while it runs.',
      'Bunun adı monitoring: çalışan sistemi sürekli gözlemek.'),
    cue('words', 7,
      'Each number you follow is a metric. The bell is an alert.',
      'Takip ettiğin her sayı bir metric’tir. Çalan zil ise bir alert.'),
    cue('code', 9,
      'This rule says: over 450 for two minutes? Then call someone.',
      'Bu kural der ki: iki dakika boyunca 450’nin üstündeyse birine haber ver.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('why', 8,
      'The bell says that something is wrong, not why. For that, you read the logs.',
      'Zil bir sorun olduğunu söyler, nedenini söylemez. Onun için log’lara bakarsın.'),
    cue('noise', 7,
      'And if the bell rings all day for nothing, people stop listening.',
      'Zil bütün gün boş yere çalarsa, bir süre sonra kimse aldırmaz.'),
    cue('recap', 6,
      'Monitoring in one line: find out before your guests do.',
      'Tek cümleyle monitoring: sorunu müşteriden önce sen fark et.'),
  ]),
])
