import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `var app = builder.Build();

app.Use(async (context, next) =>          // door 1
{
    var watch = Stopwatch.StartNew();
    await next(context);                  // through the other doors and back
    app.Logger.LogInformation("{Time} ms", watch.ElapsedMilliseconds);
});
app.UseAuthentication();                  // door 2: who is it?
app.UseAuthorization();                   // door 3: may they do this?

app.MapGet("/pizza", () => "Napoli").RequireAuthorization();
app.Run();`

export const script = buildScript([
  chapter('Straight to the cook', 'Doğrudan aşçıya', [
    cue('open', 7,
      'Every order goes straight to the cook, even from people who are not on our list.',
      'Her sipariş doğrudan aşçıya gidiyor. Listemizde olmayanlarınki bile.'),
    cue('checks', 7,
      'So the cook checks names and writes down times, again and again, for every order.',
      'Aşçı da her siparişte yeniden isim kontrol ediyor, saat yazıyor.'),
    cue('forget', 5.5,
      'Meanwhile the pizza burns. And one day, a check is forgotten.',
      'Bu arada pizza yanıyor. Bir gün de kontrol unutuluyor.'),
  ]),
  chapter('A corridor with doors', 'Kapılı bir koridor', [
    cue('in', 8,
      'So we build a corridor. Door 1 notes the time, door 2 checks the name, then comes the kitchen.',
      'Bir koridor yapıyoruz. 1. kapı saati yazıyor, 2. kapı isme bakıyor, sonra mutfak geliyor.'),
    cue('out', 7,
      'The pizza comes back the same way: door 2, then door 1, which notes how long it took.',
      'Pizza aynı yoldan dönüyor: önce 2. kapı, sonra 1. kapı. O da ne kadar sürdüğünü yazıyor.'),
    cue('back', 6.5,
      'Not on the list? Door 2 sends the order back. The kitchen never hears of it.',
      'İsim listede yok mu? 2. kapı siparişi geri çeviriyor. Mutfağın haberi bile olmuyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7.5,
      'ASP.NET Core is the part of .NET for the web. There, this is called the request pipeline.',
      'ASP.NET Core, .NET’in web için olan parçasıdır. Orada buna request pipeline denir.'),
    cue('middle', 7,
      'Each door is a middleware. It can look, add something, pass it on, or stop it.',
      'Her kapı bir middleware’dir. Bakabilir, bir şey ekleyebilir, geçirebilir ya da durdurabilir.'),
    cue('order', 7,
      'The order matters. First find out who it is. Only then decide what they may do.',
      'Sıra önemlidir. Önce kim olduğunu öğren. Ne yapabileceğine ancak sonra karar ver.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('lines', 8,
      'Real doors stay where they are. In code, one line in the wrong place and the check is too late.',
      'Gerçek kapıların yeri bellidir. Kodda bir satır yanlış yerdeyse kontrol geç kalır.'),
    cue('recap', 7.5,
      'Request pipeline in one line: in through every door, and back out through the same ones.',
      'Tek cümleyle request pipeline: her kapıdan gir, aynı kapılardan geri çık.'),
  ]),
])
