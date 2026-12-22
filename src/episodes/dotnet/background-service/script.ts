import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `public class DoughService(ILogger<DoughService> logger) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        using var timer = new PeriodicTimer(TimeSpan.FromMinutes(1));
        while (await timer.WaitForNextTickAsync(stoppingToken))
        {
            logger.LogInformation("Checking the dough");
        }
    }
}

// In Program.cs
builder.Services.AddHostedService<DoughService>();`

export const script = buildScript([
  chapter('No more dough', 'Hamur bitti', [
    cue('open', 6,
      'The shop is full. Every pizza takes a ball of dough from the tub.',
      'Dükkân dolu. Her pizza için kaptan bir top hamur alınıyor.'),
    cue('empty', 6,
      'Then the tub is empty. The cook has to stop and make new dough first.',
      'Sonra kap boşalıyor. Aşçı durup önce yeni hamur yapmak zorunda.'),
    cue('queue', 6.5,
      'Nobody gets a pizza now. Everybody waits for work they did not even ask for.',
      'Artık kimse pizza alamıyor. Herkes, istemediği bir işin bitmesini bekliyor.'),
  ]),
  chapter('Someone in the back', 'Arkada biri', [
    cue('back', 7,
      'So cook 2 works in the back room and makes dough all day. No guest has to ask for it.',
      'Aşçı 2 artık arka odada bütün gün hamur yapıyor. Bunu hiçbir müşterinin istemesi gerekmiyor.'),
    cue('full', 7.5,
      'Is the tub full? Then cook 2 rests and looks again later. In front, the work never stops.',
      'Kap doluysa aşçı 2 dinleniyor, sonra yine bakıyor. Öndeki iş hiç durmuyor.'),
    cue('close', 7.5,
      'At closing time the owner says: please stop. Cook 2 finishes the last ball and cleans up.',
      'Kapanışta dükkân sahibi haber veriyor: artık bırak. Aşçı 2 son topu bitirip toparlanıyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 8,
      'In .NET this is a background service. It starts with the program and runs beside the requests.',
      '.NET’te bunun adı background service. Programla birlikte başlar, isteklerin yanında çalışır.'),
    cue('use', 7,
      'It sends emails, deletes old files or loads new prices. Nobody has to wait for it.',
      'E-posta gönderir, eski dosyaları siler, yeni fiyatları alır. Kimse onu beklemez.'),
    cue('stop', 7,
      'When the program shuts down, the service gets a signal and a little time to finish.',
      'Program kapanırken service bir işaret ve işini bitirecek kısa bir süre alır.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('crash', 7.5,
      'Dough survives a power cut. Work that is only in memory does not. Write important jobs down.',
      'Elektrik kesilince hamur kaybolmaz. Yalnızca bellekte duran iş kaybolur. Önemli işleri kaydet.'),
    cue('recap', 8,
      'Background service in one line: work that runs beside the requests, while no guest waits for it.',
      'Tek cümleyle background service: isteklerin yanında süren, kimsenin beklemediği iş.'),
  ]),
])
