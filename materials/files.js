// All processing stays in this browser. Only extracted text is saved with the project.
const MaterialFiles=(()=>{
  const accept='.txt,.md,.csv,.json,.py,.ipynb,.js,.pdf,.docx,.pptx,.xlsx'
  const limit=24000, maxDocs=10
  const marker='?v='+document.querySelector('meta[name=version]').content.slice(1)
  const loads={}
  function library(name){
    return loads[name]??=new Promise((resolve,reject)=>{
      const tag=document.createElement('script')
      tag.src='materials/vendor/'+name+'.min.js'+marker
      tag.onload=resolve
      tag.onerror=()=>{delete loads[name];reject(new Error('组件未加载，请重试'))}
      document.head.appendChild(tag)
    })
  }
  const by=(node,tag)=>Array.from(node.getElementsByTagNameNS('*',tag))
  async function office(file,ext,keepRows){
    await library('jszip')
    const data=await JSZip.loadAsync(file)
    let budget=24000000
    async function xml(path){
      const entry=data.file(path)
      if(!entry||!Number.isFinite(entry._data.uncompressedSize)||(budget-=entry._data.uncompressedSize)<0)throw Error('文档过大或缺少正文')
      const doc=new DOMParser().parseFromString(await entry.async('string'),'application/xml')
      if(doc.querySelector('parsererror'))throw Error('无法读取文档结构')
      return doc
    }
    const paragraphs=doc=>by(doc,'p').map(p=>by(p,'t').map(t=>t.textContent).join('')).join('\n')
    if(ext==='docx'){
      const doc=await xml('word/document.xml')
      if(!keepRows)return paragraphs(doc)
      // A table row is a single observation even when each cell has a paragraph.
      return Array.from(by(doc,'body')[0].children,node=>{
        if(node.localName==='tbl')return by(node,'tr').map(row=>
          by(row,'tc').map(cell=>paragraphs(cell).replace(/\n/g,' ')).join('\t')).join('\n')
        return by(node,'t').map(t=>t.textContent).join('')
      }).join('\n')
    }
    const paths=Object.keys(data.files).filter(path=>ext==='pptx'?/^ppt\/slides\/slide\d+\.xml$/.test(path):/^xl\/worksheets\/sheet\d+\.xml$/.test(path))
      .sort((a,b)=>a.localeCompare(b,'en',{numeric:true}))
    const strings=ext==='xlsx'&&data.file('xl/sharedStrings.xml')?by(await xml('xl/sharedStrings.xml'),'si').map(t=>t.textContent):[]
    let text=''
    for(const path of paths){
      const doc=await xml(path)
      if(ext==='pptx')text+=paragraphs(doc)+'\n'
      else text+=by(doc,'row').map(row=>by(row,'c').map(cell=>{
        const v=by(cell,'v')[0]?.textContent??cell.textContent
        return cell.getAttribute('t')==='s'?strings[+v]:v
      }).join('　')).join('\n')+'\n'
      if(text.length>limit)break
    }
    return text
  }
  async function pdf(file){
    const reader=await import('./vendor/pdf.min.mjs'+marker)
    reader.GlobalWorkerOptions.workerSrc=new URL('materials/vendor/pdf.worker.min.mjs'+marker,document.baseURI).href
    const task=reader.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false,useWasm:false})
    let text=''
    try{
      const doc=await task.promise
      for(let i=1;i<=doc.numPages&&text.length<=limit;i++){
        const page=await doc.getPage(i),content=await page.getTextContent()
        for(const item of content.items)if(item.str)text+=item.str+(item.hasEOL?'\n':' ')
        text+='\n'
        page.cleanup()
      }
    }finally{await task.destroy()}
    return text
  }
  async function read(f,keepRows){
    const ext=f.name.split('.').pop().toLowerCase()
    if(!accept.split(',').includes('.'+ext))throw Error('格式暂不支持，请另存为 DOCX、PPTX、XLSX、PDF 或粘贴文字')
    if(f.size>32*1024*1024)throw Error('文件超过 32 MB，请拆分或粘贴文字')
    let body
    if(['docx','xlsx','pptx'].includes(ext))body=await office(f,ext,keepRows)
    else if(ext==='pdf')body=await pdf(f)
    else {
      body=await f.slice(0,ext==='ipynb'?f.size:limit*4).text()
      if(ext==='ipynb')body=JSON.parse(body).cells.map(c=>[].concat(c.source).join('')).join('\n')
    }
    body=body.replace(/\r\n?/g,'\n').replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'').trim()
    if(!body)throw Error('未提取到文字，扫描件请粘贴正文')
    return {name:f.name,body:body.slice(0,limit),cut:body.length>limit}
  }
  async function readAll(files,room,{keepRows=false}={}){
    const docs=[],warnings=[]
    for(const f of files){
      if(docs.length>=room){warnings.push('最多添加 '+maxDocs+' 份资料');break}
      try{docs.push(await read(f,keepRows))}
      catch(e){
        const msg=/[\u4e00-\u9fff]/.test(e.message)?e.message:'无法提取文字，请检查格式或粘贴正文'
        warnings.push(f.name+' · '+msg)
      }
    }
    return {docs,warnings}
  }
  function resource(a){
    const content=[a.body,...(a.parts||[]).map(t=>t.name+' '+(t.body||''))].filter(Boolean).join('\n')
    return {name:a.name,body:content.slice(0,limit),cut:content.length>limit}
  }
  return {accept,readAll,resource,maxDocs,library}
})()
