// Lists the sample content that is still in the site. Run it with: npm run check:launch
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const root = join(import.meta.dirname, '..')
const samples = ['Robin', 'example.com', 'Example ']
const problems = []

for (const entry of readdirSync(join(root, 'src/content'), { recursive: true, withFileTypes: true })) {
  if (!entry.isFile()) continue
  const text = readFileSync(join(entry.parentPath, entry.name), 'utf8')
  const found = samples.filter((sample) => text.includes(sample))
  if (found.length) problems.push(`src/content/${entry.name} still has sample text: ${found.map((word) => word.trim()).join(', ')}.`)
}

if (problems.length) {
  console.error(`Not ready to launch:\n${problems.map((problem) => `- ${problem}`).join('\n')}`)
  process.exit(1)
}
console.log('Ready to launch.')
