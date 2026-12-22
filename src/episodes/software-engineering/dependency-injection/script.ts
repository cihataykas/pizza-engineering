import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `interface Oven {
  bake(pizza: string): string
}

class Cook {
  // Not "new BrickOven()" in here. The oven comes from outside.
  constructor(private oven: Oven) {}

  serve(pizza: string) {
    return this.oven.bake(pizza)
  }
}

// In the shop
const cook = new Cook(new ElectricOven())

// In a test: fast, safe, always the same
const toyOven: Oven = { bake: (pizza) => \`\${pizza}, baked\` }
expect(new Cook(toyOven).serve('Napoli')).toBe('Napoli, baked')`

export const script = buildScript([
  chapter('The built-in oven', 'Duvara örülü fırın', [
    cue('open', 7,
      'This cook builds a brick oven first, right into the counter. Always the same one.',
      'Bu aşçı önce tuğladan bir fırın örüyor, hem de tezgâha yapışık. Hep aynı fırın.'),
    cue('stuck', 7,
      'Now we buy an electric oven. But to use it, we must break the whole counter.',
      'Şimdi elektrikli bir fırın aldık. Ama kullanmak için bütün tezgâhı kırmamız gerek.'),
  ]),
  chapter('Bring it from outside', 'Dışarıdan getir', [
    cue('hand', 7,
      'So we turn it around. The cook only says: I need an oven. Someone brings one.',
      'O zaman tersini yapalım. Aşçı yalnızca “Fırın lazım” desin, biri getirsin.'),
    cue('swap', 7,
      'Brick today, electric tomorrow. The cook works in exactly the same way.',
      'Bugün tuğla, yarın elektrikli. Aşçının işi hiç değişmiyor.'),
    cue('toy', 7,
      'And for practice, we bring a toy oven. It is safe, and ready at once.',
      'Alıştırma için oyuncak fırın da getirebiliriz. Hem güvenli hem hemen hazır.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 9,
      'This is called dependency injection. The oven is the dependency. Handing it over is the injection.',
      'Bunun adı dependency injection. Fırın dependency, onu dışarıdan vermek de injection.'),
    cue('test', 8,
      'Programmers love this for tests. A fake bank goes in, so no real money moves.',
      'Yazılımcılar testte bunu çok sever. Sahte banka takılır, gerçek para hareket etmez.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('who', 8,
      'In a shop, people carry the oven. In a program, one place at the start hands out all the parts.',
      'Dükkânda fırını insanlar taşır. Programda ise en başta tek bir yer bütün parçaları dağıtır.'),
    cue('shape', 8,
      'Every part must fit: the same door, the same knob. In code, that shape is an interface.',
      'Her parça yerine uymalı: aynı kapak, aynı düğme. Kodda bu şeklin adı interface.'),
    cue('real', 8,
      'And a toy oven cannot prove everything. Bake one real pizza before you open.',
      'Oyuncak fırın da her şeyi göstermez. Açılıştan önce bir gerçek pizza pişir.'),
    cue('recap', 7,
      'Dependency injection in one line: do not build what you need, let it be handed to you.',
      'Tek cümleyle dependency injection: lazım olanı kendin yapma, sana versinler.'),
  ]),
])
