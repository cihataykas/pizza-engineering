import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `import { McpServer } from '@modelcontextprotocol/server'
import { serveStdio } from '@modelcontextprotocol/server/stdio'
import * as z from 'zod/v4'

const stock = { mushrooms: 3, olives: 5 }

serveStdio(() => {
  const server = new McpServer({ name: 'pizza-shop', version: '1.0.0' })

  server.registerTool('check_stock', {
    description: 'How many boxes are left in the storeroom?',
    inputSchema: z.object({ item: z.enum(['mushrooms', 'olives']) }),
  }, async ({ item }) => ({
    content: [{ type: 'text', text: \`\${stock[item]} boxes\` }],
  }))

  return server
})`

export const script = buildScript([
  chapter('Twelve adapters', 'On iki adaptör', [
    cue('open', 7,
      'We have three robots and four tools. But why does every tool need its own plug?',
      'Üç robotumuz, dört aletimiz var. Peki neden her aletin fişi farklı?'),
    cue('twelve', 7.5,
      'Every robot needs an adapter for every tool. 3 times 4 makes 12 adapters.',
      'Her robota her alet için bir adaptör lazım. 3 kere 4, tam 12 adaptör.'),
    cue('more', 6,
      'And one new tool means three more adapters. What a mess!',
      'Yeni bir alet gelirse üç adaptör daha gerekiyor. Ne karışıklık!'),
  ]),
  chapter('One socket for all', 'Herkese aynı priz', [
    cue('agree', 7,
      'So everyone agrees on one shape. Each robot and each tool gets one plug.',
      'Herkes tek bir biçimde anlaşıyor. Her robota ve her alete bir fiş takılıyor.'),
    cue('seven', 7,
      '3 plus 4 makes only 7 plugs. And a new tool needs just one more.',
      '3 artı 4, yalnızca 7 fiş. Yeni bir alet için de bir fiş daha yeter.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 8.5,
      'This is MCP, the Model Context Protocol: an open agreement that connects AI apps to tools and data.',
      'Bunun adı MCP, Model Context Protocol: yapay zekâyı araçlara ve verilere bağlayan açık bir anlaşma.'),
    cue('server', 8,
      'A small program, the MCP server, offers the tools and data. The AI app connects to it and asks.',
      'MCP server adlı küçük bir program araçları ve verileri sunar. Uygulama ona bağlanır ve sorar.'),
    cue('once', 6.5,
      'So you connect your calendar once, and many AI apps can use it.',
      'Takvimini bir kez bağlarsın, birçok yapay zekâ uygulaması kullanabilir.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('words', 8.5,
      'A real plug carries only power. This one carries words, and a bad tool can trick the robot with them.',
      'Gerçek fişten yalnızca elektrik geçer. Buradan söz de geçer ve kötü bir alet robotu kandırabilir.'),
    cue('trust', 8,
      'So a plug that fits is not always safe. Connect only what you trust, and open only what it needs.',
      'Yani uyan her fiş güvenli değildir. Yalnızca güvendiğini bağla, yalnızca gerekeni aç.'),
    cue('recap', 6.5,
      'MCP in one line: one agreed plug between AI apps and their tools.',
      'Tek cümleyle MCP: yapay zekâ ile araçlar arasında ortak bir fiş.'),
  ]),
])
