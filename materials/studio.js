const MaterialStudio=(()=>{
  const engine=MaterialPlan
  const labels={outline:'课程大纲',detail:'首课目标',audience:'学员群体',base:'已有基础',minutes:'首课时长',environment:'授课环境'}
  const icons=['ppt','book','list','target','shield','quiz']
  const pending=p=>!!p?.kit&&!p.kit.created
  const allowed=()=>canDevelop()&&can('outline','edit')&&can('activities','edit')&&can('docs','edit')
  const d=()=>pro()?.kit
  const allowedHere=()=>page===13&&!!d()&&canAccessProject(pro())&&can('docs')&&can('outline')&&can('activities')
  const writable=()=>allowedHere()&&allowed()&&!locked(pro())&&pro().status!=='已上线'&&!pendingStudioState
  const drafting=()=>writable()&&!d().created
  const act=(label,fn,icon='',cl='btn')=>btn(label,'MaterialStudio.'+fn,icon,cl)
  const title=(h,p='')=>`<div><h2>${esc(h)}</h2>${p?`<p>${esc(p)}</p>`:''}</div>`
  let part=0,slide=0,sourceTab=false,busy=false,exporting=false
  function start(request,docs){
    if(!allowed()||!can(0,'agent')){deny();return false}
    const kit=engine.init(request,docs)
    if(kit.lessons.length&&(engine.insist(request)||!engine.next(kit))){
      kit.phase='confirm';kit.original=engine.insist(request)
    }
    const p={id:state.projs.length,owner:accountId,name:kit.title,ver:10,gs:[],units:[{title:kit.title,desc:'准备教学材料',pts:[]}],last:0,
      status:'研发中',audience:'',goal:'',hist:[],issues:[],log:[],teaching:{},fb:[],users:0,classes:0,rate:null,teachers:0,kit}
    state.projs.push(p)
    includeCreated(1,p.id)
    StudioHome.edited(p,0)
    note(actorName()+' 开始按大纲准备教学材料',p)
    open(p.id)
    return true
  }
  function open(id,i=0){
    const p=state.projs[id]
    if(!p?.kit||!canAccessProject(p)||!can('docs')||!can('activities')||!can('outline')||(!p.kit.created&&!allowed()))return deny()
    pid=id;idx=i;p.kit.active=i;part=0;slide=0;sourceTab=false;go(13)
  }
  function refresh(top=false){
    closeModal();render()
    if(top)window.scrollTo(0,0)
  }
  function sync(top=false){
    pro().name=pro().units[0].title=d().title
    StudioHome.edited(pro(),0)
    save();refresh(top)
  }
  function screen(){
    const s=d(),n=s.created?2:s.phase==='confirm'?1:0
    return `<div class="mk">
      <div class="mk-header"><div><h1>按大纲生成材料</h1><p>${esc(s.title)}　·　本地模拟</p></div>
        <div class="mk-progress">${['资料与访谈','确认大纲','教学材料'].map((v,i)=>`<span class="${i===n?'on':i<n?'past':''}"><b>${i<n?I('check',15):i+1}</b>${v}</span>`).join('')}</div>
      </div>
      ${n===2?results(s):`<div class="mk-grid"><section class="mk-main panel">${n?confirmation(s):interview(s)}</section>${side(s)}</div>`}
    </div>`
  }
  const agent=()=>`<div class="mk-agent">${bot}<b>星知 <span>Super Agent</span></b></div>`
  function facts(s){
    return `<div class="mk-facts">${Object.entries(labels).map(([k,l])=>{
      const v=k==='outline'?s.lessons.length?s.lessons.length+' 节课':'':s.facts[k]
      return `<div>${I(v?'check':'message',15)}<span>${l}</span><b class="${v?'':'mk-grey'}">${v?esc(v)+(k==='minutes'?' 分钟':''):'未提供'}</b></div>`
    }).join('')}</div>`
  }
  function side(s){
    return `<div class="mk-aside">
      <section class="panel mk-panel"><div class="between"><h3>课程信息</h3>${act('查看原稿','original()','file','text sm')}</div>${facts(s)}</section>
      <section class="panel mk-panel"><div class="between"><h3>参考资料 · ${s.docs.length}</h3>${act('添加资料','attach()','plus','text sm')}</div>
      ${s.docs.map((doc,k)=>`<div class="mk-file"><button onclick="MaterialStudio.inspect(${k})">${I('file',18)}<div>${esc(doc.name)}<small>${doc.body.length} 字${doc.cut?' · 已截取':''}${s.primary===k?' · 当前大纲':''}</small></div></button>${s.primary===k?pill('大纲','indigo'):act('用作大纲',`use(${k})`,'','text sm')}</div>`).join('')||'<p>可添加讲稿、案例、往期课件或代码。确认时可以核对引用的段落。</p>'}
      <input type="file" id="mkFiles" hidden multiple accept="${MaterialFiles.accept}" onchange="MaterialStudio.upload(this)">
      <div id="mkWarnings" role="status">${esc(s.warning)}</div>
      </section>
    </div>`
  }
  function original(){
    if(!allowedHere())return
    modal('原始大纲与需求',`<p class="pre">${esc(d().raw||'尚未提供大纲')}</p>${d().request&&d().raw!==d().request?`<h3 class="mt">最初的需求</h3><p class="pre">${esc(d().request)}</p>`:''}`,'',680)
  }
  function inspect(k){
    if(!drafting())return
    const doc=d().docs[k]
    modal(doc.name,`<p class="pre">${esc(doc.body)}</p>`,cancel()+(k===d().primary?'':act('用作大纲',`use(${k})`,'list','primary')),680)
  }
  function use(k){
    if(!drafting())return
    const s=d()
    engine.select(s,k,s.docs[k].body)
    s.phase=engine.next(s)?'interview':'confirm';s.original=false;s.ask='';s.text=''
    s.conversation.push({q:'已切换大纲来源',a:s.docs[k].name})
    sync(true)
  }
  function attach(){if(drafting()&&!busy)$('#mkFiles').click()}
  async function upload(el){
    if(!drafting()||busy)return
    const s=d(),files=[...el.files];el.value='';busy=true
    $('#mkWarnings').textContent='正在本地提取正文…'
    try{
      const {docs,warnings}=await MaterialFiles.readAll(files,MaterialFiles.maxDocs-s.docs.length)
      if(!drafting()||s!==d())return
      const at=s.docs.length
      s.docs.push(...docs);s.warning=warnings.join('\n')
      if(!s.lessons.length&&docs.length){
        const k=docs.findIndex(doc=>/大纲|目录|outline/i.test(doc.name))
        if(k>=0||docs.length===1)return use(at+Math.max(0,k))
      }
      sync()
    }finally{busy=false}
  }
  function interview(s){
    const key=s.ask||engine.next(s)||'update'
    const [q,hint,choices]=engine.probe(s,key)
    const entries=s.conversation
    return `${agent()}
      <div class="mk-dialog">
      ${entries.length?`<details class="mk-history"><summary>查看访谈记录 · ${entries.length} 轮</summary>${entries.map(x=>`<p>${esc(x.q)}</p><div class="mk-reply">${esc(x.a)}</div>`).join('')}</details>
      <div class="mk-reply">${esc(engine.clip(entries.at(-1).a,200))}</div>`:
      `<div class="mk-note">${s.lessons.length?'已识别 '+s.lessons.length+' 节课，将从「'+esc(engine.clip(s.lessons[0].title,62))+'」开始。':'我会先核对大纲、学员情况和授课条件，确认后再做第一节课的材料。'}</div>`}
      <h2>${q}</h2><p>${hint}</p>
      <div class="mk-answers">${choices.map((v,i)=>act(v,`respond(${i})`,'','mk-choice')).join('')}</div>
      </div>
      <div class="mk-composer"><textarea id="mkInput" aria-label="回复星知" rows="3" maxlength="24000" placeholder="${key==='outline'?'在这里粘贴大纲或输入第一节课的标题…':'直接回复，也可以一次补充多项信息…'}" oninput="MaterialStudio.type(this.value)" onkeydown="if(event.key==='Enter'&&!event.shiftKey&&!event.isComposing){event.preventDefault();MaterialStudio.respond()}">${esc(s.text)}</textarea>
        <div class="between">${act('上传资料','attach()','paper','text sm')}${act('发送','respond()','send','primary')}</div>
      </div>
      <div class="mk-foot"><small>确认前可以继续修改</small>${s.lessons.length?act('沿用原大纲，跳过访谈','confirm(true)','chev','text'):''}</div>`
  }
  function type(text){if(drafting())d().text=text}
  function respond(i){
    if(!drafting()||busy)return
    const s=d(),k=s.ask||engine.next(s)||'update',q=engine.probe(s,k)
    const answer=i===undefined?val('mkInput'):q[2][i]
    if(!answer)return toast('请先回复或选择一个示例')
    if(engine.insist(answer)&&s.lessons.length&&k!=='outline'){s.text='';return confirm(true)}
    if(k==='outline'&&!engine.parse(answer).lessons.length)return toast('请提供具体的课名或目录，例如「第一课 向量检索」')
    const problem=engine.answer(s,k,answer)
    if(problem)return toast(problem)
    s.conversation.push({q:q?.[0]||'补充说明',a:answer})
    s.text='';s.ask=''
    if(!engine.next(s)||k==='update'||s.original)s.phase='confirm'
    sync(true)
  }
  function ask(key){
    if(!drafting())return
    const s=d()
    s.ask=key;s.phase='interview';s.text=key==='outline'?s.raw:'';if(!key)s.original=false
    sync(true);$('#mkInput').focus()
  }
  function confirm(original=false){
    if(!drafting()||busy||!d().lessons.length)return
    d().original=original;d().phase='confirm';d().ask='';sync(true)
  }
  function confirmation(s){
    return `${agent()}<div class="mk-check">${title('按这份大纲制作第一节课？','保留原有课序。确认后先生成课件、讲义和测、学、练、评所需的配套材料。')}
    ${engine.next(s)?`<div class="mk-note">${s.original?'已选择沿用原大纲。':''}未提供的内容按示例准备${s.facts.minutes?'':'，首课暂按 45 分钟安排'}。${act('继续访谈','ask(null)','','text sm')}</div>`:''}
    <div class="mk-outline">${s.lessons.map((l,i)=>{
      const refs=engine.matches(s,i)
      return `<details ${i===0?'open':''}><summary><b>${num(i+1)}　${esc(l.title)}</b> ${i===0?pill('先制作','indigo'):''} <small>${refs.length} 条引用</small></summary>
      ${l.detail?`<p>${esc(l.detail)}</p>`:''}
      ${refs.map(r=>`<blockquote>${esc(r.body)}<div class="between"><small>${esc(r.source)} · ${r.pinned?'手动指定':'关键词匹配'}</small>${act('移除',`exclude(${i},${r.k})`,'','text sm')}</div></blockquote>`).join('')||'<p>未匹配到参考段落，仅依据大纲与示例制作。</p>'}
      ${s.docs.some((_,k)=>s.primary!==k)?act('选择资料段落',`pick(${i})`,'cite','text sm'):''}</details>`
    }).join('')}</div></div>
    <div class="mk-foot"><div class="row wrap">${act('修改大纲',"ask('outline')",'pen','text sm')}${act('补充说明',"ask('update')",'message','text sm')}</div>
      ${act('确认大纲，生成第一节课','produce()','spark','primary')}</div>`
  }
  function pick(i){
    if(!drafting())return
    modal('为第 '+(i+1)+' 节选择资料',`<p class="note">点选一段，替换这份资料的自动摘录。每节课最多引用四份资料。</p>`+
      d().docs.map((doc,k)=>k===d().primary?'':`<details class="blank mt"><summary>${esc(doc.name)}</summary>${paragraphs(doc).map((t,n)=>`<button class="mk-quote" onclick="MaterialStudio.pin(${i},${k},${n})">${esc(t)}</button>`).join('')}</details>`).join(''),'',700)
  }
  const paragraphs=doc=>doc.body.split(/\n|(?<=。)/).flatMap(t=>t.match(/.{1,320}/gu)||[]).map(t=>t.trim()).filter(Boolean)
  function pin(i,k,n){
    if(!drafting())return
    const s=d()
    s.ignored[i]=(s.ignored[i]||[]).filter(v=>v!==k)
    const pins=s.pins[i]??={}
    if(Object.keys(pins).length>=4&&!pins[k])return toast('请先移除一份已指定的资料')
    pins[k]=paragraphs(s.docs[k])[n]
    sync()
  }
  function exclude(i,k){
    if(!drafting())return
    if(d().pins[i])delete d().pins[i][k]
    const ignored=d().ignored[i]??=[]
    ignored.push(k)
    sync()
  }

  function produce(){
    if(!writable()||busy)return deny()
    const s=d(),p=pro(),i=s.created
    if(!s.lessons[i]||(!i&&s.phase!=='confirm'))return
    const pack=LessonBuilder.make(s,i)
    p.audience=[s.facts.audience,s.facts.base].filter(Boolean).join(' · ')||'未指定'
    p.goal=s.facts.detail||pack.objective
    if(!i){
      s.phase='ready';s.confirmedAt=time();s.author=actorName();s.packs=[]
      p.units=[]
    }
    s.active=i;s.packs.push(pack);s.created++
    p.units.push({title:pack.name,desc:pack.objective,pts:[...new Set([s.lessons[i].detail||pack.objective,...pack.refs.map(r=>r.body)])],
      activities:LessonBuilder.activitiesFor(pack)})
    p.gs=[{title:s.title,days:Math.ceil(s.packs.reduce((n,x)=>n+x.minutes,0)/360),desc:p.goal,goal:s.packs.map(x=>x.objective),
      list:p.units.map((u,j)=>({title:u.title,id:j,g:0,j}))}]
    part=0;slide=0;idx=i;p.last=i
    StudioHome.edited(p,i)
    note(actorName()+' 确认大纲，制作了第 '+(i+1)+' 节课的教学材料')
    refresh(true)
  }
  function results(s){
    const pack=s.packs[s.active],file=pack.files[part]
    return `<div class="mk-produced"><div>${title('第 '+(s.active+1)+' 节　'+pack.name,pack.minutes+' 分钟　·　'+pack.files.length+' 份材料　·　'+pack.refs.length+' 条引用')}
      <div class="mk-stages">${pack.stages.map((x,i)=>act(x.label+'　'+x.minutes+' 分钟',`view(${[2,1,3,4][i]})`,'','mk-stage')).join('')}</div></div>
      <div class="row wrap">${btn(writable()?'在项目中编辑':'在项目中查看',`openProject(${pid},${s.active},2)`,'pen')}${act('下载整包','download()','folder','primary')}</div></div>
      <div class="mk-result-grid"><section class="mk-menu panel">
      <h3>本节材料</h3>
      ${pack.files.map((f,k)=>`<button aria-pressed="${part===k}" onclick="MaterialStudio.view(${k})">${I(icons[k])}${f.title}<small>${k?'DOCX':'PPTX'}</small></button>`).join('')}
      ${pack.lab?act('打开离线实验','experiment()','tech','mk-lab'):''}
      <div class="mk-lesson-list"><h3>已确认的大纲</h3>
      ${s.lessons.map((l,k)=>`<button ${k>=s.created?'disabled':''} aria-pressed="${s.active===k}" onclick="MaterialStudio.lesson(${k})">${num(k+1)} <span>${esc(l.title)}</span>${k<s.created?I('check',14):''}</button>`).join('')}
      ${s.created<s.lessons.length&&writable()?act('生成第 '+(s.created+1)+' 节材料','produce()','plus','gentle'):''}</div></section>
      <section class="mk-preview panel"><div class="between wrap">${title(file.title,part?'可编辑 Word 文档':file.blocks.length+' 页 · 可编辑 PowerPoint')}
      ${act('下载 '+(part?'DOCX':'PPTX'),`download(${part})`,'file','btn')}</div>
      ${part?`<div class="mk-paper">${file.blocks.map(([h,b],k)=>`<h3>${num(k+1)}　${esc(h)}</h3><p>${esc(b)}</p>`).join('')}</div>`:deckView(pack,file)}
      ${part===3&&pack.lab?act('打开离线实验','experiment()','tech','gentle'):''}
      <div class="mk-foot"><small>此处保留生成稿，在课程项目中可继续修改副本。</small>${act('查看原大纲','original()','list','text sm')}</div>
      </section></div>`
  }
  function deckView(pack,file){
    const [h,b,phase]=file.blocks[slide]
    return `<div class="mk-slide ${slide?'':'cover-page'}"><div>星知 Studio　 /　 ${esc(phase)}</div><h2>${esc(h)}</h2><p>${esc(b)}</p><small>${num(slide+1)}　/　${num(file.blocks.length)}</small></div>
    <div class="mk-pages">${file.blocks.map((v,i)=>`<button aria-pressed="${i===slide}" onclick="MaterialStudio.view(0,${i})">${num(i+1)} ${esc(v[2])}</button>`).join('')}</div>`
  }
  function view(k,i=0){
    if(!allowedHere())return
    part=k;slide=i;render()
    if(innerWidth<840)$('.mk-preview').scrollIntoView({block:'start'})
  }
  function lesson(i){
    if(!allowedHere()||i>=d().created)return
    d().active=i;part=slide=0;refresh(true)
  }
  function experiment(){
    if(!allowedHere())return deny()
    const pack=d().packs[d().active]
    modal(pack.lab[0],`<iframe class="mk-labframe" title="离线模拟实验" sandbox="allow-scripts allow-downloads"></iframe>`,btn('关闭','closeModal()')+act('下载实验页','saveLab()','file','primary'),720)
    $('.mk-labframe').srcdoc=MaterialExport.lab(pack)
  }
  function saveLab(){
    if(!allowedHere())return deny()
    MaterialExport.download(new Blob([MaterialExport.lab(d().packs[d().active])],{type:'text/html;charset=utf-8'}),'离线实验.html')
  }
  async function download(k=-1){
    if(!allowedHere()||exporting)return
    exporting=true;toast('正在准备下载…')
    try{await MaterialExport.exportPack(d().packs[d().active],k);toast('材料已生成，正在下载')}
    catch(e){console.error(e);toast('导出失败，请重新加载页面再试')}
    finally{exporting=false}
  }
  return {start,open,pending,allowed,screen,original,inspect,use,attach,upload,type,respond,ask,confirm,pick,pin,exclude,produce,
    view,lesson,experiment,saveLab,download}
})()
