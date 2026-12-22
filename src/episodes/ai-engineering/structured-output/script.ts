import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `// The form, written as a JSON Schema
const schema = {
  type: 'object',
  properties: {
    pizza: { type: 'string', enum: ['margherita', 'pepperoni', 'veggie'] },
    size: { type: 'string', enum: ['small', 'large'] },
    count: { type: 'integer' },
  },
  required: ['pizza', 'size', 'count'],
  additionalProperties: false,
}

const answer = await model.generate({ prompt: guestText, schema })
const order = JSON.parse(answer) // { pizza: 'margherita', size: 'large', count: 2 }

// The shape is right. Now check the value.
if (order.count < 1 || order.count > 20) throw new Error('Please ask again')`

export const script = buildScript([
  chapter('A lovely letter', 'Güzel bir mektup', [
    cue('open', 7,
      'Ada wants two large pizzas. The robot writes the oven a lovely letter.',
      'Ada iki büyük pizza istiyor. Robot fırına çok güzel bir mektup yazıyor.'),
    cue('poem', 7.5,
      'Can the oven read a poem? No! It needs three things: pizza, size and number.',
      'Fırın şiir okuyabilir mi? Hayır! Ona üç bilgi lazım: pizza, boy ve sayı.'),
    cue('differ', 7,
      'And every letter is different, so the oven never knows where to look.',
      'Üstelik her mektup başka türlü. Fırın nereye bakacağını hiç bilemez.'),
  ]),
  chapter('A form with boxes', 'Kutucuklu bir form', [
    cue('form', 7,
      'So we give the robot a form with three boxes: fill in these, nothing else.',
      'Biz de robota üç kutulu bir form veriyoruz: Yalnızca bunları doldur.'),
    cue('read', 7,
      'Margherita, large, 2. The oven reads the boxes and starts to bake.',
      'Margherita, büyük, 2. Fırın kutuları okuyor ve pişirmeye başlıyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7.5,
      'This is structured output: the model answers in a shape that a program can read.',
      'Bunun adı structured output: model, programın okuyabileceği biçimde cevap verir.'),
    cue('schema', 8.5,
      'The empty form is a schema. It names every box and says what fits: a word, a number, a choice.',
      'Boş formun adı schema. Kutuları ve içine ne yazılacağını söyler: kelime, sayı ya da seçenek.'),
    cue('strict', 7.5,
      'Many AI services can hold the model to the form while it writes the answer.',
      'Birçok yapay zekâ servisi, model yazarken onun forma uymasını sağlayabilir.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('thousand', 8,
      'But a perfect form can still be wrong. 1,000 pizzas fits in the box. Nobody asked for that!',
      'Ama kusursuz bir form da yanlış olabilir. 1.000 pizza kutuya sığar, ama kimse istemedi!'),
    cue('check', 8,
      'So the program checks the values too. More than 20 pizzas? Stop, and ask the guest again.',
      'Bu yüzden program değerlere de bakar. 20 pizzadan fazla mı? Dur ve müşteriye yeniden sor.'),
    cue('recap', 7,
      'Structured output in one line: give it a form, then check what is in the boxes.',
      'Tek cümleyle structured output: form ver, sonra kutulara ne yazıldığına bak.'),
  ]),
])
