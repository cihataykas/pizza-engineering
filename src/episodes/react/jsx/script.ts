import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `function Table({ guest }) {
  return (
    <Order>
      <h2>{guest}</h2>
      <Pizza cheese olives />
      <Pizza cheese />
      <Drink />
    </Order>
  )
}`

export const script = buildScript([
  chapter('You cannot eat paper', 'Kâğıt yenmez', [
    cue('open', 6.5,
      'A guest orders a pizza. The waiter does not bake it. The waiter writes a slip.',
      'Müşteri pizza istiyor. Garson pizzayı pişirmez, bir fiş yazar.'),
    cue('slip', 6,
      'The slip says what we want: a pizza with sauce, cheese and olives.',
      'Fişte ne istediğimiz yazar: soslu, peynirli, zeytinli bir pizza.'),
    cue('bake', 6,
      'You cannot eat the slip. The kitchen reads it and makes the real pizza.',
      'Fiş yenmez. Mutfak onu okur ve gerçek pizzayı yapar.'),
  ]),
  chapter('Slips inside slips', 'Fişin içinde fiş', [
    cue('nest', 7,
      'A slip can hold other slips. This one is for a whole table: two pizzas and a drink.',
      'Bir fişin içinde başka fişler olabilir. Bu, bütün masanın fişi: iki pizza, bir içecek.'),
    cue('blank', 7,
      'It can also have a blank. The name of the guest is filled in at the last moment.',
      'Fişte boş yer de olabilir. Müşterinin adı en son oraya yazılır.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 6.5,
      'In React, this slip is called JSX. It describes what should be on the screen.',
      'React’te bu fişin adı JSX. Ekranda ne görünmesi gerektiğini anlatır.'),
    cue('looks', 7,
      'It looks like HTML, the language of web pages. But it is written inside JavaScript.',
      'Web sayfalarının dili olan HTML’e benzer. Ama JavaScript’in içine yazılır.'),
    cue('translate', 6.5,
      'A browser cannot read JSX. So a tool translates it before the page goes out.',
      'Tarayıcı JSX okuyamaz. Bu yüzden bir araç, sayfa yayına çıkmadan onu çevirir.'),
    cue('what', 6,
      'You only say what you want to see. React works out how to put it there.',
      'Sen yalnızca ne görmek istediğini söylersin. Nasıl yapılacağını React bulur.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('fresh', 7.5,
      'A waiter writes one slip per order. React gets a new one every time something changes.',
      'Garson her siparişe tek fiş yazar. React ise her değişiklikte yeni bir fiş alır.'),
    cue('recap', 6,
      'JSX in one line: a note that says what the screen should look like.',
      'Tek cümleyle JSX: ekranın nasıl görüneceğini anlatan bir not.'),
  ]),
])
