import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `on: push

jobs:
  pizza:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - run: npm ci
      - run: npm test
      - run: npm run build
      - run: npm run deploy`

export const script = buildScript([
  chapter('Straight to the guests', 'Doğrudan müşteriye', [
    cue('open', 6,
      'The cook has a new recipe and serves it to everyone at once.',
      'Aşçının yeni bir tarifi var. Onu hemen herkese sunuyor.'),
    cue('salty', 7,
      'Nobody tasted it first. It is far too salty, and everyone has it.',
      'Önce kimse tadına bakmadı. Çok tuzlu olmuş ve herkesin elinde.'),
  ]),
  chapter('Build a belt', 'Bir bant kur', [
    cue('belt', 6,
      'So we build a belt. Every new recipe goes through the same steps.',
      'O zaman bir bant kuralım. Her yeni tarif aynı adımlardan geçsin.'),
    cue('steps', 7,
      'Check it, taste it, box it, serve it. Always in this order.',
      'Kontrol et, tadına bak, kutula, servis et. Hep bu sırayla.'),
    cue('fail', 8,
      'Too salty! The belt stops here. Guests keep eating yesterday’s good pizza.',
      'Çok tuzlu! Bant burada duruyor. Müşteriler dünkü güzel pizzayı yiyor.'),
    cue('pass', 8,
      'The cook uses less salt and tries again. This time it goes all the way.',
      'Aşçı tuzu azaltıp yeniden deniyor. Bu kez pizza sona kadar gidiyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 6,
      'This belt is called CI/CD. It has two halves.',
      'Bu bandın adı CI/CD. İki yarısı var.'),
    cue('ci', 7,
      'CI checks every change automatically, as soon as you write it.',
      'CI, her değişikliği yazar yazmaz kendiliğinden kontrol eder.'),
    cue('cd', 7,
      'CD takes the changes that pass and delivers them to people.',
      'CD, kontrolden geçen değişiklikleri insanlara ulaştırır.'),
    cue('code', 10,
      'These steps run on every push. If one fails, the ones after it do not run.',
      'Bu adımlar her push’ta çalışır. Biri başarısız olursa sonrakiler çalışmaz.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('blind', 8,
      'A taster notices anything odd. A test only checks what you told it to check.',
      'Tadan kişi her tuhaflığı fark eder. Test ise yalnızca söylediğine bakar.'),
    cue('recap', 6,
      'CI/CD in one line: check every change, then deliver it the same way.',
      'Tek cümleyle CI/CD: her değişikliği dene, hep aynı yoldan ulaştır.'),
  ]),
])
