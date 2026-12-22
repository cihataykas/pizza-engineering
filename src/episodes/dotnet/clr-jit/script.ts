import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `using System.Diagnostics;

static long Time(Action work)
{
    var watch = Stopwatch.StartNew();
    work();
    return watch.ElapsedTicks;
}

static void Bake() => Math.Sqrt(42);

Console.WriteLine(Time(Bake)); // first call: the JIT translates it, then it runs
Console.WriteLine(Time(Bake)); // second call: the machine code is already there`

export const script = buildScript([
  chapter('One recipe, many kitchens', 'Tek tarif, çok mutfak', [
    cue('open', 7,
      'We write one recipe for all our kitchens. But every kitchen speaks its own language.',
      'Bütün mutfaklarımız için tek bir tarif yazıyoruz. Ama her mutfağın dili başka.'),
    cue('stuck', 6,
      'The cook here looks at it and cannot read a word. The oven stays empty.',
      'Buradaki aşçı bakıyor ama tek kelime anlamıyor. Fırın boş kalıyor.'),
    cue('all', 7.5,
      'Write it again for every kitchen? Then every small change means writing them all again.',
      'Her mutfak için ayrı ayrı mı yazalım? O zaman her küçük değişiklikte hepsini yeniden yazarız.'),
  ]),
  chapter('A translator on the spot', 'Yerinde bir çevirmen', [
    cue('plain', 7,
      'So we send one simple in-between version. And in every kitchen sits a translator.',
      'O yüzden sade bir ara dilde tek sürüm gönderiyoruz. Her mutfakta da bir çevirmen oturuyor.'),
    cue('first', 7.5,
      'When a page is needed for the first time, the translator translates it. That takes a moment.',
      'Bir sayfa ilk kez lazım olunca çevirmen onu çeviriyor. Bu biraz sürüyor.'),
    cue('next', 6,
      'Then it hangs on the wall. From now on, the cook can start at once.',
      'Sonra çeviri duvara asılıyor. Artık aşçı hemen başlayabiliyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('dotnet', 8,
      'This kitchen is .NET. For a few years it was called .NET Core. Its best known language is C#.',
      'Bu mutfağın adı .NET. Birkaç yıl .NET Core denmişti. En bilinen dili C#’tır.'),
    cue('il', 7.5,
      'Your C# code is turned into IL, the in-between language. The CLR is the part that runs it.',
      'Yazdığın C# kodu ara dil olan IL’e çevrilir. Onu çalıştıran kısım CLR’dir.'),
    cue('jit', 8,
      'The JIT is the translator. It turns each piece of code into machine code when it is first used.',
      'Çevirmenin adı JIT. Her kod parçasını ilk kullanıldığında makine koduna çevirir.'),
    cue('tier', 7.5,
      'Is a piece used again and again? Then the JIT makes a second version, which runs faster.',
      'Bir parça tekrar tekrar mı kullanılıyor? O zaman JIT daha hızlı çalışan ikinci bir sürüm yapar.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('stop', 8,
      'A page on the wall stays for years. Machine code from the JIT is gone when the program stops.',
      'Duvardaki sayfa yıllarca kalır. JIT’in makine kodu ise program durunca gider.'),
    cue('recap', 7,
      'CLR and JIT in one line: send one version, translate it where and when it is needed.',
      'Tek cümleyle CLR ve JIT: tek sürüm gönder, gereken yerde ve gerektiği anda çevrilsin.'),
  ]),
])
