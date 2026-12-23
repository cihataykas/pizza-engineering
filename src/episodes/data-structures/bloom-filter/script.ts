import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `const lamps = new Array(12).fill(false)

function lampsOf(name) {
  const numbers = [...name.toLowerCase()].map((l) => l.charCodeAt(0) - 96)
  const sum = numbers.reduce((a, b) => a + b)
  return [numbers[0], numbers[1], sum].map((n) => n % lamps.length)
}

const add = (name) => lampsOf(name).forEach((i) => { lamps[i] = true })
const maybeHere = (name) => lampsOf(name).every((i) => lamps[i])

add('Ada'); add('Leo'); add('Mia')
maybeHere('Eva') // false: surely not
maybeHere('Tim') // true, but Tim was never here`

export const script = buildScript([
  chapter('Here for the first time?', 'İlk kez mi geldi?', [
    cue('open', 7,
      'On the first visit, a guest gets a free lemonade. So: was this guest here before?',
      'İlk kez gelen müşteriye bir limonata hediye. Peki bu müşteri daha önce geldi mi?'),
    cue('book', 7,
      'The answer is in the thick guest book. Looking takes minutes, and the line grows.',
      'Cevap kalın misafir defterinde. Bakmak dakikalar sürüyor ve kuyruk uzuyor.'),
    cue('want', 6.5,
      'Most guests are new. Could we see that right at the door, without the book?',
      'Müşterilerin çoğu yeni. Bunu deftere bakmadan, daha kapıda anlayabilir miyiz?'),
  ]),
  chapter('Three lamps for each name', 'Her isme üç lamba', [
    cue('light', 7,
      'We hang up twelve lamps. Each name turns on three of them, and always the same three.',
      'On iki lamba asıyoruz. Her isim üçünü yakıyor, hem de hep aynı üçünü.'),
    cue('no', 6.5,
      'Here comes Eva. One of Eva’s lamps is off. So Eva has surely never been here.',
      'Eva geliyor. Üç lambasından biri sönük. Demek ki Eva buraya kesinlikle hiç gelmedi.'),
    cue('maybe', 7,
      'Here comes Tim. All three lamps are on. So maybe Tim was here. Now we open the book.',
      'Tim geliyor. Üç lambası da yanıyor. Belki daha önce geldi. Şimdi defteri açıyoruz.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      'This is called a Bloom filter, after Burton Bloom. It says “surely not” or “maybe”.',
      'Bunun adı Bloom filter. Adını Burton Bloom’dan alır. Ya “kesinlikle hayır” der ya “belki”.'),
    cue('hash', 8,
      'A computer has bits instead of lamps. Hash functions turn a name into the numbers of its bits.',
      'Bilgisayarda lamba yerine bit vardır. Hash function’lar ismi bit numaralarına çevirir.'),
    cue('wrong', 7.5,
      'Tim is not in the book: Leo, Mia and Ada lit those lamps. “Maybe” can be wrong, “no” never.',
      'Tim defterde yok: o lambaları Leo, Mia ve Ada yakmıştı. “Belki” yanılabilir, “hayır” asla.'),
    cue('real', 7,
      'Some databases ask it first. If it says no, they do not have to read the slow disk.',
      'Bazı database’ler önce ona sorar. Hayır derse yavaş diski okumaları gerekmez.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('remove', 7.5,
      'You can cross Ada out of the book. But Ada’s lamps must stay on: Mia needs one of them too.',
      'Ada’yı defterden silebilirsin. Ama lambalarını söndüremezsin: biri Mia’ya da lazım.'),
    cue('recap', 7,
      'Bloom filter in one line: a small row of lamps that says “surely not” or “maybe”.',
      'Tek cümleyle Bloom filter: “kesinlikle hayır” ya da “belki” diyen küçük bir lamba sırası.'),
  ]),
])
