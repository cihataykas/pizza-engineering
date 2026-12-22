import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `suspend fun makePizza(name: String): Pizza {
    val dough = prepare(name)
    delay(10.minutes) // Waits here, but holds no thread.
    return finish(dough)
}

fun startOrders() {
    viewModelScope.launch { serve(makePizza("Napoli")) }
    viewModelScope.launch { serve(makePizza("Verdura")) }
}`

export const script = buildScript([
  chapter('Watching the oven', 'Fırını beklemek', [
    cue('open', 6.5,
      'The first pizza is in the oven. The cook stands in front of it and waits.',
      'İlk pizza fırında. Aşçı da fırının önünde dikilip bekliyor.'),
    cue('stuck', 6,
      'Two more orders arrive. The cook has free hands, but does not move.',
      'İki sipariş daha geliyor. Aşçının elleri boş ama yerinden kıpırdamıyor.'),
    cue('many', 6.5,
      'One cook for every order? The kitchen would soon be full of cooks who wait.',
      'Her siparişe bir aşçı mı? Mutfak kısa sürede bekleyen aşçılarla dolardı.'),
  ]),
  chapter('A bookmark', 'Bir ayraç', [
    cue('mark', 7.5,
      'Let us put a bookmark in the job: go on from here when it is baked. Now the cook is free.',
      'İşin arasına bir ayraç koyalım: pişince buradan devam et. Artık aşçı serbest.'),
    cue('next', 5,
      'The cook starts the second order, and then the third.',
      'Aşçı ikinci siparişe başlıyor, ardından üçüncüye.'),
    cue('resume', 7,
      'Ding! The first pizza is baked. The cook opens job 1 at the bookmark and finishes it.',
      'Çın! İlk pizza pişti. Aşçı 1. işi ayracın olduğu yerden açıp bitiriyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 6.5,
      'In Kotlin, the language of Android, a job like this is called a coroutine.',
      'Android’in dili Kotlin’de böyle bir işe coroutine denir.'),
    cue('suspend', 6.5,
      'It stops at the bookmark: that is suspend. Later it goes on: that is resume.',
      'Ayraçta durmasına suspend denir. Sonra devam etmesine resume.'),
    cue('thread', 7,
      'The cook is a thread. A waiting coroutine does not hold one, so thousands can wait.',
      'Aşçı bir thread’dir. Bekleyen coroutine onu meşgul etmez, bu yüzden binlercesi bekleyebilir.'),
    cue('scope', 8,
      'Every coroutine lives in a scope, for example a screen. If that closes, its jobs are cancelled.',
      'Her coroutine bir scope içinde yaşar, örneğin bir ekranda. Ekran kapanınca işleri de iptal edilir.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('heavy', 6.5,
      'A bookmark only helps while you wait. Heavy work still keeps a thread busy.',
      'Ayraç yalnızca beklerken işe yarar. Ağır iş yine bir thread’i meşgul eder.'),
    cue('recap', 6,
      'Coroutines in one line: jobs that can pause without holding anybody up.',
      'Tek cümleyle coroutine: kimseyi oyalamadan durup sonra devam edebilen iş.'),
  ]),
])
