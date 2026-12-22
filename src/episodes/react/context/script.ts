import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `const Light = createContext('day')

function Shop() {
  return (
    <Light value="candles">
      <Kitchen />
    </Light>
  )
}

function Cook() {
  const light = useContext(Light)
}`

export const script = buildScript([
  chapter('From hand to hand', 'Elden ele', [
    cue('open', 7,
      'The owner has news: tonight we light candles. Only the cook at the far end needs it.',
      'Dükkân sahibinin bir haberi var: bu akşam mum yakıyoruz. Haber yalnızca en uçtaki aşçıya lazım.'),
    cue('pass', 7,
      'The note goes from hand to hand. Three people carry it, but none of them needs it.',
      'Not elden ele geçiyor. Üç kişi onu taşıyor ama hiçbirine lazım değil.'),
    cue('more', 6.5,
      'Tomorrow there are more notes. Soon everyone in the middle has full hands.',
      'Yarın daha çok not olacak. Kısa sürede ortadaki herkesin eli doluyor.'),
  ]),
  chapter('Say it once', 'Bir kez söyle', [
    cue('speaker', 7,
      'Let us use a radio channel. The owner says it once, and the cook has an earpiece.',
      'Bir telsiz kanalı kuralım. Dükkân sahibi bir kez söylesin, aşçıda da kulaklık olsun.'),
    cue('free', 6.5,
      'The people in the middle carry nothing now. They just do their own work.',
      'Ortadakiler artık hiçbir şey taşımıyor. Kendi işlerini yapıyorlar.'),
    cue('change', 5,
      'The plan changes? Everyone who listens knows it at once.',
      'Plan mı değişti? Dinleyen herkes anında öğrenir.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('drilling', 7,
      'Passing props through components that do not need them is called prop drilling.',
      'Props’u, ona ihtiyacı olmayan component’lerin içinden geçirmeye prop drilling denir.'),
    cue('name', 6.5,
      'The radio channel is called context. Any component below can listen to it.',
      'Telsiz kanalının adı context. Aşağıdaki her component onu dinleyebilir.'),
    cue('good', 7,
      'It is good for things that many need: the language, the colors, who is logged in.',
      'Çok kişiye lazım olan şeyler için iyidir: dil, renkler, kimin giriş yaptığı.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('cost', 8,
      'Every listener renders again when the value changes. For one or two steps, plain props are clearer.',
      'Değer değişince bütün dinleyenler yeniden render edilir. Bir iki adım için düz props daha anlaşılırdır.'),
    cue('recap', 6.5,
      'Context in one line: say it once at the top, and hear it anywhere below.',
      'Tek cümleyle context: yukarıda bir kez söyle, aşağıda her yerden duy.'),
  ]),
])
