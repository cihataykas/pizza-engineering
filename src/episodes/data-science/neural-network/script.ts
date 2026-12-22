import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `import torch.nn as nn

model = nn.Sequential(
    nn.Linear(3, 3),  # every neuron adds up what it hears
    nn.ReLU(),        # and stays quiet below zero
    nn.Linear(3, 1),  # the last neuron listens to that row
    nn.Sigmoid(),     # "pizza, 92% sure"
)`

export const script = buildScript([
  chapter('Is this a pizza?', 'Bu bir pizza mı?', [
    cue('open', 6,
      'Is this a photo of a pizza? You see it at once. But how do you see it?',
      'Bu fotoğraftaki pizza mı? Hemen görüyorsun. Peki nasıl anlıyorsun?'),
    cue('dots', 6.5,
      'For a computer, a photo is only tiny dots. One simple cook is lost here.',
      'Bilgisayar için fotoğraf yalnızca minik noktalardır. Basit bir aşçı bundan bir şey anlamaz.'),
  ]),
  chapter('Rows of cooks', 'Sıra sıra aşçılar', [
    cue('first', 8,
      'So we need more cooks. The first row notices tiny things: a curve, a red spot, something yellow.',
      'O zaman çok aşçı gerek. İlk sıra ufak şeyleri fark eder: kıvrık bir kenar, kırmızı bir leke, biraz sarı.'),
    cue('middle', 7,
      'The next row puts them together: a circle, a slice of tomato, melted cheese.',
      'Sonraki sıra bunları birleştirir: bir daire, bir dilim domates, erimiş peynir.'),
    cue('last', 6.5,
      'The last cook listens to them and says: pizza, 92 percent sure!',
      'Son aşçı onları dinler ve şöyle der: Pizza, yüzde 92 eminim!'),
    cue('add', 7.5,
      'Nobody here is clever. Each cook only adds up what it hears, and some voices are louder.',
      'Burada kimse çok zeki değil. Her aşçı duyduklarını toplar. Bazı sesler daha gür çıkar.'),
    cue('wrong', 9,
      'At first they were bad at it. A red ball? 86 percent pizza! After every mistake, we changed the voices a little.',
      'Ama başta hiç iyi değillerdi. Kırmızı top mu? Yüzde 86 pizza! Her hatadan sonra seslerin gücünü azıcık değiştirdik.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 9,
      'This is a neural network. Each cook is a neuron, the loudness of a voice is a weight, and each row is a layer.',
      'Bunun adı neural network. Her aşçı bir neuron, sesin gücü bir weight, her sıra da bir layer.'),
    cue('deep', 7.5,
      'Many layers make it deep learning. And gradient descent tells it how to change each weight.',
      'Layer sayısı çoksa adı deep learning olur. Her weight’in nasıl değişeceğini gradient descent söyler.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('clues', 7.5,
      'We gave every cook a clear job. Real layers find their own clues, often hard to name.',
      'Biz her aşçıya belli bir iş verdik. Gerçek layer’lar ipuçlarını kendi bulur. Çoğuna isim vermek zordur.'),
    cue('brain', 8.5,
      'The idea comes from the brain, but it is not a brain. You need a few pizzas, it often needs thousands.',
      'Fikir beyinden geliyor, ama bu bir beyin değil. Sana birkaç pizza yeter. Ona çoğu zaman binlercesi gerekir.'),
    cue('recap', 7,
      'Neural network in one line: many simple helpers, row after row, solve something hard.',
      'Tek cümleyle neural network: bir sürü basit yardımcı, sıra sıra, zor bir işi çözer.'),
  ]),
])
