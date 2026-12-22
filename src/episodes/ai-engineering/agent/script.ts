import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `const MAX_STEPS = 20
const messages = [{ role: 'user', content: 'Plan a pizza party for 20.' }]

for (let step = 0; step < MAX_STEPS; step++) {
  const answer = await model.reply(messages, tools)
  messages.push(answer)
  if (!answer.toolCall) break // it says the goal is reached

  const { name, input } = answer.toolCall
  const allowed = name !== 'buy' || (await askPerson(input))
  const result = allowed ? await tools[name](input) : 'The person said no.'
  messages.push({ role: 'tool', content: result })
}`

export const script = buildScript([
  chapter('A party for 20', '20 kişilik parti', [
    cue('open', 7.5,
      '“Plan a pizza party for 20.” The robot writes a nice answer. But it is only a text.',
      '“20 kişilik pizza partisi planla.” Robot güzel bir cevap yazıyor. Ama bu yalnızca bir yazı.'),
    cue('nothing', 6,
      'Nobody looked in the fridge, and not one pizza is in the oven.',
      'Dolaba bakan olmadı. Fırında tek bir pizza bile yok.'),
  ]),
  chapter('Step by step', 'Adım adım', [
    cue('loop', 7.5,
      'So we give it a goal and tools. It looks, decides, does one step, and looks again.',
      'Ona bir hedef ve araçlar veriyoruz. Bakıyor, karar veriyor, bir adım atıyor, yine bakıyor.'),
    cue('surprise', 6.5,
      'It opens the fridge: no mozzarella left! The first plan does not work any more.',
      'Dolabı açıyor: Mozzarella bitmiş! İlk plan artık işe yaramaz.'),
    cue('change', 8,
      'So it picks a new step: buy cheese first, then bake. It goes on until the goal is reached.',
      'Hemen yeni bir adım seçiyor: önce peynir al, sonra pişir. Hedefe varana kadar sürdürüyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7.5,
      'This is called an agent: a model that uses tools in a loop until the goal is reached.',
      'Bunun adı agent: hedefe varana kadar, bir döngü içinde araç kullanan model.'),
    cue('workflow', 7.5,
      'In a workflow, people fix the steps in advance. An agent chooses its own next step.',
      'Workflow’da adımları baştan insan belirler. Agent ise sıradaki adımı kendisi seçer.'),
    cue('computer', 8,
      'A coding agent hunts a bug like this: it reads files, runs the tests, and tries again.',
      'Kod yazan bir agent hatayı da böyle arar: dosyaları okur, testleri çalıştırır, yeniden dener.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('errors', 9.5,
      'Small mistakes add up. If each step is right 95% of the time, all 20 are right only about 36% of the time.',
      'Küçük hatalar birikir. Basit bir hesap: her adım %95 doğruysa, 20 adımın hepsi yalnızca yaklaşık %36 ihtimalle doğru olur.'),
    cue('limits', 6,
      'So we set limits: only so many steps, and checks along the way.',
      'Bu yüzden sınır koyarız: adım sayısı bellidir, arada kontrol vardır.'),
    cue('ask', 5.5,
      'And before money is spent, a person has to say yes.',
      'Para harcamadan önce de bir insanın evet demesi gerekir.'),
    cue('recap', 6.5,
      'Agent in one line: it picks its own next step until the goal is reached.',
      'Tek cümleyle agent: hedefe varana kadar sıradaki adımını kendisi seçer.'),
  ]),
])
