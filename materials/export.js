const MaterialExport=(()=>{
  const stamp='星知 Studio'
  const safe=name=>MaterialPlan.clip(name.replace(/[\\/:*?"<>|\x00-\x1f]/g,'_'),60)
  const xml=s=>esc(s).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'')
  const colors={'测':'D97037','学':'395AF3','练':'008B81','评':'8455D4'}
  async function slides(pack,file){
    await MaterialFiles.library('pptxgen')
    const deck=new PptxGenJS()
    deck.layout='LAYOUT_WIDE'
    deck.author=stamp;deck.title=pack.name;deck.subject=pack.objective
    deck.theme={headFontFace:'Microsoft YaHei',bodyFontFace:'Microsoft YaHei',lang:'zh-CN'}
    const ink='182746'
    file.blocks.forEach(([name,body,phase],i)=>{
      const slide=deck.addSlide()
      if(file.studio)return SlideLayout.paint(slide,file,i)
      const tone=colors[phase]||'405AF3'
      const cover=i===0&&file.blocks.length>1,accent=cover?'ACDFFF':tone
      slide.background={color:cover?'193080':'F4F7FF'}
      const shape=(type,x,y,w,h,c)=>slide.addShape(type,{x,y,w,h,line:{transparency:100},fill:{color:c}})
      const text=(str,x,y,w,h,fontSize,color,bold=false)=>slide.addText(str,{x,y,w,h,fontFace:'Microsoft YaHei',fontSize,color,bold,margin:0,fit:'shrink',valign:'middle',breakLine:false,paraSpaceAfter:8})
      if(cover){
        shape('ellipse',9.25,1.1,3.4,3.4,'3456D5')
        shape('ellipse',10.3,1.7,1.6,1.6,'67BBFF')
        shape('ellipse',9.1,3.7,1.0,1.0,'8DE2EB')
      }else{
        shape('rect',.85,2.9,11.6,2.95,'FFFFFF')
        shape('rect',.85,2.9,.085,2.95,tone)
      }
      text(stamp+'     /     '+phase,.86,.46,10,.5,16,accent,true)
      text(name,.85,cover?1.65:1.19,cover?8:11.65,cover?2.4:1.38,name.length>32?26:cover?41:32,cover?'FFFFFF':ink,true)
      text(body,cover?.88:1.28,cover?4.3:3.12,cover?10.4:10.74,cover?1.4:2.45,body.length>100?17:22,cover?'D7E9FF':ink)
      text(cover?(pack.caption||pack.minutes+' 分钟    /    测 · 学 · 练 · 评'):MaterialPlan.clip(pack.name,46),.88,6.62,10,.44,13,cover?'C2DAFF':'627392')
      text(num(i+1)+' / '+num(file.blocks.length),11.45,6.62,1.35,.44,13,accent,true)
    })
    return deck.write({outputType:'blob',compression:true})
  }
  async function word(pack,file){
    const zip=new JSZip()
    const para=(text,size=23,color='263755',bold=false,before=0)=>`<w:p><w:pPr>${bold?'<w:keepNext/>':''}<w:spacing w:before="${before}" w:after="110" w:line="380" w:lineRule="auto"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Arial" w:eastAsia="Microsoft YaHei"/>${bold?'<w:b/>':''}<w:color w:val="${color}"/><w:sz w:val="${size}"/></w:rPr><w:t xml:space="preserve">${xml(text)}</w:t></w:r></w:p>`
    zip.file('[Content_Types].xml','<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>')
    zip.file('_rels/.rels','<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>')
    function handout([title,body,kind,value]){
      const head=para(title,28,'182746',true,200)
      const prose=body.split('\n').map(line=>para(line)).join('')
      if(!value)return head+prose
      if(kind==='table'){
        const rows=value.split('\n').map(line=>line.split('|'))
        const cols=Math.max(...rows.map(row=>row.length))
        const w=Math.floor(9300/cols)
        return head+prose+`<w:tbl><w:tblPr><w:tblW w:w="9300" w:type="dxa"/></w:tblPr><w:tblGrid>${`<w:gridCol w:w="${w}"/>`.repeat(cols)}</w:tblGrid>${rows.map((row,i)=>`<w:tr>${Array.from({length:cols},(_,j)=>`<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/><w:shd w:fill="${i?'F4F7FB':'DFE8FA'}"/></w:tcPr>${para(row[j]?.trim()||'',21,'244374',!i)}</w:tc>`).join('')}</w:tr>`).join('')}</w:tbl>`
      }
      return head+prose+value.split('\n').map(line=>para(line,19,'163D6B')
        .replace('Arial','Consolas').replace('<w:spacing','<w:shd w:fill="F2F5FB"/><w:spacing').replace('110" w:line="380','0" w:line="290')).join('')
    }
    const body=para(stamp+'     /     '+file.title+(pack.duration?'     /     '+pack.duration:pack.minutes?'     /     '+pack.minutes+' 分钟':''),20,'405AF3',true)+para(pack.name,38,'182746',true,120)+(file.design?file.blocks.map(handout).join(''):file.blocks.map(([h,b],i)=>para(num(i+1)+'    '+h,27,'294DC0',true,210)+b.split('\n').map(line=>para(line)).join('')).join(''))
    zip.file('word/document.xml',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1120" w:right="1270" w:bottom="1120" w:left="1270"/></w:sectPr></w:body></w:document>`)
    return zip.generateAsync({type:'blob',compression:'DEFLATE',mimeType:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'})
  }
  // A reproducible offline exercise. Only fixed lesson fixtures are executed.
  function lab(pack){
    const [name,label,items,target]=pack.lab
    const question=target?'退货期限是多久？找到直接证据后再回答。':label==='选择订单'?'试着改变订单状态，比较下一步走向。':'原文「小林订了两份餐点，未留电话」。对照顾客、数量、电话三项信息检查输出。'
    return `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${name}</title>
    <style>*{box-sizing:border-box}body{max-width:720px;margin:0 auto;padding:22px;color:#1d2c4c;font:15px/1.7 system-ui}small{color:#5162cb}h2{margin:4px 0}button,select,textarea{font:inherit;border:1px solid #d0d9eb;border-radius:8px;padding:7px 12px;background:white}button{cursor:pointer;background:#3958ef;color:white;margin:6px}pre{background:#eff4ff;padding:14px;white-space:pre-wrap;overflow-wrap:anywhere;border-radius:10px}textarea{width:100%}</style>
    <small>星知 Studio　/　离线模拟实验</small><h2>${name}</h2><p>${question}</p>
    <label>${label} <select id="choice">${items.map((x,i)=>`<option value="${i}">${target?i+1:label==='选择订单'?x.slice(0,3):'样本 '+(i+1)}</option>`).join('')}</select></label>
    ${target?'<label>正确证据位置 <select id="rank"><option>3</option><option>4</option></select></label>':''}
    ${target?'':label==='选择订单'?'<p>测试 A01、B02 或不存在的订单编号，观察工具返回和路由。</p><input id="custom" aria-label="输入订单号" placeholder="手动输入订单号">':'<p>也可以手动录入模型返回的 JSON，再核对字段。</p><textarea id="custom" rows="2" aria-label="模型输出" placeholder="粘贴实际输出"></textarea>'}
    <button id="run">运行并记录</button><pre id="log">改变条件，至少运行两次。</pre>
    <textarea id="reflection" placeholder="比较两次结果，写下差异和下一步修改。" rows="3"></textarea>
    <button id="save">保存实验记录</button>
    <script>
    const data=${JSON.stringify(items)},results=[],target=${target},orders=${label==='选择订单'}
    document.getElementById('run').onclick=()=>{
      const n=Number(document.getElementById('choice').value)
      const rank=Number(document.getElementById('rank')?.value)
      const order=data.slice()
      if(rank===4)[order[2],order[3]]=[order[3],order[2]]
      let out=target?'Top '+(n+1)+' · 证据排第 '+rank+' 位'+'\\n'+order.slice(0,n+1).join('\\n')+'\\n'+(n+1>=rank?'命中直接证据 C':'证据不足，请勿猜测'):
        data[n]+' → '+(orders?['给出发货状态','请补充或核对编号','结束查询并告知取消'][n]:['电话无依据，格式不符','字段齐全，缺失值表达正确','缺少电话字段'][n])
      const custom=document.getElementById('custom')?.value.trim()
      if(custom&&orders){
        const state={A01:'已发货',B02:'已取消'}[custom.toUpperCase()]||null
        out='查询 '+custom+' → '+JSON.stringify({state})+' → '+(state?'答复：'+state:'需要补充订单号')
      }else if(custom){
        try{
          const obj=JSON.parse(custom)
          const problems=[]
          if(obj?.顾客!=='小林')problems.push('顾客与原文不符')
          if(obj?.数量!==2)problems.push('数量应为数字 2')
          if(obj?.电话!==null)problems.push('缺少电话字段或填写了无依据信息')
          out=custom+' → '+(3-problems.length)+'/3 项符合。'+problems.join('、')
        }catch{out=custom+' → 不能解析为 JSON，请检查字段名、引号和括号。'}
      }
      results.push(out)
      document.getElementById('log').textContent=results.join('\\n\\n')
    }
    document.getElementById('save').onclick=()=>{
      if(!results.length)return
      const a=document.createElement('a')
      a.href=URL.createObjectURL(new Blob([results.join('\\n\\n')+'\\n\\n'+document.getElementById('reflection').value],{type:'text/plain;charset=utf-8'}))
      a.download='实验记录.txt'
      a.click()
      setTimeout(()=>URL.revokeObjectURL(a.href),3000)
    }
    <\/script></html>`
  }
  function download(blob,name){
    const a=document.createElement('a')
    a.href=URL.createObjectURL(blob)
    a.download=safe(name.slice(0,name.lastIndexOf('.')))+name.slice(name.lastIndexOf('.'))
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  }
  async function exportPack(pack,index=-1){
    await MaterialFiles.library('jszip')
    const zip=new JSZip()
    const create=f=>f.kind===0?slides(pack,f):word(pack,f)
    const filename=f=>f.title+(f.kind===0?'.pptx':'.docx')
    if(index>=0){
      const file=pack.files[index]
      return download(await create(file),clipName(pack.name)+'-'+filename(file))
    }
    for(const [i,f] of pack.files.entries())zip.file(num(i+1)+'-'+filename(f),await create(f))
    if(pack.lab)zip.file('07-离线实验.html',lab(pack))
    if(pack.refs.length)zip.file('引用资料.txt',pack.refs.map(r=>'《'+r.source+'》\n'+r.body).join('\n\n'))
    download(await zip.generateAsync({type:'blob'}),clipName(pack.name)+'-教学材料.zip')
  }
  const clipName=s=>MaterialPlan.clip(s,40)
  return {exportPack,lab,download}
})()
