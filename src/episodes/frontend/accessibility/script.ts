import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `<!-- Before -->
<div onclick="order()">
  <img src="funghi.png">
</div>

<!-- After -->
<img src="funghi.png" alt="Pizza with mushrooms">
<button onclick="order()">
  Order Funghi
</button>`

export const script = buildScript([
  chapter('A menu of pictures', 'Resimlerden bir menü', [
    cue('open', 6,
      'Ela is blind, and loves this shop. Today Ela wants to try something new.',
      'Ela görmüyor ve bu dükkânı çok seviyor. Bugün yeni bir şey denemek istiyor.'),
    cue('pictures', 8,
      'Ela’s phone reads the menu aloud. But the menu is only pictures: image, image, image.',
      'Telefonu menüyü sesli okuyor. Ama menüde yalnızca resim var: resim, resim, resim.'),
    cue('sign', 8,
      'And the order button is just a drawing. The phone does not know that you can press it.',
      'Sipariş düğmesi de sadece bir çizim. Telefon, ona basılabildiğini bilmiyor.'),
  ]),
  chapter('Say what it is', 'Ne olduğunu söyle', [
    cue('words', 7,
      'So we write words behind every picture: Funghi, pizza with mushrooms, 85.',
      'O zaman her resmin arkasına yazısını ekleyelim: Funghi, mantarlı pizza, 85.'),
    cue('button', 7,
      'And we use a real button. It says its name, and that you can press it.',
      'Bir de gerçek düğme koyalım. Adını da, basılabildiğini de söylesin.'),
    cue('order', 7,
      'Now Ela moves through the menu, hears each pizza, and orders one.',
      'Şimdi Ela menüde geziyor, pizzaları tek tek dinliyor ve sipariş veriyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 9,
      'Building things that everyone can use is called accessibility. The app that reads is a screen reader.',
      'Herkesin kullanabileceği şeyler yapmaya accessibility denir. Okuyan uygulama ise screen reader.'),
    cue('many', 8,
      'It helps many of us: with one arm in a cast, in bright sun, or in a noisy room.',
      'Çoğumuzun işine yarar: kolun alçıdayken, güneş ekrana vururken, gürültülü bir yerde.'),
    cue('keyboard', 8,
      'Try it: put the mouse away, and press only Tab and Enter. Can you still order?',
      'Dene: fareyi bırak, yalnızca Tab ve Enter’a bas. Hâlâ sipariş verebiliyor musun?'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('alone', 8,
      'In a shop, you can always ask the waiter. A web page has no waiter, so build it in.',
      'Dükkânda garsona sorabilirsin. Web sayfasında garson yok, bu yüzden baştan düşün.'),
    cue('recap', 6,
      'Accessibility in one line: make it work for everyone.',
      'Tek cümleyle accessibility: herkes kullanabilsin.'),
  ]),
])
