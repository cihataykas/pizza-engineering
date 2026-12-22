import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `import cluster from 'node:cluster'
import { createServer } from 'node:http'
import { availableParallelism } from 'node:os'

if (cluster.isPrimary) {
  for (let i = 0; i < availableParallelism(); i++) cluster.fork()

  // One is gone? Start a new one.
  cluster.on('exit', () => cluster.fork())
} else {
  createServer((req, res) => {
    res.end(\`Waiter \${process.pid} is here\`)
  }).listen(3000)
}`

export const script = buildScript([
  chapter('Four rooms, one waiter', 'Dört salon, tek garson', [
    cue('open', 6,
      'The shop has grown to four rooms. But there is still only one waiter.',
      'Dükkân büyüdü, dört salonu oldu. Ama garson hâlâ tek.'),
    cue('dark', 5,
      'One room is full. In the other three, the light is off.',
      'Bir salon dolu. Öbür üçünde ışık kapalı.'),
    cue('line', 5,
      'Outside, the line gets longer and longer.',
      'Dışarıda kuyruk uzadıkça uzuyor.'),
  ]),
  chapter('Four waiters, one door', 'Dört garson, tek kapı', [
    cue('four', 5.5,
      'Let us give every room its own waiter, with their own notepad.',
      'Her salona kendi garsonunu verelim. Her birinin kendi defteri olsun.'),
    cue('door', 6.5,
      'There is still one door. The owner sends each new guest to the next room.',
      'Kapı hâlâ tek. Dükkân sahibi her yeni müşteriyi sıradaki salona gönderiyor.'),
    cue('replace', 6.5,
      'If one waiter falls ill, only that room stops. The owner calls a new one.',
      'Bir garson hastalanırsa yalnızca o salon durur. Dükkân sahibi yenisini çağırır.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7.5,
      'In Node.js this is a cluster: the same program runs several times, as separate processes.',
      'Node.js’te bunun adı cluster: aynı program birkaç kez, ayrı process’ler olarak çalışır.'),
    cue('own', 7.5,
      'Each process has its own event loop and memory. They share the port, the door of a server.',
      'Her process’in kendi event loop’u ve belleği vardır. Ortak olan port’tur, yani sunucunun kapısı.'),
    cue('threads', 7,
      'Worker threads are helpers inside one program. A cluster is several whole programs.',
      'Worker thread’ler tek programın içindeki yardımcılardır. Cluster ise birkaç bütün programdır.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('memory', 8,
      'Waiters can look at each other’s notepads. Processes cannot, so shared notes go in a database.',
      'Garsonlar birbirinin defterine bakabilir. Process’ler bakamaz, ortak notlar bir veritabanına yazılır.'),
    cue('recap', 6,
      'Cluster in one line: the same program several times, behind one door.',
      'Tek cümleyle cluster: aynı program birkaç kez, tek kapının arkasında.'),
  ]),
])
