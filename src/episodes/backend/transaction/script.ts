import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `BEGIN;

UPDATE guests SET money = money - 90 WHERE name = 'Ada';
UPDATE till   SET money = money + 90;
INSERT INTO orders (guest, pizza) VALUES ('Ada', 'Napoli');

COMMIT;  -- keep it all. ROLLBACK would undo it all.`

export const script = buildScript([
  chapter('Half a deal', 'Yarım kalan alışveriş', [
    cue('open', 6,
      'Ada pays 90 for a pizza. The money goes into the till.',
      'Ada pizza için 90 ödüyor. Para kasaya giriyor.'),
    cue('fail', 7,
      'Then the oven breaks. The money is gone, and there is no pizza.',
      'Sonra fırın bozuluyor. Para gitti ama ortada pizza yok.'),
    cue('half', 6,
      'Only half of the deal happened. Nobody wants that.',
      'Alışverişin yalnızca yarısı oldu. Bunu kimse istemez.'),
  ]),
  chapter('All or nothing', 'Ya hep ya hiç', [
    cue('tray', 7,
      'New rule: the money waits on a tray until the pizza is ready.',
      'Yeni kural: Pizza hazır olana kadar para tepside bekler.'),
    cue('undo', 7,
      'If the oven breaks now, Ada gets the money back. Nothing has changed.',
      'Fırın şimdi bozulursa Ada parasını geri alır. Hiçbir şey değişmemiş olur.'),
    cue('done', 7,
      'If all goes well, money and pizza change hands at the same moment.',
      'Her şey yolundaysa para ve pizza aynı anda el değiştirir.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      'This is called a transaction: a few steps that count as one.',
      'Bunun adı transaction: tek adım sayılan birkaç adım.'),
    cue('words', 7,
      'Commit means keep it all. Rollback means undo it all.',
      'Commit, hepsini kalıcı yap demek. Rollback, hepsini geri al demek.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('others', 8,
      'Everyone can see our tray. In a database, others do not see the half-done work.',
      'Bizim tepsiyi herkes görür. Database’de ise yarım kalan işi başkaları görmez.'),
    cue('outside', 8,
      'And a rollback only works inside the database. It cannot take back a sent email.',
      'Rollback yalnızca database’in içinde işler. Gönderdiğin e-postayı geri alamaz.'),
    cue('recap', 6,
      'Transaction in one line: all of the steps, or none of them.',
      'Tek cümleyle transaction: adımların ya hepsi olur ya hiçbiri.'),
  ]),
])
