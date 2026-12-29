
import { readFileSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
const git=(...args)=>execFileSync(process.env.GIT_BIN||'git',args,{encoding:'utf8'}).trim()
const read=path=>readFileSync(path,'utf8')
const historyPath='release-history.js'
const prefix='const studioVersions = '
const records=JSON.parse(read(historyPath).slice(prefix.length))
const current=records[0].version
const [operation,value,description]=process.argv.slice(2)
const pattern=/^v(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/
if(!records.every(r=>pattern.test(r.version))||new Set(records.map(r=>r.version)).size!==records.length)throw Error('版本记录格式错误或重复')
if(operation==='current'){
  console.log(current)
  process.exit(0)
}
const bump=s=>s.replace(/\d+$/,n=>String(Number(n)+1))
const newer=(a,b)=>{for(let i=1;i<=3;i++){const diff=+a.match(pattern)[i]-b.match(pattern)[i];if(diff)return diff>0}return false}
const restore=operation==='restore'
if(!restore&&operation!=='next')throw Error('Use next vX.Y.Z "说明" or restore vX.Y.Z')
if(!pattern.test(value))throw Error('请输入完整版本号，如 v1.0.0')
if(git('status','--porcelain','--untracked-files=no')&&restore)throw Error('工作区存在未提交的修改')
const next=restore?bump(current):value
if(!newer(next,current)||(!restore&&!description?.trim()))throw Error('请使用新版本号并填写发布说明')
if(restore){
  if(value===current||!records.some(r=>r.version===value))throw Error('请从已发布的历史版本中选择')
  const sha=git('rev-parse','--verify','refs/tags/'+value+'^{commit}')
  const ref=git('rev-parse','--verify','refs/remotes/origin/releases/'+value+'^{commit}')
  if(sha!==ref)throw Error('版本分支与标签不一致')
  git('restore','--source='+sha,'--staged','--worktree','--','.',':(exclude).github',':(exclude)scripts',':(exclude)AGENTS.md',':(exclude)release-history.js',':(exclude)release-ui.js',':(exclude)README.md')
}
records.unshift({version:next,description:restore?'恢复 '+value+' 的平台代码和内置资源。':description.trim()})
writeFileSync(historyPath,prefix+'[\n  '+records.map(r=>JSON.stringify(r)).join(',\n  ')+'\n]\n')
let html=read('index.html')
if(!html.includes('name="version"'))html=html.replace('</head>','<meta name="version" content="">\n</head>')
html=html.replace(/<meta name="version" content="[^"]*">/,'<meta name="version" content="'+next+'">')
if(!html.includes('src="release-history.js')){
  html=html.replace('<script src="app.js','<script src="release-history.js"></script><script src="release-ui.js"></script><script src="app.js')
}
html=html.replace(/((?:href|src)="[\w./-]+\.(?:css|js|svg))(?:\?v=[\d.]+)?"/g,(_,asset)=>asset+'?v='+next.slice(1)+'"')
writeFileSync('index.html',html)
console.log(next)

