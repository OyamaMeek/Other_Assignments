import { readFile, writeFile } from 'node:fs/promises'
import { build } from 'esbuild'

const page = await readFile('page.html','utf8')
const style = await readFile('style.css','utf8')
const license = await readFile('node_modules/three/LICENSE','utf8')
const {outputFiles} = await build({
  entryPoints:['app.js'], bundle:true, minify:true, write:false, target:'es2020',
  supported:{'template-literal':false}, legalComments:'inline', banner:{js:'/*! '+license+' */'}
})
await writeFile('index.html',page.replace('/*STYLE*/',()=>style).replace('/*SCRIPT*/',()=>outputFiles[0].text))
