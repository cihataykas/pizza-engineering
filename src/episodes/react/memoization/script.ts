import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `const Salad = memo(function Salad({ greens }) {
  return <Bowl>{chop(greens)}</Bowl>
})

const total = useMemo(() => addUp(orders), [orders])`

export const script = buildScript([
  chapter('Make it all again', 'Hepsini baştan yap', [
    cue('open', 5,
      'The owner changes one thing: the soup of the day.',
      'Dükkân sahibi tek bir şeyi değiştiriyor: günün çorbasını.'),
    cue('redo', 6.5,
      'Then the kitchen makes everything again: the soup, the salad and the sauce.',
      'Mutfak ise her şeyi baştan yapıyor: çorbayı, salatayı ve sosu.'),
    cue('waste', 7,
      'But the salad and the sauce came out just as before. That work was for nothing.',
      'Oysa salata ve sos aynen eskisi gibi oldu. O emek boşa gitti.'),
  ]),
  chapter('Ask first', 'Önce sor', [
    cue('ask', 6,
      'Let us ask a question first: are the ingredients the same as last time?',
      'Önce bir soru soralım: malzemeler geçen seferkiyle aynı mı?'),
    cue('keep', 5,
      'The same? Then we serve the bowl that is ready.',
      'Aynı mı? O zaman hazır olan kâseyi veririz.'),
    cue('make', 5,
      'Not the same? Only then do we make it again.',
      'Farklı mı? Ancak o zaman yeniden yaparız.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 5,
      'Keeping a result to use it again is called memoization.',
      'Bir sonucu saklayıp yeniden kullanmaya memoization denir.'),
    cue('memo', 6,
      'With memo, React skips a component whose props are the same as before.',
      'memo ile React, props’u öncekiyle aynı olan component’i atlar.'),
    cue('twins', 7.5,
      'Take care. Two shopping lists with the same words are still two lists. React sees a new one.',
      'Dikkat et. Aynı şeyler yazan iki alışveriş listesi yine de iki ayrı listedir. React onu yeni sayar.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('cost', 6.5,
      'Keeping and comparing have a price too. For a small job, simply do it again.',
      'Saklamanın ve karşılaştırmanın da bir bedeli var. İş küçükse yeniden yap, geç.'),
    cue('compiler', 5.5,
      'Today, a tool called React Compiler can add this for you.',
      'Bugün React Compiler adlı bir araç bunu senin yerine ekleyebiliyor.'),
    cue('recap', 5.5,
      'Memoization in one line: nothing changed, so use what is ready.',
      'Tek cümleyle memoization: değişen yoksa hazır olanı kullan.'),
  ]),
])
