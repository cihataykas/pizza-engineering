import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `function openSafe(request) {
  const user = findUser(request.token)

  if (!user) return error(401)
  if (user.role !== 'chef') return error(403)

  return secretRecipe
}`

export const script = buildScript([
  chapter('An open door', 'Kapı herkese açık', [
    cue('open', 6,
      'Anyone can walk into this kitchen. Even a stranger.',
      'Bu mutfağa isteyen girebiliyor. Hiç tanımadığımız biri bile.'),
    cue('recipe', 7,
      'The stranger opens the safe and reads our secret sauce recipe.',
      'Yabancı kasayı açıyor ve gizli sos tarifimizi okuyor.'),
  ]),
  chapter('Two questions', 'İki soru', [
    cue('badge', 7,
      'So we put a guard at the door. No badge, no entry.',
      'Biz de kapıya bir görevli koyuyoruz. Kartı olmayan giremiyor.'),
    cue('enter', 7,
      'The waiter has a badge. The guard checks it and opens the door.',
      'Garsonun kartı var. Görevli karta bakıp kapıyı açıyor.'),
    cue('safe', 8,
      'But the waiter may not open the safe. Only the chef may do that.',
      'Ama garson kasayı açamıyor. Buna yalnızca şefin izni var.'),
  ]),
  chapter('Their real names', 'Gerçek adları', [
    cue('who', 7,
      'Who are you? Checking that is called authentication.',
      'Sen kimsin? Bunu kontrol etmeye authentication denir.'),
    cue('may', 7,
      'What may you do? Checking that is called authorization.',
      'Neye iznin var? Bunu kontrol etmeye de authorization denir.'),
    cue('codes', 7,
      'Fail the first check and you get 401. Fail the second and you get 403.',
      'İlk kontrolde kalırsan 401, ikincide kalırsan 403 cevabını alırsın.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('token', 8,
      'A guard remembers a face. A server does not, so every request carries a token.',
      'Görevli yüzünü hatırlar. Server hatırlamaz, o yüzden her istekte token gider.'),
    cue('hide', 8,
      'Hiding a button is like hiding the safe behind a picture. The lock must still check.',
      'Düğmeyi gizlemek, kasayı tablonun arkasına saklamak gibidir. Kilit yine de sormalı.'),
    cue('recap', 6,
      'In one line: first ask who it is, then ask what they may do.',
      'Tek cümleyle: önce kim olduğunu sor, sonra neye izni olduğunu.'),
  ]),
])
