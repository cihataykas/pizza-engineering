import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `minReplicas: 1
maxReplicas: 5
metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 70`

export const script = buildScript([
  chapter('Too few or too many', 'Ya az ya fazla', [
    cue('open', 6,
      'In the morning a few guests come. One counter is enough.',
      'Sabah birkaç müşteri geliyor. Tek kasa yetiyor.'),
    cue('lunch', 7,
      'At noon there are 20 guests, one counter, and a very long line.',
      'Öğlen 20 müşteri var, tek kasa ve upuzun bir sıra.'),
    cue('all', 8,
      'We could open 5 counters all day. But mostly they would stand empty, and cost money.',
      'Bütün gün 5 kasa açabiliriz. Ama çoğu boş durur ve para harcar.'),
  ]),
  chapter('Follow the crowd', 'Kalabalığı izle', [
    cue('rule', 9,
      'Better is a rule. One counter serves 5 guests, so 20 guests need 4 counters.',
      'Bir kural daha iyi. Bir kasa 5 müşteriye bakar, 20 müşteriye 4 kasa gerekir.'),
    cue('day', 9,
      'Watch a whole day. Counters open when guests come, and close when they leave.',
      'Bütün bir günü izle. Müşteri gelince kasa açılıyor, gidince kapanıyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 8,
      'This is autoscaling: the number of servers follows the number of visitors.',
      'Bunun adı autoscaling: sunucu sayısı ziyaretçi sayısını takip eder.'),
    cue('limits', 8,
      'You set a minimum and a maximum, so the bill cannot grow without end.',
      'Bir alt ve bir üst sınır koyarsın. Böylece fatura sonsuza kadar büyümez.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('slow', 8,
      'A new server needs time to start. When the crowd is already here, it may be late.',
      'Yeni sunucunun açılması zaman alır. Kalabalık çoktan geldiyse geç kalabilir.'),
    cue('oven', 8,
      'And more counters do not help if all of them wait for the same oven.',
      'Hepsi aynı fırını bekliyorsa daha çok kasa açmak da işe yaramaz.'),
    cue('recap', 7,
      'Autoscaling in one line: more servers when it is busy, fewer when it is quiet.',
      'Tek cümleyle autoscaling: kalabalıkta çok sunucu, sakinlikte az.'),
  ]),
])
