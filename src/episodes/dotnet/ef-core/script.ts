import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `var order = await db.Orders
    .Include(o => o.Pizzas)      // the pizzas come along, no extra trips
    .SingleAsync(o => o.Id == 7);

order.Guest = "Ada L.";
order.Pizzas.Add(new Pizza { Name = "Orto" });

// EF Core knows both changes and sends them together.
await db.SaveChangesAsync();`

export const script = buildScript([
  chapter('One order, many rows', 'Tek sipariş, çok satır', [
    cue('open', 7.5,
      'For the cook, order 7 is one thing: Ada, two pizzas. In the notebook it is three rows.',
      'Aşçı için 7 numaralı sipariş tek şeydir: Ada ve iki pizza. Defterde ise üç satırdır.'),
    cue('apart', 7.5,
      'So the cook takes every order apart, writes row after row, and later puts it together again.',
      'Aşçı her siparişi parçalara ayırıyor, satır satır yazıyor, sonra yeniden birleştiriyor.'),
    cue('slip', 6.5,
      'That takes time. And one number in the wrong row is enough for a wrong pizza.',
      'Bu zaman alıyor. Yanlış satıra yazılan tek bir sayı, yanlış pizza demek.'),
  ]),
  chapter('A clerk for the notebook', 'Deftere bir kâtip', [
    cue('clerk', 7.5,
      'So we get a clerk. “Order 7, please!” The clerk reads the rows and hands over one order.',
      'Bir kâtip alıyoruz. “7 numara, lütfen!” Kâtip satırları okuyup tek bir sipariş veriyor.'),
    cue('watch', 7,
      'Now the cook changes two things. The clerk does not write yet, but remembers both.',
      'Aşçı iki şeyi değiştiriyor. Kâtip henüz yazmıyor ama ikisini de aklında tutuyor.'),
    cue('save', 5.5,
      '“Save it!” And both changes go into the notebook together.',
      '“Kaydet!” İki değişiklik birlikte deftere geçiyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7.5,
      'This clerk is Entity Framework Core, or EF Core. It turns rows into C# objects, and back.',
      'Bu kâtibin adı Entity Framework Core, kısaca EF Core. Satırları C# nesnelerine çevirir, sonra geri.'),
    cue('track', 8,
      'Remembering is change tracking. SaveChanges sends everything together: all of it, or nothing.',
      'Aklında tutmaya change tracking denir. SaveChanges hepsini birlikte gönderir: ya hepsi ya hiçbiri.'),
    cue('sql', 7,
      'You ask in C#. EF Core turns your question into SQL, the language of the database.',
      'Sen C# ile sorarsın. EF Core sorunu veritabanının dili olan SQL’e çevirir.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('trips', 8,
      'A real clerk would complain about 51 trips for 50 orders. EF Core does not. Ask for all at once.',
      'Gerçek kâtip 50 sipariş için 51 kez gitse söylenirdi. EF Core söylenmez. Hepsini birden iste.'),
    cue('recap', 6,
      'EF Core in one line: you work with objects, it takes care of the rows.',
      'Tek cümleyle EF Core: sen nesnelerle çalış, satırlarla o ilgilensin.'),
  ]),
])
