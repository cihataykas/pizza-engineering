import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `FROM node:24
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
CMD ["node", "server.js"]`

export const script = buildScript([
  chapter('It works here', 'Burada çalışıyor', [
    cue('open', 6,
      'In our kitchen, this recipe always comes out perfect.',
      'Bizim mutfakta bu tarif her zaman harika oluyor.'),
    cue('send', 6,
      'We send the recipe to our second shop. They follow every line.',
      'Tarifi ikinci dükkâna gönderiyoruz. Her satırına uyuyorlar.'),
    cue('burnt', 6,
      'It burns! Their oven is hotter, and their flour is different.',
      'Yanıyor! Oranın fırını daha sıcak, unu da farklı.'),
    cue('excuse', 6,
      'Our cook says: “But it works in my kitchen!”',
      'Bizim aşçı da diyor ki: “Ama benim mutfağımda oluyor!”'),
  ]),
  chapter('Pack the whole kitchen', 'Bütün mutfağı paketle', [
    cue('box', 7,
      'So we pack more than the recipe. The flour, the pan and the oven go in too.',
      'O zaman yalnızca tarifi değil, unu, tavayı ve fırını da kutuya koyalım.'),
    cue('ship', 7,
      'The box travels to the other shop and opens there. Same pizza!',
      'Kutu diğer dükkâna gidiyor ve orada açılıyor. Aynı pizza!'),
    cue('many', 6,
      'Do we need ten shops? Then we send ten copies of the box.',
      'On dükkân mı lazım? O zaman kutudan on kopya göndeririz.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      'This box is called a container: an app packed with everything it needs.',
      'Bu kutuya container denir: gereken her şeyle birlikte paketlenmiş uygulama.'),
    cue('image', 7,
      'The packed copy on the shelf is an image. When you open and run it, it is a container.',
      'Rafta duran paketin adı image. Açıp çalıştırınca container olur.'),
    cue('code', 9,
      'This list tells Docker what to pack and how to start.',
      'Bu liste Docker’a neyi paketleyeceğini ve nasıl başlatacağını söyler.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('shared', 8,
      'There is no real oven inside. Containers share the kernel of the computer they run on.',
      'İçinde gerçek bir fırın yoktur. Container’lar, bilgisayarın kernel’ini paylaşır.'),
    cue('light', 7,
      'That is why they are small and start in seconds.',
      'Bu yüzden küçüktürler ve saniyeler içinde açılırlar.'),
    cue('recap', 6,
      'Container in one line: pack it once, run it the same way anywhere.',
      'Tek cümleyle container: bir kez paketle, her yerde aynı çalışsın.'),
  ]),
])
