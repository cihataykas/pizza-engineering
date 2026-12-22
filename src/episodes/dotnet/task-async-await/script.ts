import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `app.MapGet("/orders/{id}", async (int id, ShopContext db) =>
{
    // The thread is free while the database looks for the order.
    var order = await db.Orders.FindAsync(id);

    // Here a thread from the pool goes on, maybe a different one.
    return order is null ? Results.NotFound() : Results.Ok(order);
});`

export const script = buildScript([
  chapter('Cooks who only wait', 'Yalnızca bekleyen aşçılar', [
    cue('open', 7.5,
      'Two cooks, two orders. Both pizzas are in the oven, and both cooks stand there and wait.',
      'İki aşçı, iki sipariş. Pizzalar fırında, iki aşçı da başında durup bekliyor.'),
    cue('third', 6,
      'Orders 3 and 4 come in. There is room in the oven, but no cook is free.',
      '3 ve 4 numaralı siparişler geliyor. Fırında yer var ama boşta aşçı yok.'),
    cue('hire', 7,
      'We could hire more cooks. But they cost a lot, and they would only stand there too.',
      'Daha çok aşçı alabiliriz. Ama hem pahalı olur hem onlar da durup bekler.'),
  ]),
  chapter('A bench and a note', 'Bir bank ve bir not', [
    cue('note', 7.5,
      'New rule: stick a note on the oven that says what comes next, and go back to the bench.',
      'Yeni kural: sırada ne olduğunu yazan notu fırına yapıştır, sonra banka dön.'),
    cue('take', 6,
      'So cooks 1 and 2 are free again, and start orders 3 and 4 right away.',
      'Böylece aşçı 1 ve 2 yine boşta. 3 ve 4 numaralı siparişlere hemen başlıyorlar.'),
    cue('ready', 7.5,
      'Pizza 1 is ready. A free cook reads the note and finishes it. It can be a different one.',
      'Pizza 1 hazır. Boştaki bir aşçı notu okuyup işi bitiriyor. Bu başka bir aşçı da olabilir.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7.5,
      'In .NET the cooks are threads and the bench is the thread pool. A Task is a job on its way.',
      '.NET’te aşçılar thread, bank ise thread pool’dur. Task da sonucu yolda olan bir iştir.'),
    cue('await', 7.5,
      '“await” means: I am waiting here, so my thread may go. Later, one from the pool carries on.',
      '“await” şu demek: burada bekliyorum, thread’im gidebilir. Sonra pool’dan biri devam eder.'),
    cue('many', 7,
      'That is how a web server can serve many more requests with the same few threads.',
      'Böylece bir web sunucusu aynı birkaç thread’le çok daha fazla isteğe yetişir.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('fast', 7.5,
      'No pizza bakes faster this way. And kneading is work, not waiting: that cook stays busy.',
      'Bu yolla hiçbir pizza daha çabuk pişmez. Hamur yoğurmak da bekleme değil, iştir: o aşçı meşguldür.'),
    cue('recap', 7.5,
      'Task and async/await in one line: while a job waits, let the thread do something else.',
      'Tek cümleyle Task ve async/await: iş beklerken thread başka bir iş yapsın.'),
  ]),
])
