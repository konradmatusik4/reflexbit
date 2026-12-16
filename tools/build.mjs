import fs from 'node:fs'
import vm from 'node:vm'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'

// Use the same compiler, built-in core package and simulator as MakeCode.
const packages = [
  ['pxt-core','13.3.3','eedfb0004aaa747dfbc1cb32807dcfb4e11dc492a5ac7d5d12f5aa5ee4a3b1d5'],
  ['pxt-microbit','9.1.3','864276555decdc5ae562b061495ffad05b59b3761d0587b4c2f4eb4485500fee'],
  ['pxt-common-packages','14.2.1','6c1a3409e8848a650c1d9b7122a96845a36ef35dfa9d9883daeec3224edf8412']
]
const read = file => fs.readFileSync(file, 'utf8')
const out = 'public/sim/'
fs.mkdirSync(out,{recursive:true})
for (const [name,version,hash] of packages) {
  const dir = '.local/' + name
  fs.mkdirSync(dir,{recursive:true})
  const archive = dir + '-' + version + '.tgz'
  if (!fs.existsSync(archive)) {
    const response = await fetch('https://registry.npmjs.org/'+name+'/-/'+name+'-'+version+'.tgz')
    if (!response.ok) throw Error(response.statusText)
    fs.writeFileSync(archive, Buffer.from(await response.arrayBuffer()))
  }
  if (createHash('sha256').update(fs.readFileSync(archive)).digest('hex') !== hash)
    throw Error('Invalid checksum: '+archive)
  execFileSync('tar',['-xzf',archive,'-C',dir,'--strip-components=1'])
}
const ctx = vm.createContext({console, setTimeout, clearTimeout, btoa, atob, TextEncoder, TextDecoder})
for (const lib of ['typescript','pxtlib','pxtcompiler'])
  vm.runInContext(read('.local/pxt-core/built/web/'+lib+'.js'), ctx,{filename:lib+'.js'})
const target = JSON.parse(read('.local/pxt-microbit/built/target.json'))
ctx.pxt.setAppTarget(target)
const core = target.bundledpkgs.core
const fileSystem = {}
for (const file of JSON.parse(core['pxt.json']).files)
  if (file.endsWith('.ts')) fileSystem['pxt_modules/core/'+file] = core[file]
fileSystem['main.ts'] = read('game/main.ts')
const result = ctx.ts.pxtc.compile({
  fileSystem, sourceFiles:Object.keys(fileSystem), target:target.compile,
  hexinfo:{hex:[]}, preferredEditor:'tsprj'
})
if (!result.success) {
  console.error(result.diagnostics.map(d=>[d.fileName,d.line,d.messageText]))
  process.exit(1)
}
fs.writeFileSync(out+'program.json',JSON.stringify({
  code:result.outfiles['binary.js'], boardDefinition:target.simulator.boardDefinition, parts:[], fnArgs:{}
}))
const notice = file => '/*!\n'+read('.local/'+file).trim()+'\n*/\n'
fs.writeFileSync(out+'pxtsim.js',notice('pxt-core/LICENSE')+read('.local/pxt-core/built/web/pxtsim.js'))
fs.writeFileSync(out+'sim.js',notice('pxt-common-packages/LICENSE')+notice('pxt-microbit/LICENSE.txt')+
  ['common-sim','sim'].map(name=>read('.local/pxt-microbit/built/'+name+'.js')).join('\n'))
