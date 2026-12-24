import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `const way = (t) => t * t // meters after t seconds

// The slope at one moment, measured over a tiny step.
function derivative(f, x, step = 0.0001) {
  return (f(x + step) - f(x - step)) / (2 * step)
}

derivative(way, 3) // about 6: six meters a second`

export const script = buildScript([
  chapter('How fast right now?', 'Şu anda ne kadar hızlı?', [
    cue('open', 7,
      'The courier’s scooter gets faster and faster. How fast was it exactly at second 3?',
      'Kuryenin scooter’ı gittikçe hızlanıyor. Tam 3. saniyede ne kadar hızlıydı?'),
    cue('one', 7.5,
      'After 3 seconds it had gone 9 meters, after 4 seconds 16. That is 7 meters in one second.',
      '3 saniyede 9 metre, 4 saniyede 16 metre gitmişti. Yani bir saniyede 7 metre.'),
    cue('but', 6,
      'But it got faster during that second too. So 7 is only an average.',
      'Ama o saniyenin içinde de hızlandı. Yani 7 yalnızca bir ortalama.'),
  ]),
  chapter('Look closer', 'Daha yakından bak', [
    cue('half', 7,
      'So let us take a shorter piece. From second 3 to 3.5 it is 6.5 meters a second.',
      'Daha kısa bir parça alalım. 3. saniyeden 3,5’e kadar saniyede 6,5 metre.'),
    cue('tiny', 8.5,
      'Up to 3.1 it is 6.1, up to 3.01 it is 6.01. The number goes to 6.',
      '3,1’e kadar 6,1. 3,01’e kadar 6,01. Sayı 6’ya gidiyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 6.5,
      'This is called the derivative: how fast something changes at one moment.',
      'Buna derivative, Türkçesiyle türev denir: bir şeyin tek bir anda ne kadar hızlı değiştiği.'),
    cue('slope', 7,
      'On the curve it is the slope. The closer you look, the straighter the curve gets.',
      'Eğride bu, eğimdir. Ne kadar yakından bakarsan eğri o kadar düz görünür.'),
    cue('write', 6.5,
      'It is written like this: a tiny piece of way, divided by a tiny piece of time.',
      'Şöyle yazılır: minicik bir yol parçası, bölü minicik bir zaman parçası.'),
  ]),
  chapter('Where engineers use it', 'Mühendis bunu nerede kullanır?', [
    cue('use1', 7.5,
      'An alarm can watch the slope. Few errors yet, but they grow fast? Then it rings early.',
      'Bir alarm eğime bakabilir. Hata az ama hızla mı artıyor? O zaman erkenden çalar.'),
    cue('use2', 8.5,
      'A game uses it twice. Speed is the slope of the place. How hard you speed up is the slope of the speed.',
      'Oyunda iki kez işe yarar: Hız, yerin eğimidir. Ne kadar gaz verdiğin de hızın eğimidir.'),
    cue('use3', 7.5,
      'AI training works out a slope for every knob and turns it downhill, until it is almost flat.',
      'Yapay zekâ eğitilirken her düğmenin eğimi bulunur. Düğme, eğim neredeyse sıfır olana dek çevrilir.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('jump', 8,
      'Measured numbers jump, so programs smooth them first. And at a sharp corner there is no one slope.',
      'Ölçülen sayılar zıplar, programlar önce onları yumuşatır. Sivri bir köşede ise tek bir eğim yoktur.'),
    cue('recap', 5.5,
      'Derivative in one line: how fast is it changing right now?',
      'Tek cümleyle derivative: Şu anda ne kadar hızlı değişiyor?'),
  ]),
])
