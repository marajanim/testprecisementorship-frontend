// Runs Next.js. Next 12 does not start on Node 23 or newer, so on those
// versions this site alone is run with Node 22 (npx downloads it once).
const { spawn } = require('child_process')
const path = require('path')

const next = path.join('node_modules', 'next', 'dist', 'bin', 'next')
const args = process.argv.slice(2)
const tooNew = Number(process.versions.node.split('.')[0]) >= 23
if (tooNew) console.log(`Node ${process.version} is too new for this project: using Node 22 for this site.`)

const child = tooNew
  ? spawn(['npx', '-y', '-p', 'node@22', 'node', next, ...args].join(' '), { stdio: 'inherit', shell: true, cwd: path.join(__dirname, '..') })
  : spawn(process.execPath, [next, ...args], { stdio: 'inherit', cwd: path.join(__dirname, '..') })
child.on('exit', (code) => process.exit(code == null ? 1 : code))
