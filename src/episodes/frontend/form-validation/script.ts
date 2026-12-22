import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `<form>
  <label for="count">How many?</label>
  <input
    id="count"
    type="number"
    required
    min="1"
    max="10"
  />
  <button>Order</button>
</form>`

/** The rule for the line "how many", used by the drawing too. */
export const isCount = (text: string) => /^\d+$/.test(text) && Number(text) >= 1 && Number(text) <= 10

export const script = buildScript([
  chapter('There and back again', 'Git gel, git gel', [
    cue('open', 6,
      'A guest fills in an order slip, but forgets to say how many.',
      'Müşteri sipariş fişini dolduruyor, ama kaç tane istediğini unutuyor.'),
    cue('trip', 8,
      'The slip goes to the kitchen. The cook reads it and sends it back. Two minutes are gone.',
      'Fiş mutfağa gidiyor. Aşçı okuyup geri gönderiyor. İki dakika boşa gitti.'),
    cue('again', 7,
      'Now the guest writes 0. The slip goes again, and comes back again.',
      'Müşteri bu kez 0 yazıyor. Fiş yine gidiyor, yine geri geliyor.'),
  ]),
  chapter('Check it here', 'Burada kontrol et', [
    cue('check', 7,
      'So we check the slip right here, before it leaves. Good lines get a tick.',
      'O zaman fişe yola çıkmadan burada bakalım. Doğru satıra tik koyalım.'),
    cue('note', 7,
      'A wrong line gets a note beside it. The note says how to fix it: 1 to 10.',
      'Yanlış satırın yanına not düşelim. Notta ne yazması gerektiği olsun: 1 ile 10 arası.'),
    cue('fixed', 6,
      'The guest writes 2. Now the slip goes only once.',
      'Müşteri 2 yazıyor. Artık fiş mutfağa bir kez gidiyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      'Checking what people type before you use it is called form validation.',
      'Yazılanı kullanmadan önce kontrol etmeye form validation denir.'),
    cue('kind', 8,
      'Be polite about it. Check a line when the guest has finished it, not at the first letter.',
      'Bunu kibarca yap. Satıra ilk harfte değil, yazmayı bitirince bak.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('server', 9,
      'On the internet, anyone can send a slip without coming to the window. So the kitchen checks too.',
      'İnternette herkes vitrine hiç uğramadan fiş gönderebilir. Bu yüzden mutfak da kontrol eder.'),
    cue('both', 7,
      'The window checks to be helpful. The kitchen checks to be safe.',
      'Vitrin yardım etmek için bakar. Mutfak ise güvende olmak için.'),
    cue('recap', 7,
      'Form validation in one line: catch mistakes early, and say how to fix them.',
      'Tek cümleyle form validation: hatayı erken yakala, nasıl düzeleceğini söyle.'),
  ]),
])
