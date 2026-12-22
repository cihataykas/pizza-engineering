import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `var builder = WebApplication.CreateBuilder(args);

builder.Services.AddSingleton<Oven>();        // one for the whole program
builder.Services.AddScoped<CuttingBoard>();   // one for every request
builder.Services.AddTransient<Gloves>();      // a new one every time

var app = builder.Build();

app.MapPost("/orders", (Oven oven, CuttingBoard board, Gloves gloves) =>
    oven.Bake(board.Prepare(gloves)));

app.Run();`

export const script = buildScript([
  chapter('One board for everyone', 'Herkese tek tahta', [
    cue('open', 6,
      'We have one cutting board for all orders. Order 1 is a pizza with fish.',
      'Bütün siparişler için tek kesme tahtamız var. 1. sipariş balıklı pizza.'),
    cue('smell', 6,
      'Order 2 wants only vegetables. But the board still smells of fish.',
      '2. sipariş yalnızca sebze istiyor. Ama tahta hâlâ balık kokuyor.'),
    cue('new', 7.5,
      'Should everything be new for each order, then? Nobody builds a new oven for every pizza.',
      'O zaman her siparişte her şey yeni mi olsun? Kimse her pizza için yeni fırın yapmaz.'),
  ]),
  chapter('How long does it stay?', 'Ne kadar kalsın?', [
    cue('oven', 7,
      'So we decide for each thing. One oven for all orders, as long as the shop is open.',
      'Her şey için ayrı karar veriyoruz. Fırın herkese bir tane, dükkân açık olduğu sürece.'),
    cue('board', 6.5,
      'One board per order. When the order is done, the board goes to the wash.',
      'Her siparişe bir tahta. Sipariş bitince tahta yıkanmaya gidiyor.'),
    cue('gloves', 6,
      'And gloves? New ones every time somebody asks, even twice in one order.',
      'Eldiven mi? Her istendiğinde yenisi. Aynı siparişte iki kez istense bile.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('single', 7,
      '.NET calls these things services. The oven is a singleton: one for the whole program.',
      '.NET bunlara service der. Fırın singleton’dır: bütün programda bir tane.'),
    cue('scoped', 7,
      'The board is scoped: one per request. Everybody who works on that request shares it.',
      'Tahta scoped’dur: her isteğe bir tane. O istek için çalışan herkes aynısını kullanır.'),
    cue('trans', 5.5,
      'The gloves are transient: a new one every time someone asks.',
      'Eldiven transient’tır: her istendiğinde yeni bir tane.'),
    cue('hold', 7.5,
      'One rule: a singleton must not keep a scoped one. Board 1 would then stay for every order.',
      'Bir kural: singleton, scoped bir şeyi elinde tutmamalı. Yoksa 1. tahta her siparişe kalır.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('see', 8,
      'A board stuck in the oven is easy to see. In code it is not, so .NET can check while you develop.',
      'Fırında kalan tahtayı herkes görür. Kodda görmek zordur, geliştirirken .NET bunu denetleyebilir.'),
    cue('recap', 7,
      'Service lifetimes in one line: is it for everyone, for one request, or for one use?',
      'Tek cümleyle service lifetime: herkese mi, bir isteğe mi, tek kullanıma mı?'),
  ]),
])
