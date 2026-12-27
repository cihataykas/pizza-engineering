import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `function openTable(table) {
  const stop = new AbortController()
  const clock = setInterval(() => table.refresh(), 60_000)
  window.addEventListener('resize', () => table.draw(), { signal: stop.signal })

  // Whoever opens the table gets the way to close it.
  return () => {
    clearInterval(clock)
    stop.abort()
  }
}

// In React, an effect returns the same kind of function:
useEffect(() => openTable(table), [table])`

export const script = buildScript([
  chapter('The cleaner', 'Temizlikçi', [
    cue('open', 7.5,
      'All day long, a cleaner walks through the shop and takes away what nobody needs any more.',
      'Dükkânda bütün gün bir temizlikçi dolaşıyor ve artık kimseye lazım olmayanı götürüyor.'),
    cue('string', 8.5,
      'But how does the cleaner know? Easy: if there is still a string on it, somebody holds it. Then it stays.',
      'Peki nereden biliyor? Kolay: bir şeye hâlâ ip bağlıysa onu tutan biri vardır. O zaman yerinde kalır.'),
    cue('full', 8,
      'The guests go home, but some strings stay tied. Day after day, the shop gets fuller and slower.',
      'Müşteriler eve gidiyor ama bazı ipler bağlı kalıyor. Dükkân her gün biraz daha doluyor ve yavaşlıyor.'),
  ]),
  chapter('Who is still holding on?', 'Hâlâ kim tutuyor?', [
    cue('timer', 8.5,
      'There is an alarm clock that nobody turned off. Every minute, it rings for a guest who left long ago.',
      'Bir çalar saat var, kimse kapatmamış. Çoktan gitmiş bir müşteri için her dakika çalıyor.'),
    cue('bell', 6,
      'There is a bell with a wire to a table that is not even there any more.',
      'Bir zil var, teli artık yerinde bile olmayan bir masaya gidiyor.'),
    cue('drawer', 6,
      'And there is a drawer where every slip goes in, but none ever comes out.',
      'Bir de çekmece var. Her fiş içine giriyor ama hiçbiri çıkmıyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 8,
      'The cleaner is the garbage collector. Things that stay although nobody needs them are a memory leak.',
      'Temizlikçinin adı garbage collector. Kimseye lazım olmadığı hâlde kalan şeylere ise memory leak denir.'),
    cue('untie', 9,
      'So whoever ties a string must also untie it: stop the timer, remove the event listener, give the cache a limit.',
      'İpi bağlayan çözmeli de: timer’ı durdur, event listener’ı kaldır, cache’e bir sınır koy.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('find', 9.5,
      'How do you find a leak? Open and close the same page ten times. If the memory grows every time, something stays behind.',
      'Leak nasıl bulunur? Aynı sayfayı on kez açıp kapat. Bellek her seferinde büyüyorsa geride bir şey kalıyor.'),
    cue('snap', 11,
      'Then take two photos of the memory in the browser, before and after. They are called heap snapshots, and they show who holds the string.',
      'Sonra tarayıcıda belleğin iki fotoğrafını çek, önce ve sonra. Bunlar heap snapshot’tır ve ipi kimin tuttuğunu gösterir.'),
    cue('recap', 6,
      'Memory leaks in one line: what you do not let go, nobody can clean up.',
      'Tek cümleyle memory leak: bırakmadığın şeyi kimse temizleyemez.'),
  ]),
])
