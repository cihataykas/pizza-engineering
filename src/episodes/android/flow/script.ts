import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `fun pizzaNews(): Flow<String> = flow {
    emit("Dough")
    delay(5.minutes)
    emit("In the oven")
    delay(10.minutes)
    emit("Ready")
}

// Nothing happens until somebody collects.
viewModelScope.launch {
    pizzaNews().collect { news -> show(news) }
}`

export const script = buildScript([
  chapter('One answer is not enough', 'Tek cevap yetmiyor', [
    cue('open', 6.5,
      'The guest asks about the pizza. The cook answers once: it is still dough.',
      'Müşteri pizzasını soruyor. Aşçı bir kez cevap veriyor: daha hamur.'),
    cue('old', 6.5,
      'A little later it is in the oven. But the guest still holds the old answer.',
      'Az sonra pizza fırına giriyor. Müşterinin elinde ise hâlâ eski cevap var.'),
    cue('ask', 5,
      'To know more, the guest has to ask again and again.',
      'Yenisini öğrenmek için tekrar tekrar sorması gerekiyor.'),
  ]),
  chapter('A belt to the table', 'Masaya giden bant', [
    cue('belt', 6.5,
      'Let us build a belt. Whenever something happens, the cook puts a card on it.',
      'Bir bant kuralım. Ne zaman bir şey olsa aşçı banda bir kart koysun.'),
    cue('empty', 6.5,
      'Nobody at the end? Then the belt stands still. It starts when a guest comes.',
      'Ucunda kimse yok mu? O zaman bant durur. Müşteri gelince çalışmaya başlar.'),
    cue('board', 6.5,
      'A board shows the last card all the time. Even a late guest sees it at once.',
      'Bir tabela hep son kartı gösteriyor. Geç gelen müşteri bile onu hemen görüyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      'In Kotlin this belt is called a flow. It brings many values over time, not just one.',
      'Kotlin’de bu bandın adı flow. Tek bir değer değil, zamanla pek çok değer getirir.'),
    cue('collect', 7.5,
      'Taking the values is called collect. A plain flow is cold: it only starts when you collect.',
      'Değerleri almaya collect denir. Sıradan bir flow cold’dur: ancak sen collect edince başlar.'),
    cue('state', 7.5,
      'The board is a StateFlow. It always has the latest value, and that is what a screen needs.',
      'Tabelanın adı StateFlow. En son değer hep ondadır. Ekrana da bu gerekir.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('slow', 8,
      'A real belt runs on if you are slow. A flow waits for you, and a StateFlow skips to the latest.',
      'Gerçek bant sen yavaşlasan da akar. Flow seni bekler, StateFlow ise en sonuncuya atlar.'),
    cue('recap', 6,
      'Flow in one line: values that keep coming while somebody takes them.',
      'Tek cümleyle flow: alan biri oldukça gelmeye devam eden değerler.'),
  ]),
])
