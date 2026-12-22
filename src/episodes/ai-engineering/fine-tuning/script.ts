import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `{"messages": [
  {"role": "user", "content": "Are you open today?"},
  {"role": "assistant", "content": "Sure are! Until ten. Come hungry!"}
]}
{"messages": [
  {"role": "user", "content": "My pizza was cold."},
  {"role": "assistant", "content": "Oh no, sorry! A hot one is on its way."}
]}`

export const script = buildScript([
  chapter('Not our style', 'Bu bizim tarzımız değil', [
    cue('open', 8,
      'Our robot cook is good, but it talks like a stiff letter. Our shop is short and warm.',
      'Robot aşçımız iyi, ama resmî bir mektup gibi konuşuyor. Bizim dükkân ise kısa ve sıcak konuşur.'),
    cue('note', 7.5,
      'We can explain our style every single time. It works, but the note gets longer and longer.',
      'Tarzımızı her seferinde yeniden anlatabiliriz. İşe yarar, ama not uzadıkça uzar.'),
  ]),
  chapter('Practice', 'Alıştırma', [
    cue('practice', 7,
      'So the robot practises, with 200 examples of how our shop answers guests.',
      'Öyleyse robot alıştırma yapsın: dükkânımızın müşterilere verdiği 200 örnek cevapla.'),
    cue('after', 6.5,
      'Now it answers in our style by itself. We do not have to tell it each time.',
      'Artık kendiliğinden bizim gibi konuşuyor. Her seferinde anlatmamız gerekmiyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7.5,
      'This is called fine-tuning: training a ready model a little more with your own examples.',
      'Bunun adı fine-tuning: hazır bir modeli kendi örneklerinle biraz daha eğitmek.'),
    cue('computer', 8,
      'A model is full of numbers. The examples change them a tiny bit, and that becomes a habit.',
      'Modelin içi sayılarla doludur. Örnekler bu sayıları azıcık değiştirir. Bu da alışkanlığa dönüşür.'),
    cue('facts', 8.5,
      'It is good for habits, not for today’s menu. For facts that change, use RAG: look first, then answer.',
      'Alışkanlık için iyidir, bugünün menüsü için değil. Değişen bilgide RAG kullan: önce bak, sonra cevapla.'),
    cue('compare', 9,
      'Always try a better prompt first. Facts are missing? RAG. The style is still wrong? Then fine-tuning.',
      'Önce hep daha iyi bir prompt dene. Bilgi mi eksik? RAG. Tarz hâlâ mı tutmuyor? O zaman fine-tuning.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('bad', 7,
      'Bad examples teach bad habits. If the examples are rude, the robot gets rude too.',
      'Kötü örnek kötü alışkanlık öğretir. Örnekler kabaysa robot da kabalaşır.'),
    cue('worse', 7.5,
      'And it can get worse at other things. So measure before and after, with evals.',
      'Başka işlerde kötüleşebilir de. Bu yüzden hem önce hem sonra evals ile ölç.'),
    cue('recap', 6.5,
      'Fine-tuning in one line: practise with examples until it is a habit.',
      'Tek cümleyle fine-tuning: alışkanlık olana kadar örneklerle çalışmak.'),
  ]),
])
