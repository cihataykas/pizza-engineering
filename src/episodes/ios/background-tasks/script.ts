import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `let request = BGAppRefreshTaskRequest(identifier: "shop.pizza.menu")
request.earliestBeginDate = Date(timeIntervalSinceNow: 60 * 60)

// Not in the next hour. After that, iOS picks the moment.
try BGTaskScheduler.shared.submit(request)`

export const script = buildScript([
  chapter('Lights out', 'Işıklar sönüyor', [
    cue('open', 6.5,
      'It is evening and the shutter comes down. The cook still wants to do a lot.',
      'Akşam oluyor, kepenk iniyor. Aşçının daha yapacak çok işi var.'),
    cue('off', 7.5,
      'But soon the caretaker of the building turns off our light. Everything stops where it is.',
      'Ama bina görevlisi az sonra ışığımızı kapatıyor. Her şey olduğu yerde kalıyor.'),
    cue('why', 5.5,
      'There is a good reason. The whole building runs on one battery.',
      'Bunun iyi bir nedeni var. Bütün bina tek bir pille çalışıyor.'),
  ]),
  chapter('Ask the caretaker', 'Görevliye sor', [
    cue('finish', 7.5,
      'So the cook asks for a moment. Fine, says the caretaker: finish this pizza, then stop.',
      'Aşçı biraz süre istiyor. Görevli “olur” diyor, “bu pizzayı bitir, sonra dur.”'),
    cue('note', 6,
      'For tomorrow’s dough, the cook leaves a note: please wake me later.',
      'Yarının hamuru için aşçı bir not bırakıyor: beni sonra uyandır.'),
    cue('night', 8,
      'At night the battery is charging. The caretaker picks this moment and turns our light on again.',
      'Gece pil doluyor. Görevli bu anı seçiyor ve ışığımızı kısa bir süre açıyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 8,
      'An iPhone app that leaves the screen is soon suspended. It stays in memory, but it does nothing.',
      'Ekrandan çıkan bir iPhone uygulaması kısa sürede suspended olur. Bellekte durur ama hiçbir şey yapmaz.'),
    cue('extra', 7,
      'It can ask for a little extra time to finish something short, like saving your work.',
      'Kısa bir işi bitirmek için biraz ek süre isteyebilir. Yaptığını kaydetmek gibi.'),
    cue('later', 7.5,
      'And it can ask for a background task, like fetching news. iOS decides when it runs.',
      'Bir de background task isteyebilir, yeni haberleri almak gibi. Ne zaman çalışacağına iOS karar verir.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('maybe', 8,
      'Our caretaker comes every night. iOS promises nothing: an app you rarely open may wait very long.',
      'Bizim görevli her gece gelir. iOS söz vermez: az açtığın bir uygulama uzun süre bekleyebilir.'),
    cue('recap', 7.5,
      'Background tasks in one line: finish quickly, ask for later, and let the system choose when.',
      'Tek cümleyle background task: çabuk bitir, sonrası için izin iste, zamanı sistem seçsin.'),
  ]),
])
