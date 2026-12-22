import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `function MenuScreen({ navigation }) {
  const open = (pizza) =>
    navigation.navigate('Pizza', { name: pizza })

  return <PizzaList onPress={open} />
}

// On the next screen
navigation.goBack()`

export const script = buildScript([
  chapter('A tiny counter', 'Küçücük tezgâh', [
    cue('open', 7,
      'The truck has a tiny counter. There is room for only one card at a time.',
      'Kamyonun tezgâhı küçücük. Aynı anda tek bir karta yer var.'),
    cue('swap', 8,
      'The guest wants to see Napoli, so the cook takes the menu away and shows a new card.',
      'Müşteri Napoli’yi merak ediyor. Aşçı menüyü kaldırıp yeni kartı gösteriyor.'),
    cue('stuck', 8,
      'Now the guest wants to go back. But where is the menu? The cook has to search for it.',
      'Müşteri geri dönmek istiyor. Peki menü nerede? Aşçı onu aramak zorunda.'),
  ]),
  chapter('Put it on top', 'Üstüne koy', [
    cue('push', 7,
      'Let us put the new card on top of the menu. The menu stays right below.',
      'Yeni kartı menünün üstüne koyalım. Menü hemen altta dursun.'),
    cue('push-more', 6,
      'Extra cheese? One more card goes on top. Now there are three.',
      'Ekstra peynir mi? Üste bir kart daha geliyor. Şimdi üç kart var.'),
    cue('pop', 6,
      'To go back, lift the top card. The one below is just as you left it.',
      'Geri dönmek için en üsttekini kaldır. Alttaki kart bıraktığın gibi duruyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      'This is a navigation stack. Every new screen goes on top of the last one.',
      'Bunun adı navigation stack. Her yeni ekran bir öncekinin üstüne gelir.'),
    cue('words', 6,
      'Adding a screen is called push. Going back is called pop.',
      'Ekran eklemeye push denir. Geri dönmeye pop.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('memory', 8,
      'Paper is free, but every screen below still uses memory. A very tall stack makes the app heavy.',
      'Kâğıt yer tutmaz. Alttaki her ekran ise bellek kullanır. Yığın çok uzarsa uygulama ağırlaşır.'),
    cue('reset', 6,
      'After paying, clear the stack. Nobody should go back and pay twice.',
      'Ödemeden sonra yığını temizle. Kimse geri dönüp ikinci kez ödemesin.'),
    cue('recap', 7,
      'Navigation stack in one line: new screens go on top, and back removes the top one.',
      'Tek cümleyle navigation stack: yeni ekran üste gelir, geri tuşu en üsttekini kaldırır.'),
  ]),
])
