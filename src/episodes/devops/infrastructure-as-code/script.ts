import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `resource "aws_instance" "web" {
  count         = 3
  ami           = var.image
  instance_type = "t3.small"
}

# terraform plan   shows the difference
# terraform apply  makes it real`

export const script = buildScript([
  chapter('Built from memory', 'Akılda kaldığı kadar', [
    cue('open', 6,
      'We built our first shop by hand, piece by piece.',
      'İlk dükkânımızı elimizle, parça parça kurduk.'),
    cue('second', 7,
      'The second one we build from memory. A table and a lamp are missing.',
      'İkincisini aklımızda kaldığı gibi kuruyoruz. Bir masa ve bir lamba eksik.'),
    cue('which', 6,
      'Which shop is right? Nobody knows, because nobody wrote it down.',
      'Hangisi doğru? Kimse bilmiyor, çünkü hiçbir yerde yazmıyor.'),
  ]),
  chapter('Write the plan down', 'Planı yaz', [
    cue('plan', 7,
      'So we write a plan: 1 oven, 3 tables and 2 lamps.',
      'Öyleyse bir plan yazalım: 1 fırın, 3 masa, 2 lamba.'),
    cue('build', 7,
      'We build from the plan, and both shops come out the same.',
      'Dükkânları plana göre kuruyoruz. İkisi de aynı oluyor.'),
    cue('change', 8,
      'Now we want a fourth table. We change the plan, and every shop gets one.',
      'Dördüncü masayı da istiyoruz. Planı değiştiriyoruz, her dükkâna bir masa geliyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 8,
      'This is infrastructure as code: servers, networks and databases, written in a file.',
      'Bunun adı infrastructure as code: sunucular, ağlar ve veritabanları bir dosyada yazar.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('drift', 9,
      'If someone takes a table away by hand, plan and shop no longer match. That is called drift.',
      'Biri elle bir masa kaldırırsa planla dükkân birbirini tutmaz. Buna drift denir.'),
    cue('care', 9,
      'A builder asks before breaking a wall. A tool just does it, so read its list first.',
      'Usta duvarı yıkmadan önce sorar. Araç ise yapıp geçer, o yüzden önce listesini oku.'),
    cue('recap', 7,
      'In one line: write your shop in a file, and build it from that file.',
      'Tek cümleyle: dükkânını bir dosyaya yaz ve o dosyadan kur.'),
  ]),
])
