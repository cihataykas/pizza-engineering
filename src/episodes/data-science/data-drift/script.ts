import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `LIMIT = 5  # kilos

misses = [abs(needed - guess) for needed, guess in weeks]

# One bad week can be rain. Two in a row need a closer look.
if min(misses[-2:]) > LIMIT:
    ring_the_bell()

# Swap only if the new model wins on a week it has never seen
if miss(new_model, test_week) < miss(old_model, test_week):
    model = new_model`

export const script = buildScript([
  chapter('A good guess goes bad', 'İyi tahmin bozuluyor', [
    cue('open', 7.5,
      'A model guesses how much dough we need: 30 kilos a day. All summer, it is almost perfect.',
      'Bir model kaç kilo hamur gerektiğini tahmin ediyor: günde 30 kilo. Bütün yaz neredeyse kusursuz.'),
    cue('school', 7,
      'Then a school opens next door. At noon, many children want small pizzas.',
      'Sonra yan tarafta bir okul açılıyor. Öğlenleri bir sürü çocuk küçük pizza istiyor.'),
    cue('out', 7.5,
      'Now the dough runs out too early. Nobody touched the model, but its guess got worse.',
      'Artık hamur erkenden bitiyor. Modele kimse dokunmadı, ama tahmini kötüleşti.'),
  ]),
  chapter('Watch and repair', 'İzle ve onar', [
    cue('watch', 8.5,
      'So every week we write down the miss: 4 kilos, 8, 11. More than 5 twice in a row? A bell rings.',
      'Her hafta ne kadar yanıldığını yazıyoruz: 4 kilo, 8, 11. Üst üste iki kez 5’i geçerse zil çalıyor.'),
    cue('train', 7,
      'We collect new weeks, with the school in them, and train the model again.',
      'Okulun açık olduğu yeni haftaları topluyor, modeli yeniden eğitiyoruz.'),
    cue('test', 8.5,
      'First a test, with a week it has never seen. The old model misses by 11, the new one by 1. Swap!',
      'Önce hiç görmediği bir haftayla deniyoruz. Eski model 11 kilo yanılıyor, yenisi 1 kilo. Değiştir!'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 6.5,
      'This is called data drift. The model stayed the same, but the world changed.',
      'Bunun adı data drift. Model aynı kaldı, ama dünya değişti.'),
    cue('real', 7,
      'It happens to many models. Spam finds new tricks, and people buy new things.',
      'Bu birçok modelin başına gelir. Spam yeni numaralar bulur, insanlar başka şeyler alır.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('unseen', 7.5,
      'We can see the school from our window. A computer only sees numbers that slowly move.',
      'Biz okulu pencereden görüyoruz. Bilgisayar ise yalnızca yavaşça kayan sayıları görür.'),
    cue('rain', 7,
      'And not every bad week is drift. It can be one week of rain, and then all is fine.',
      'Her kötü hafta da drift değildir. Bir hafta yağmur yağar, sonra her şey düzelir.'),
    cue('broken', 7.5,
      'So do not retrain blindly. If the scale is broken, the model learns nonsense.',
      'Yani gözü kapalı yeniden eğitme. Tartı bozuksa model saçma sapan şeyler öğrenir.'),
    cue('recap', 7,
      'Data drift in one line: the world changes, so a model needs care, just like an oven.',
      'Tek cümleyle data drift: dünya değişir, model de fırın gibi bakım ister.'),
  ]),
])
