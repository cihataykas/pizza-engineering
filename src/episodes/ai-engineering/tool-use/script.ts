import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `const messages = [{ role: 'user', text: 'Are there mushrooms left?' }]

while (true) {
  const reply = await model.generate({ messages, tools })
  messages.push(reply)
  if (!reply.toolCall) break // no more slips: this is the answer

  const { id, name, input } = reply.toolCall
  let result
  if (!(name in tools)) result = 'There is no such tool'
  else if (tools[name].risky && !(await askPerson(name, input))) result = 'A person said no'
  else result = await tools[name].run(input) // our program does the work

  messages.push({ role: 'tool', id, result })
}`

export const script = buildScript([
  chapter('It can only talk', 'Yalnızca konuşuyor', [
    cue('open', 6.5,
      'Mia asks: are there mushrooms left? The robot is very good at talking.',
      'Mia soruyor: Mantar kaldı mı? Robot konuşmayı çok iyi biliyor.'),
    cue('blind', 7.5,
      'But it cannot look into the storeroom, or even at the clock. It can only guess.',
      'Ama depoya bakamıyor, saati bile göremiyor. Yalnızca tahmin edebiliyor.'),
  ]),
  chapter('A slip of paper', 'Küçük bir fiş', [
    cue('list', 7.5,
      'So we give it a list of tools: check the stock, read the clock, call the courier.',
      'Ona bir araç listesi veriyoruz: stoğa bak, saate bak, kuryeyi çağır.'),
    cue('slip', 6.5,
      'The robot picks one and writes a slip: check the stock, mushrooms.',
      'Robot birini seçip bir fiş yazıyor: stoğa bak, mantar.'),
    cue('run', 7.5,
      'The shop’s own helper takes the slip, goes to the storeroom and counts: 3 boxes.',
      'Fişi dükkânın yardımcısı alıyor. Depoya gidip sayıyor: 3 kutu.'),
    cue('answer', 6.5,
      'The result goes back to the robot. Now it can say: yes, 3 boxes!',
      'Sonuç robota geri geliyor. Artık şunu diyebilir: Evet, 3 kutu var!'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 8,
      'This is tool use. The model asks, your program does the work and sends back the result.',
      'Bunun adı tool use. Model ister, işi senin programın yapar ve sonucu geri yollar.'),
    cue('loop', 7.5,
      'It can go round many times: a slip, a result, the next slip, until the answer is ready.',
      'Bu birçok kez dönebilir: fiş, sonuç, yeni fiş. Cevap hazır olana kadar.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('decide', 8.5,
      'The model never opens a door itself, and it can ask for the wrong thing. Your program may say no.',
      'Model hiçbir kapıyı kendi açmaz ve yanlış şeyi de isteyebilir. Programın “hayır” diyebilir.'),
    cue('risky', 8,
      'Some tools are risky, because they cost money or delete things. A person must say yes first.',
      'Bazı araçlar risklidir: para harcar ya da bir şeyi siler. Önce bir insan “evet” demeli.'),
    cue('recap', 7,
      'Tool use in one line: the model asks, your program decides and does it.',
      'Tek cümleyle tool use: model ister, programın karar verir ve yapar.'),
  ]),
])
