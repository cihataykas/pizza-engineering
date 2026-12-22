import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `val needs = Constraints.Builder()
    .setRequiredNetworkType(NetworkType.UNMETERED)
    .setRequiresCharging(true)
    .build()

val job = OneTimeWorkRequestBuilder<SendPhotosWorker>()
    .setConstraints(needs)
    .build()

WorkManager.getInstance(context).enqueue(job)`

export const script = buildScript([
  chapter('The lights go out', 'Işıklar sönüyor', [
    cue('open', 7,
      'In the evening the cook starts a long job: sending ten photos to the main office.',
      'Akşam aşçı uzun bir işe başlıyor: merkeze on fotoğraf gönderecek.'),
    cue('off', 6.5,
      'Then the lights go out. The job stops in the middle, and the cook goes home.',
      'Derken ışıklar sönüyor. İş yarıda kalıyor, aşçı da eve gidiyor.'),
    cue('lost', 6.5,
      'In the morning nobody remembers it. The job was only in the cook’s head.',
      'Sabah bunu kimse hatırlamıyor. İş yalnızca aşçının aklındaydı.'),
  ]),
  chapter('A card on the board', 'Panoda bir kart', [
    cue('card', 7,
      'This time we write a card and pin it to the board: what to do, and what it needs.',
      'Bu kez bir kart yazıp panoya asıyoruz: ne yapılacak, bunun için ne gerekiyor?'),
    cue('wait', 6.5,
      'There is no internet yet, so the card waits. It stays there even in the dark.',
      'Henüz internet yok, kart da bekliyor. Karanlıkta bile yerinde duruyor.'),
    cue('done', 6.5,
      'Now there is internet, and power too. The owner sees it and calls the cook.',
      'Artık internet de var elektrik de. Dükkân sahibi bunu görüp aşçıyı çağırıyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7.5,
      'On Android this board is called WorkManager. It saves the jobs, so they survive a restart.',
      'Android’de bu panonun adı WorkManager. İşleri kaydeder, telefon yeniden başlasa da kaybolmazlar.'),
    cue('needs', 6.5,
      'What a job needs is called a constraint: Wi-Fi, charging or enough battery.',
      'İşin ihtiyaç duyduğu şeye constraint denir: Wi-Fi, şarjda olmak ya da yeterli pil.'),
    cue('retry', 7,
      'It did not work? The job can ask for another try, and each time the wait gets longer.',
      'Olmadı mı? İş yeniden denenmek isteyebilir. Her seferinde bekleme biraz daha uzar.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('time', 8,
      'Our owner can say: at eight sharp. WorkManager cannot. Android picks the moment, to save battery.',
      'Dükkân sahibi “tam sekizde” diyebilir. WorkManager diyemez. Android pili korumak için anı kendi seçer.'),
    cue('recap', 7,
      'WorkManager in one line: write the job down, and it is done when the moment is right.',
      'Tek cümleyle WorkManager: işi yaz, uygun an gelince yapılsın.'),
  ]),
])
