import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `table.translatesAutoresizingMaskIntoConstraints = false

NSLayoutConstraint.activate([
    table.leadingAnchor.constraint(equalTo: room.leadingAnchor, constant: 16),
    table.trailingAnchor.constraint(equalTo: room.trailingAnchor, constant: -16),
    table.topAnchor.constraint(equalTo: room.topAnchor, constant: 16),
    table.heightAnchor.constraint(equalToConstant: 120),
])`

export const script = buildScript([
  chapter('Measured with a ruler', 'Cetvelle ölçülmüş', [
    cue('open', 8,
      'This is our dining room from above. Every table has a fixed place, measured from the left wall.',
      'Salonumuza yukarıdan bakıyoruz. Her masanın yeri belli, soldaki duvardan ölçülmüş.'),
    cue('small', 8,
      'We open a second shop with the same plan. Its room is smaller, and one table sits in the wall.',
      'Aynı planla ikinci dükkânı açıyoruz. Salonu daha dar, bir masa duvarın içinde kalıyor.'),
    cue('wide', 6,
      'The third room is wider. Everything fits, but one side stays empty.',
      'Üçüncü salon daha geniş. Her şey sığıyor ama bir taraf boş kalıyor.'),
  ]),
  chapter('Rules instead of places', 'Yer yerine kural', [
    cue('rules', 8,
      'So let us write rules. One step from each wall, one step between the tables, both equally wide.',
      'O zaman kural yazalım. Duvarlardan birer adım, masaların arası bir adım, ikisi de aynı genişlikte.'),
    cue('fit', 6,
      'Now move the wall. The tables find their own place in every room.',
      'Şimdi duvarı oynat. Masalar her salonda yerini kendi buluyor.'),
    cue('fight', 8,
      'But rules must not fight. “One step from both walls” and “2 steps wide” cannot both be true here.',
      'Ama kurallar kavga etmemeli. “Duvarlardan birer adım” ve “2 adım geniş” burada aynı anda olmaz.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 6.5,
      'On the iPhone this is called Auto Layout. A rule is called a constraint.',
      'iPhone’da bunun adı Auto Layout. Bir kurala constraint denir.'),
    cue('solve', 7.5,
      'From the constraints, iOS works out where everything goes, even when you turn the phone.',
      'iOS constraint’lere bakıp her şeyin yerini hesaplar. Telefonu çevirdiğinde de.'),
    cue('few', 7.5,
      'Too few, and iOS has to guess. Two that fight, and it ignores one and warns the developer.',
      'Kural azsa iOS tahmin eder. İkisi çelişirse birini yok sayar ve geliştiriciyi uyarır.'),
    cue('stacks', 8,
      'SwiftUI has another way: stacks. You put things in a row, in a column, or on top of each other.',
      'SwiftUI’ın yolu başka: stack’ler. Parçaları yan yana, alt alta ya da üst üste dizersin.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('ugly', 8,
      'A waiter sees when a room looks odd. iOS only follows the rules, so check small and big phones.',
      'Garson, salon tuhaf durunca fark eder. iOS yalnızca kurallara uyar. Küçük ve büyük telefonda kendin bak.'),
    cue('recap', 6,
      'Auto Layout in one line: say how things relate, not where they stand.',
      'Tek cümleyle Auto Layout: yerlerini değil, aralarındaki kuralı söyle.'),
  ]),
])
