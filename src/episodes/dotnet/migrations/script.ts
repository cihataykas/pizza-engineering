import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `public partial class AddAddress : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<string>(
            name: "Address", table: "Orders", nullable: true);
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropColumn(name: "Address", table: "Orders");
    }
}`

export const script = buildScript([
  chapter('The missing column', 'Eksik sütun', [
    cue('open', 7,
      'From today we deliver to your home. But our notebook has no column for the address.',
      'Bugünden sonra eve servis var. Ama defterimizde adres için sütun yok.'),
    cue('hand', 5.5,
      'The owner draws one by hand. In this shop, everything works.',
      'Dükkân sahibi elle bir sütun çiziyor. Bu dükkânda her şey yolunda.'),
    cue('others', 7,
      'But our other two shops have their own notebooks. There, the column is still missing.',
      'Ama diğer iki dükkânın defteri ayrı. Orada sütun hâlâ yok.'),
  ]),
  chapter('Cards with numbers', 'Numaralı kartlar', [
    cue('card', 7,
      'So we write every change on a card with a number. Card 3 says: add the address.',
      'Her değişikliği numaralı bir karta yazıyoruz. 3. kartta şu yazıyor: adresi ekle.'),
    cue('with', 7.5,
      'The cards travel with the recipes. A shop that gets the new recipe gets the cards too.',
      'Kartlar tariflerle birlikte gidiyor. Yeni tarifi alan dükkân kartları da alıyor.'),
    cue('run', 6.5,
      'Each notebook knows its last card, and gets only the missing ones, in order.',
      'Her defter son kartını biliyor. Yalnızca eksik olanlar, sırayla uygulanıyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 8,
      'In EF Core these cards are called migrations. You change a class, and EF Core writes the card.',
      'EF Core’da bu kartlara migration denir. Sen class’ı değiştirirsin, kartı EF Core yazar.'),
    cue('history', 7.5,
      'The database keeps a small table of the ones that have run. So each one runs only once.',
      'Veritabanı, çalışmış olanları küçük bir tabloda tutar. Böylece her biri yalnızca bir kez çalışır.'),
    cue('fresh', 7.5,
      'They are kept with the code. So even a brand-new database can be built, from card 1 onwards.',
      'Kodla birlikte saklanırlar. Yepyeni bir veritabanı bile 1. karttan başlayarak kurulabilir.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('danger', 8,
      'Torn paper can be glued. A dropped column takes its data with it. Read the card, make a backup.',
      'Yırtılan kâğıt yapıştırılır. Silinen sütun verisini de götürür. Kartı oku ve yedek al.'),
    cue('recap', 7.5,
      'Migrations in one line: change every database in the same small steps, in the same order.',
      'Tek cümleyle migration: her veritabanını aynı küçük adımlarla, aynı sırada değiştir.'),
  ]),
])
