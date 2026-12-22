import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `var question = pizzas
    .Where(pizza => pizza.HasCheese && pizza.Price < 90)
    .OrderBy(pizza => pizza.Price)
    .Select(pizza => pizza.Name);

// Nothing has happened yet. ToList asks for the result.
List<string> names = question.ToList();

Console.WriteLine(string.Join(", ", names)); // Orto, Funghi, Bufala`

export const script = buildScript([
  chapter('A question and a long list', 'Bir soru ve uzun bir liste', [
    cue('open', 7.5,
      'A guest asks: which pizzas have cheese and cost less than 90? The cheapest first, please.',
      'Bir müşteri soruyor: peynirli olup 90’dan ucuz hangi pizzalar var? En ucuzu başta olsun.'),
    cue('steps', 6.5,
      'The waiter takes card after card, writes, crosses out, and starts a new list.',
      'Garson kartlara tek tek bakıyor, yazıyor, çiziyor ve yeni bir liste yapıyor.'),
    cue('lost', 6.5,
      'It works. But in so many small steps, nobody can see what the question was.',
      'Sonuç çıkıyor. Ama bu kadar küçük adımın içinde sorunun ne olduğu görünmüyor.'),
  ]),
  chapter('Three stations', 'Üç istasyon', [
    cue('where', 7.5,
      'So we build a line. Station 1 lets through only pizzas with cheese that cost less than 90.',
      'Bir bant kuralım. 1. istasyon yalnızca peynirli ve 90’dan ucuz olanları geçiriyor.'),
    cue('sort', 6.5,
      'Station 2 puts them in order of price. Station 3 writes down only their names.',
      '2. istasyon onları fiyata göre diziyor. 3. istasyon yalnızca adlarını yazıyor.'),
    cue('idle', 7,
      'And until someone asks for the list, the line stands still. Nobody works for nothing.',
      'Listeyi isteyen yoksa bant duruyor. Boşuna iş yapılmıyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 6.5,
      'In C# this is called LINQ. The three stations are Where, OrderBy and Select.',
      'C#’ta bunun adı LINQ. Üç istasyonun adı da Where, OrderBy ve Select.'),
    cue('what', 8,
      'You describe what you want, not each small step. The same words work for lists and databases.',
      'Her küçük adımı değil, ne istediğini anlatırsın. Aynı sözcükler listede de veritabanında da çalışır.'),
    cue('deferred', 7,
      'Writing the chain does not start it. It runs when you use the result or call ToList.',
      'Zinciri yazmak onu çalıştırmaz. Sonucu kullanınca ya da ToList deyince çalışır.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('twice', 7.5,
      'A list on paper is finished. The chain runs again each time you ask, so keep the result.',
      'Kâğıttaki liste bitmiştir. Zincir ise her soruşunda baştan çalışır. O yüzden sonucu sakla.'),
    cue('recap', 6.5,
      'LINQ in one line: say what you want from a list, and get it when you ask.',
      'Tek cümleyle LINQ: listeden ne istediğini söyle, sorduğunda gelsin.'),
  ]),
])
