import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `let item: [String: Any] = [
    kSecClass as String: kSecClassGenericPassword,
    kSecAttrService as String: "pizza-shop",
    kSecAttrAccount as String: "token",
    kSecValueData as String: Data(token.utf8),
    kSecAttrAccessible as String: kSecAttrAccessibleWhenUnlockedThisDeviceOnly,
]

let status = SecItemAdd(item as CFDictionary, nil)`

export const script = buildScript([
  chapter('The key in the drawer', 'Çekmecedeki anahtar', [
    cue('open', 6,
      'This small key opens our safe. Whoever has it can take everything.',
      'Bu küçük anahtar kasamızı açıyor. Kimin elindeyse her şeyi alabilir.'),
    cue('drawer', 6,
      'We keep it in the counter drawer, next to the menus and the pens.',
      'Onu tezgâhın çekmecesinde, menülerle kalemlerin yanında tutuyoruz.'),
    cue('found', 6,
      'But a drawer has no lock. Whoever opens it sees the key at once.',
      'Ama çekmecenin kilidi yok. Açan kişi anahtarı hemen görüyor.'),
  ]),
  chapter('Small lockers in the cellar', 'Bodrumdaki küçük dolaplar', [
    cue('locker', 7.5,
      'In the cellar, the caretaker of the building has a wall of small lockers. One is ours.',
      'Bodrumda bina görevlisinin baktığı küçük dolaplar var. Biri bizim.'),
    cue('neighbor', 6,
      'It opens for our shop only. The baker from next door gets nothing.',
      'Yalnızca bizim dükkâna açılıyor. Yandaki fırıncı bir şey alamıyor.'),
    cue('face', 6,
      'For the most important things, the caretaker looks at your face first.',
      'En önemli şeyler için görevli önce yüzüne bakıyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7.5,
      'On the iPhone this is the Keychain. It keeps small secrets, like a password or a token.',
      'iPhone’da bunun adı Keychain. Parola ya da token gibi küçük sırları saklar.'),
    cue('locked', 8,
      'A token is a pass that keeps you logged in. The system encrypts it, so nobody else can read it.',
      'Token, girişini açık tutan bir geçiş kartıdır. Sistem onu şifreler, başkası okuyamaz.'),
    cue('defaults', 7.5,
      'The open drawer is called UserDefaults. It is fine for settings, but never for secrets.',
      'Açık çekmecenin adı UserDefaults. Ayarlar için uygundur, sırlar için asla.'),
    cue('faceid', 7.5,
      'Other companies’ apps cannot look inside. And you can ask for Face ID before it opens.',
      'Başka şirketlerin uygulamaları içine bakamaz. Açılmadan önce Face ID de isteyebilirsin.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('stays', 8,
      'If our shop moves out, we empty the locker. A Keychain item can stay after the app is deleted.',
      'Dükkân taşınırsa dolabı boşaltırız. Keychain’deki kayıt ise uygulama silinse de kalabilir.'),
    cue('recap', 7,
      'Keychain in one line: small secrets go into the system’s locker, not into the drawer.',
      'Tek cümleyle Keychain: küçük sırlar çekmeceye değil, sistemin kilitli dolabına.'),
  ]),
])
