import { buildScript } from '../../../engine/timeline'

export const script = buildScript([
  {
    title: { en: 'One at a time', tr: 'Sırayla' },
    cues: [
      {
        id: 'open',
        seconds: 5,
        text: {
          en: 'It is dinner time. There are three orders and one cook.',
          tr: 'Akşam yemeği vakti. Üç sipariş var, aşçı ise tek.',
        },
      },
      {
        id: 'first-prep',
        seconds: 6,
        text: {
          en: 'Making a pizza takes 2 minutes. Baking it takes 6.',
          tr: 'Bir pizzayı hazırlamak 2 dakika sürüyor. Pişirmek ise 6 dakika.',
        },
      },
      {
        id: 'first-bake',
        seconds: 7,
        text: {
          en: 'The first pizza goes in the oven. The cook stands there and waits.',
          tr: 'İlk pizza fırına giriyor. Aşçı da başında durup bekliyor.',
        },
      },
      {
        id: 'the-rest',
        seconds: 7,
        text: {
          en: 'The second pizza goes the same way. So does the third.',
          tr: 'İkinci pizza da böyle yapılıyor, üçüncüsü de.',
        },
      },
      {
        id: 'slow-total',
        seconds: 6,
        text: {
          en: 'Three pizzas took 24 minutes. For 18 of them, the cook only waited.',
          tr: 'Üç pizza 24 dakika sürdü. Aşçı bunun 18 dakikasında sadece bekledi.',
        },
      },
    ],
  },
  {
    title: { en: 'Use the wait', tr: 'Beklerken çalış' },
    cues: [
      {
        id: 'again',
        seconds: 6,
        text: {
          en: 'Let us try again with the same cook and the same oven.',
          tr: 'Aynı aşçı ve aynı fırınla bir daha deneyelim.',
        },
      },
      {
        id: 'overlap',
        seconds: 7,
        text: {
          en: 'While the first pizza bakes, the cook makes the second one.',
          tr: 'Aşçı bu kez ilk pizza pişerken ikincisini hazırlıyor.',
        },
      },
      {
        id: 'overlap-more',
        seconds: 5,
        text: {
          en: 'While those two bake, the cook makes the third.',
          tr: 'O ikisi pişerken de üçüncüyü hazırlıyor.',
        },
      },
      {
        id: 'come-out',
        seconds: 6,
        text: {
          en: 'Then the pizzas come out, one after another.',
          tr: 'Sonra pizzalar birer birer fırından çıkıyor.',
        },
      },
      {
        id: 'fast-total',
        seconds: 6,
        text: {
          en: 'This time it took 12 minutes. That is half the time, with no extra cook.',
          tr: 'Bu kez 12 dakika sürdü. Yani yarısı kadar, üstelik yeni aşçı da gelmedi.',
        },
      },
    ],
  },
  {
    title: { en: 'Its real name', tr: 'Gerçek adı' },
    cues: [
      {
        id: 'name',
        seconds: 7,
        text: {
          en: 'This is called concurrency: keeping several jobs moving by switching between them.',
          tr: 'Bunun adı concurrency: işler arasında geçiş yaparak hepsini birlikte ilerletmek.',
        },
      },
      {
        id: 'one-pair-of-hands',
        seconds: 7,
        text: {
          en: 'The cook still makes only one pizza at a time. The others are in the oven.',
          tr: 'Aşçı yine tek seferde tek pizza hazırlıyor. Diğerleri o sırada fırında.',
        },
      },
      {
        id: 'parallel',
        seconds: 8,
        text: {
          en: 'Two cooks making two pizzas at the same moment is something else: parallelism.',
          tr: 'İki aşçının aynı anda iki pizza hazırlaması ise başka bir şey: parallelism.',
        },
      },
    ],
  },
  {
    title: { en: 'Inside a computer', tr: 'Bilgisayarda' },
    cues: [
      {
        id: 'mapping',
        seconds: 8,
        text: {
          en: 'In a backend, orders are requests, the cook is a thread, and the oven is the database.',
          tr: 'Backend’de siparişler istekler, aşçı bir thread, fırın da veritabanıdır.',
        },
      },
      {
        id: 'no-idle',
        seconds: 7,
        text: {
          en: 'While the database prepares one answer, the thread can start another request.',
          tr: 'Veritabanı bir cevabı hazırlarken thread başka bir isteğe başlayabilir.',
        },
      },
      {
        id: 'code',
        seconds: 9,
        text: {
          en: 'In JavaScript, the first way waits every time. The second starts them all, then waits once.',
          tr: 'JavaScript’te ilk yol her seferinde bekler. İkincisi hepsini başlatır, sonra bir kez bekler.',
        },
      },
    ],
  },
  {
    title: { en: 'Where the pizza stops helping', tr: 'Pizza örneği nerede yetmiyor?' },
    cues: [
      {
        id: 'speed',
        seconds: 7,
        text: {
          en: 'A cook has to walk to switch jobs. A computer can switch thousands of times a second.',
          tr: 'Aşçı iş değiştirmek için yürür. Bilgisayar saniyede binlerce kez iş değiştirebilir.',
        },
      },
      {
        id: 'limit',
        seconds: 7,
        text: {
          en: 'And ovens fill up. Too many requests at once can slow the database down for everyone.',
          tr: 'Fırının da yeri sınırlı. Aynı anda çok fazla istek, veritabanını herkes için yavaşlatabilir.',
        },
      },
      {
        id: 'recap',
        seconds: 6,
        text: {
          en: 'Concurrency in one line: while one job waits, move another one forward.',
          tr: 'Tek cümleyle concurrency: bir iş beklerken başka bir işi ilerlet.',
        },
      },
    ],
  },
])
