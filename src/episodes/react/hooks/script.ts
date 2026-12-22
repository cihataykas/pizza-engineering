import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `function Cook() {
  const [count, setCount] = useState(0)
  const [sauce, setSauce] = useState('tomato')

  return (
    <button onClick={() => setCount(count + 1)}>
      {count} pizzas with {sauce}
    </button>
  )
}`

export const script = buildScript([
  chapter('The cook who forgets', 'Unutkan aşçı', [
    cue('open', 7.5,
      'This cook follows a recipe from the first line to the last, and then forgets everything.',
      'Bu aşçı tarifi ilk satırdan son satıra kadar uygular, sonra her şeyi unutur.'),
    cue('count', 6,
      'The cook wants to count the pizzas. But the recipe says “start at 0”.',
      'Aşçı pizzaları saymak istiyor. Ama tarifte “0’dan başla” yazıyor.'),
    cue('stuck', 5,
      'So after every pizza, the count is 1 again.',
      'Bu yüzden her pizzadan sonra sayı yine 1 oluyor.'),
  ]),
  chapter('Hooks on the wall', 'Duvardaki askılar', [
    cue('hang', 7,
      'Let us put hooks on the wall, outside the recipe. What hangs there stays there.',
      'Duvara, tarifin dışına askılar koyalım. Oraya asılan orada kalır.'),
    cue('use', 6.5,
      'Now the cook takes the number from the hook, adds one, and hangs it back.',
      'Artık aşçı sayıyı askıdan alıyor, bir ekliyor ve geri asıyor.'),
    cue('order', 7.5,
      'A second hook keeps the sauce. The hooks have no names. The cook knows them by their order.',
      'İkinci askıda sos var. Askıların adı yok. Aşçı onları sırasından tanıyor.'),
    cue('skip', 6.5,
      'If the cook skips the first hook one day, the sauce is taken for the number.',
      'Aşçı bir gün ilk askıyı atlarsa sosu sayı sanır.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      'In React, a component is a recipe that runs again and again. Hooks are its memory.',
      'React’te component, tekrar tekrar çalışan bir tariftir. Hook’lar onun hafızasıdır.'),
    cue('state', 7,
      'The best known one is useState. When you change its value, the component runs again.',
      'En bilineni useState. Değerini değiştirince component yeniden çalışır.'),
    cue('rule', 7,
      'That is why hooks have a rule. Always use them at the top, and in the same order.',
      'Bu yüzden bir kural vardır: hook’ları hep en üstte ve aynı sırada kullan.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('own', 7,
      'On one wall, all cooks would share the hooks. In React, every component has its own.',
      'Tek duvarda bütün aşçılar askıları paylaşırdı. React’te her component’in kendi hook’ları vardır.'),
    cue('recap', 5,
      'Hooks in one line: a memory outside the recipe.',
      'Tek cümleyle hook: tarifin dışında duran hafıza.'),
  ]),
])
