import type { Lang } from '../engine/language'

interface Letter {
  hello: string
  /** One paragraph each: who I am, what this is, why it is public, what is allowed. */
  body: [string, string, string, string]
  support: string
  start: string
  follow: string
  source: string
  license: string
}

/** A letter from the author. A new visitor reads it once. */
export const letter: Record<Lang, Letter> = {
  en: {
    hello: 'Hi, I’m Cihat.',
    body: [
      'I’m a senior frontend developer. With our industry the way it is right now, I decided to move to a fullstack role.',
      'I first made this project for myself. It explains software ideas in a pizza shop, simply enough for a 12-year-old.',
      'Then I thought it could also be a practical and pleasant step for other people who are looking for a job, like me. So I’m sharing it with everyone.',
      'All of the source code is open. You can use it for free to learn and to teach, but not commercially.',
    ],
    support: 'If you’d like to support me, following me on X would make me very happy.',
    start: 'Watch the videos', follow: 'Follow me on X', source: 'Source code', license: 'License',
  },
  tr: {
    hello: 'Merhaba, ben Cihat.',
    body: [
      'Senior frontend developer’ım. Sektörün durumu malum, bu yüzden fullstack bir role geçmeye karar verdim.',
      'Bu projeyi başta kendim için yaptım. Yazılım kavramlarını bir pizza dükkânı üzerinden, 12 yaşındaki birinin bile anlayacağı kadar basit anlatıyor.',
      'Sonra bunun, benim gibi iş arayanlar için de pratik ve güzel bir adım olabileceğini düşündüm. O yüzden herkesle paylaşıyorum.',
      'Kaynak kodunun tamamı açık. Öğrenmek ve öğretmek için ücretsiz kullanabilirsiniz, ticari kullanıma ise kapalı.',
    ],
    support: 'Bana destek olmak isterseniz, X’te takip etmeniz beni çok mutlu eder.',
    start: 'Videolara geç', follow: 'X’te takip et', source: 'Kaynak kodu', license: 'Lisans',
  },
  zh: {
    hello: '你好，我是 Cihat。',
    body: [
      '我是一名高级前端开发者。鉴于行业的现状，我决定转向全栈岗位。',
      '这个项目最初是我为自己做的。它用一家披萨店来讲软件概念，简单到 12 岁的孩子也能听懂。',
      '后来我想，对和我一样正在找工作的人来说，这也许是实用又愉快的一步。所以我把它分享给大家。',
      '全部源代码都是公开的。你可以免费用它来学习和教学，但不能用于商业用途。',
    ],
    support: '如果你愿意支持我，在 X 上关注我，我会非常开心。',
    start: '去看视频', follow: '在 X 上关注我', source: '源代码', license: '许可证',
  },
  hi: {
    hello: 'नमस्ते, मैं Cihat हूँ।',
    body: [
      'मैं एक सीनियर फ़्रंटएंड डेवलपर हूँ। इंडस्ट्री का हाल देखते हुए मैंने फ़ुलस्टैक रोल में जाने का फ़ैसला किया।',
      'यह प्रोजेक्ट मैंने पहले अपने लिए बनाया। यह सॉफ़्टवेयर की बातें एक पिज़्ज़ा की दुकान के ज़रिए समझाता है, इतनी आसानी से कि 12 साल का बच्चा भी समझ ले।',
      'फिर लगा कि मेरी तरह नौकरी ढूँढ रहे लोगों के लिए भी यह एक काम का और अच्छा कदम हो सकता है। इसलिए यह अब सबके लिए है।',
      'पूरा सोर्स कोड खुला है। सीखने और सिखाने के लिए इसे मुफ़्त इस्तेमाल करें, लेकिन व्यावसायिक इस्तेमाल की अनुमति नहीं है।',
    ],
    support: 'अगर आप मेरा साथ देना चाहें, तो X पर फ़ॉलो करने से मुझे बहुत खुशी होगी।',
    start: 'वीडियो देखें', follow: 'X पर फ़ॉलो करें', source: 'सोर्स कोड', license: 'लाइसेंस',
  },
  es: {
    hello: 'Hola, soy Cihat.',
    body: [
      'Trabajo como senior frontend developer. Tal como está el sector, decidí pasar a un puesto fullstack.',
      'Al principio hice este proyecto para mí. Explica ideas de software en una pizzería, de forma tan sencilla que las entiende alguien de 12 años.',
      'Luego pensé que también podía ser un paso práctico y agradable para quienes buscan trabajo, como yo. Por eso lo comparto con todo el mundo.',
      'Todo el código fuente es abierto. Puedes usarlo gratis para aprender y enseñar, pero no con fines comerciales.',
    ],
    support: 'Si quieres apoyarme, me haría muy feliz que me siguieras en X.',
    start: 'Ver los vídeos', follow: 'Sígueme en X', source: 'Código fuente', license: 'Licencia',
  },
  ar: {
    hello: 'مرحبًا، أنا Cihat.',
    body: [
      'أعمل في تطوير الواجهات الأمامية بمستوى Senior. وبسبب حال القطاع اليوم، قررت الانتقال إلى دور Fullstack.',
      'صنعت هذا المشروع لنفسي في البداية. يشرح مفاهيم البرمجة من خلال مطعم بيتزا، ببساطة يفهمها من عمره 12 سنة.',
      'ثم فكرت أنه قد يكون خطوة عملية وجميلة لمن يبحثون عن عمل مثلي، لذلك أشاركه مع الجميع.',
      'الكود المصدري كله مفتوح. يمكنكم استخدامه مجانًا للتعلم والتعليم، لكن ليس لأغراض تجارية.',
    ],
    support: 'إن أردتم دعمي، فمتابعتكم لي على X ستسعدني كثيرًا.',
    start: 'إلى الفيديوهات', follow: 'تابعوني على X', source: 'الكود المصدري', license: 'الرخصة',
  },
  fr: {
    hello: 'Bonjour, moi c’est Cihat.',
    body: [
      'Je suis senior frontend developer. Vu l’état du secteur, j’ai décidé de passer à un poste fullstack.',
      'Au départ, j’ai fait ce projet pour moi. Il explique des notions de logiciel dans une pizzeria, assez simplement pour un enfant de 12 ans.',
      'Puis je me suis dit que ce serait aussi un pas utile et agréable pour les personnes qui cherchent un emploi, comme moi. Alors je le partage avec tout le monde.',
      'Tout le code source est ouvert. Vous pouvez l’utiliser gratuitement pour apprendre et enseigner, mais pas à des fins commerciales.',
    ],
    support: 'Si vous voulez me soutenir, me suivre sur X me ferait très plaisir.',
    start: 'Voir les vidéos', follow: 'Me suivre sur X', source: 'Code source', license: 'Licence',
  },
  pt: {
    hello: 'Oi, eu sou Cihat.',
    body: [
      'Trabalho como senior frontend developer. Do jeito que o setor está, decidi mudar para uma vaga fullstack.',
      'No começo, fiz este projeto para mim. Ele explica ideias de software em uma pizzaria, de um jeito simples até para quem tem 12 anos.',
      'Depois pensei que também poderia ser um passo prático e agradável para quem procura emprego, como eu. Por isso compartilho com todo mundo.',
      'Todo o código-fonte é aberto. Você pode usar de graça para aprender e ensinar, mas não para fins comerciais.',
    ],
    support: 'Se quiser me apoiar, me seguir no X me deixaria muito feliz.',
    start: 'Ver os vídeos', follow: 'Me siga no X', source: 'Código-fonte', license: 'Licença',
  },
  de: {
    hello: 'Hallo, ich bin Cihat.',
    body: [
      'Ich arbeite als Senior Frontend Developer. So wie es in der Branche gerade aussieht, habe ich mich entschieden, in eine Fullstack-Rolle zu wechseln.',
      'Dieses Projekt habe ich zuerst für mich selbst gemacht. Es erklärt Software-Begriffe in einer Pizzeria, so einfach, dass man sie schon mit 12 versteht.',
      'Dann dachte ich: Das könnte auch für andere, die wie ich eine Stelle suchen, ein praktischer und schöner Schritt sein. Darum teile ich es mit allen.',
      'Der gesamte Quellcode ist offen. Zum Lernen und Lehren ist er kostenlos, kommerziell darf er nicht genutzt werden.',
    ],
    support: 'Wenn ihr mich unterstützen möchtet: Über ein Follow auf X freue ich mich sehr.',
    start: 'Zu den Videos', follow: 'Auf X folgen', source: 'Quellcode', license: 'Lizenz',
  },
  ja: {
    hello: 'こんにちは、Cihat です。',
    body: [
      'シニアフロントエンド開発者です。業界の今の状況もあり、フルスタックの仕事に移ることにしました。',
      'このプロジェクトは、最初は自分のために作りました。ソフトウェアの考え方を、ピザ屋さんを舞台に、12歳でもわかるくらいやさしく説明します。',
      'そのうち、私と同じように仕事を探している人にも、役に立つ楽しい一歩になるかもしれないと思いました。だから、みなさんに公開します。',
      'ソースコードはすべて公開しています。学ぶため、教えるためなら無料で使えますが、商用利用はできません。',
    ],
    support: '応援していただけるなら、X でフォローしてもらえるととてもうれしいです。',
    start: '動画を見る', follow: 'X でフォロー', source: 'ソースコード', license: 'ライセンス',
  },
}
