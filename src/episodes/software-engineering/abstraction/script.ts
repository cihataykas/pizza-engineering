import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `// All the cook ever sees:
interface Oven {
  heatTo(degrees: number): Promise<void>
}

class GasOven implements Oven {
  async heatTo(degrees: number) {
    this.openGas()
    this.letInAir()
    this.lightFlame()
    await this.watchUntil(degrees)
  }
}

class ElectricOven implements Oven {
  async heatTo(degrees: number) {
    this.coils.on()
    await this.watchUntil(degrees)
  }
}

// Works with both, and knows nothing about gas or coils.
async function bake(oven: Oven) {
  await oven.heatTo(250)
}`

export const script = buildScript([
  chapter('Too many valves', 'Çok fazla vana', [
    cue('open', 8,
      'To heat the oven, the cook opens the gas, lets in air, lights the flame and watches it.',
      'Aşçı fırını ısıtmak için gazı açıyor, hava veriyor, ateşi yakıyor ve başında bekliyor.'),
    cue('hard', 7,
      'Forget one step and the pizza burns. And it is the same work every single time.',
      'Bir adımı unutursa pizza yanıyor. Üstelik her seferinde aynı iş.'),
  ]),
  chapter('Just one knob', 'Tek bir düğme', [
    cue('knob', 7,
      'So we hide all of it behind a panel. Outside there is only one knob.',
      'Biz de hepsini bir kapağın arkasına saklıyoruz. Dışarıda tek bir düğme kalıyor.'),
    cue('turn', 7,
      'Now the cook only says 250 degrees. How it gets hot is the oven’s job.',
      'Artık aşçı yalnızca “250 derece” diyor. Nasıl ısınacağı fırının işi.'),
    cue('swap', 8,
      'One day we swap the gas for electricity. Inside, everything is new. The knob stays the same.',
      'Bir gün gazdan elektriğe geçiyoruz. İçerisi tamamen yeni. Düğme ise aynı.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      'This is called abstraction: show what it does, hide how it does it.',
      'Bunun adı abstraction: ne yaptığını göster, nasıl yaptığını sakla.'),
    cue('save', 8,
      'Your phone does this too. You press Save. You never think about how a disk works.',
      'Telefonun da böyle çalışır. Kaydet’e basarsın, diskin nasıl çalıştığını düşünmezsin.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('layers', 8,
      'An oven has one panel. A computer has many layers, and each one hides the one below.',
      'Fırında tek kapak var. Bilgisayarda ise kat kat: her katman bir alttakini saklar.'),
    cue('leak', 8,
      'Sometimes the inside leaks out. The electric oven heats up slowly, so the cook must still wait.',
      'Bazen içerisi dışarı sızar. Elektrikli fırın yavaş ısınır, aşçı yine bekler.'),
    cue('much', 8,
      'And one knob can hide too much. Now nobody can heat only the top of the pizza.',
      'Tek düğme fazla şey de saklayabilir. Artık kimse pizzanın yalnızca üstünü ısıtamaz.'),
    cue('recap', 6,
      'Abstraction in one line: an easy outside for a hard inside.',
      'Tek cümleyle abstraction: zor bir iç, kolay bir dış.'),
  ]),
])
