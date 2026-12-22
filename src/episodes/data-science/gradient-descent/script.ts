import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `knob = 1.0
learning_rate = 0.1

for step in range(10):
    slope = 4 * (knob - 6)               # which way is up, and how steep?
    knob = knob - learning_rate * slope  # one step down

print(knob)  # 5.97, and 6 is the best place`

export const script = buildScript([
  chapter('A knob without a recipe', 'Tarifi olmayan bir düğme', [
    cue('open', 6,
      'The new oven has one big knob. Where is the best setting? Nobody knows.',
      'Yeni fırında kocaman bir düğme var. En iyi ayar hangisi? Kimse bilmiyor.'),
    cue('score', 7,
      'So after each pizza, we write down how bad it is. This pale one gets 53.',
      'Biz de her pizzadan sonra ne kadar kötü olduğunu yazıyoruz. Bu çiğ pizza 53 alıyor.'),
  ]),
  chapter('A walk in the fog', 'Siste bir yürüyüş', [
    cue('fog', 7.5,
      'Imagine a valley. Left and right is the knob, and the lowest place is the best pizza.',
      'Bir vadi düşün. Sağa sola gitmek düğmeyi çevirmek. En alçak yer de en iyi pizza.'),
    cue('feel', 7,
      'It is full of fog. But the feet can feel which way goes down.',
      'Vadiyi sis kaplamış. Ama ayaklar hangi yönün aşağı indiğini hisseder.'),
    cue('step', 7.5,
      'So take one step down, and feel again. From 53 to 21, then 9, then 5.',
      'Aşağı doğru bir adım at, sonra yeniden yokla. 53’ten 21’e, sonra 9’a, sonra 5’e.'),
    cue('big', 7,
      'If the steps are too big, you jump over the bottom, back and forth.',
      'Adımlar çok büyükse dibin üstünden atlarsın. Bir o yana, bir bu yana.'),
    cue('small', 6.5,
      'If they are too small, you have hardly moved after ten steps.',
      'Çok küçükse, on adım sonra bile neredeyse aynı yerdesin.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 8.5,
      'This is gradient descent. How bad it is, is called the loss. The learning rate sets the step size.',
      'Bunun adı gradient descent. Ne kadar kötü olduğuna loss denir. Adımın boyunu learning rate belirler.'),
    cue('millions', 9,
      'A real model has millions of knobs. The computer works out the slope for each, and turns them all a little.',
      'Gerçek bir modelde milyonlarca düğme var. Bilgisayar her birinin eğimini hesaplar ve hepsini azıcık çevirir.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('try', 8.5,
      'With one knob, you could just bake 12 pizzas and try it all. With 6 knobs, you need almost 3 million.',
      'Tek düğme varsa 12 pizza pişirip hepsini denersin. 6 düğmede ise 3 milyona yakın pizza gerekir.'),
    cue('hollow', 8,
      'And in the fog, you may stop in a small hollow. The deeper valley is behind the hill.',
      'Siste küçük bir çukurda da durabilirsin. Oysa daha derin vadi tepenin arkasındadır.'),
    cue('recap', 7,
      'Gradient descent in one line: feel which way is down, take a small step, repeat.',
      'Tek cümleyle gradient descent: aşağı yönü bul, küçük bir adım at, tekrarla.'),
  ]),
])
