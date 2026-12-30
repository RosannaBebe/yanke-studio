// Research home. Course identity is (project id, unit index), independent of its current title or status.
const StudioHome = (() => {
  const active = () => page === 0 && can(0,'agent') && canDevelop()
  const placeholder='说说你想做什么，也可以上传大纲制作整套材料…'
  const examples = ['面向有 Python 基础的大学生，设计一门 6 小时的《RAG 企业知识库实战》课程。','帮我为零基础学员设计一节 45 分钟的 RAG 检索实操课。','《RAG 企业知识库实战》\n第一节 检索结果与 Top K\n目标：能对比两次检索，找出漏检原因。\n第二节 为回答标注来源\n学员：有 Python 基础的大学生']
  let session
  const prompts=[
    '今天需要制作什么？',
    '这次想做哪份教学材料？',
    '需要我帮您做些什么？',
    '今天要为课堂准备什么？',
    '咱们先做哪份材料？'
  ]
  function nextPrompt(){
    // Keep the wording fixed while editing, even if the composer renders again.
    const key='xingzhi.home.prompt.'+accountId
    let last=session.prompt
    try{last=localStorage.getItem(key)??last}catch{}
    const next=prompts[(prompts.indexOf(last)+1)%prompts.length]
    try{localStorage.setItem(key,next)}catch{}
    return next
  }
  const periods=[
    [5*60,'早上好'],[9*60,'上午好'],[11*60+30,'中午好'],[13*60+30,'下午好'],[18*60,'晚上好']
  ]
  const minutesNow=now=>now.getHours()*60+now.getMinutes()
  function salutation(now){
    return (periods.findLast(([start])=>start<=minutesNow(now))||periods.at(-1))[1]
  }
  // Update only the greeting when the time changes. The draft and prompt stay put.
  let clock
  function startClock(){
    clearTimeout(clock)
    const now=new Date(),next=new Date(now)
    const upcoming=periods.find(([start])=>start>minutesNow(now))
    next.setHours(0,upcoming?upcoming[0]:24*60+periods[0][0],0,0)
    clock=setTimeout(updateTime,next-now)
  }
  function updateTime(){
    const label=$('#homeSalutation')
    if(!label)return
    label.textContent=salutation(new Date())
    startClock()
  }
  window.addEventListener('focus',updateTime)
  document.addEventListener('visibilitychange',updateTime)
  function clear(){ session=null }
  function initCourses(){
    // Append once without renumbering existing projects, version snapshots or scoped grants.
    if(state.homeEdits)return
    const units=[
      {title:'Python+AI从入门到大神一套通关',desc:'从 Python 基础语法开始，用一份表格完成数据清洗、统计与 AI 摘要。',pts:['变量和数据类型','列表与字典','函数与异常处理','读取 CSV','用模型生成摘要']},
      {title:'Python+FastAPI+LangGraph多Agent搭建企业级AI应用',desc:'构建一个企业问答服务，让检索和核验两个智能体协作，再用 FastAPI 暴露接口。',pts:['FastAPI 请求模型','LangGraph 状态','检索与核验节点','条件路由','接口测试']},
      {title:'2025最新版JavaWeb+AI',desc:'以外卖订单为案例，实现从下单到订单查询的后台服务，并接入智能客服。',pts:['HTTP 请求与响应','Spring Boot 接口','订单持久化','异常处理','客服问答']}
    ]
    // Keep examples editable in the same course editor as existing projects.
    for(const u of units){
      u.activities=activities(u)
      u.activities[2].sco=[{kind:7,name:u.title+' · 课程讲义',parts:[{kind:2,name:'课堂指导',body:material(u,2)}]}]
      const homework=u.activities[3]
      homework.type='作业'
      homework.name='课后作业'
      homework.sco[0].name=u.title+' · 课后作业'
    }
    const id=state.projs.length
    const goal='独立交付一项可运行的 AI 应用，说明技术选型并展示测试结果。'
    const gs=[{title:'编程与 AI 应用',days:12,desc:'从编程基础到智能应用开发。',goal:[goal],list:units.map((u,j)=>({id:j,g:0,j,title:u.title}))}]
    state.projs.push({id,name:'编程与 AI 开发实战',owner:0,ver:10,status:'研发中',sampleCourses:true,
      gs,units,last:0,goal,audience:'大学生与在职开发者',users:0,classes:0,rate:null,teachers:0,
      hist:[],issues:[],log:[{msg:'导入三门示例课程',when:date(-3)}],teaching:{},fb:[]})
    state.homeEdits={0:units.map((u,i)=>({id,i,at:Date.now()-[12*60000,86400000,259200000][i]}))}
  }
  function edited(p,i){
    const list=state.homeEdits[accountId]||[]
    state.homeEdits[accountId]=[{id:p.id,i,at:Date.now()},...list.filter(r=>r.id!==p.id||r.i!==i)]
  }
  function recents(){
    if(!mayOpenProject())return []
    return (state.homeEdits[accountId]||[]).filter(({id,i})=>{
      const p=state.projs[id]
      return canAccessProject(p)&&p.units[i]
    }).slice(0,3)
  }
  function since(at){
    const mins=Math.max(0,Math.floor((Date.now()-at)/60000))
    const day=d=>Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())
    const daysAgo=(day(new Date())-day(new Date(at)))/86400000
    return (mins<1?'刚刚':mins<60?mins+' 分钟前':daysAgo===0?Math.floor(mins/60)+' 小时前':daysAgo===1?'昨天':daysAgo+' 天前')+'编辑'
  }
  function header(){
    const hubs=[can(11)?11:resourcePages.find(k=>can(k)),9,10,5].filter(k=>can(k))
    const links=hubs.map(k=>btn(k===11?'资源中心':menus[k],`go(${k})`,symbols[k],'')).join('')
    return `<div class="home-head">
      <button class="home-logo" onclick="go(0)" aria-label="星知 Studio 首页">${logo}星知 <b>Studio</b></button>
      <div class="home-nav">
        <button class="home-projects" aria-label="课程项目" onclick="go(1)">${I('folder',19)}<span>课程项目</span></button>
        <details class="home-space"><summary>${I('home',18)}工作空间${I('down',15)}</summary>
          <div class="home-menu" onclick="this.parentElement.open=false">
            ${myWizard()?btn('继续上次制课','resumeDraft()','clock',''):''}
            ${links}<hr>
            ${btn('搜索课程、资源','searchAll()','search','')}
            ${btn('工作通知','notices()','bell','')}
            ${btn('演示指南','guide()','help','')}
            ${btn('版本记录 '+siteVersion,'releaseInfo()','clock','')}
            ${can(5,'configure')&&!permissionUI.back?btn('重置演示','resetDemo()','reset',''):''}
          </div>
        </details>
        <button class="home-person" title="${esc(actorName())} · 切换角色" aria-label="切换角色" onclick="switcher()">${esc(actorName()[0])}</button>
      </div>
    </div>`
  }
  document.addEventListener('click',e=>{
    const menu=$('.home-space[open]')
    if(menu&&!menu.contains(e.target))menu.open=false
  })
  document.addEventListener('keydown',e=>{
    const menu=$('.home-space[open]')
    if(menu&&e.key==='Escape'){menu.open=false;menu.querySelector('summary').focus()}
  })
  function message(){
    const answer=session.text.trim()
    const unit=session.unit&&/^\d+$/.test(answer)?' 页':''
    return [...session.history,answer+unit].filter(Boolean).join('，')
  }
  function hint(){
    const s=session
    if(s.text.trim()||s.sources.length||s.history.length){
      const task=QuickPlan.infer(message(),s.sources)
      const suggestion=QuickPlan.summary(task)||(s.question?'补充一句就可以继续':'告诉我想做成什么，我会按需准备。')
      const see={outline:0,design:1,kit:2}[task.route]
      return `<span class="home-route">${I('spark',18)}${esc(suggestion)}</span>${see!=null?btn('查看示例',`StudioHome.example(${see})`,'eye','home-swap'):''}`
    }
    return `<span class="home-hint-title">${I('spark',18)}你可以这样说</span>
      <button class="home-quote" title="填入这句话" onclick="StudioHome.tryPhrase()">${esc(QuickPlan.examples[s.index])}${I('external',15)}</button>
      <button class="home-swap" onclick="StudioHome.nextPhrase()">${I('reset',15)}换一句</button>`
  }
  function refresh(){
    $('#homeHint').innerHTML=hint()
    $('.home-send').disabled=session.reading||(!session.text.trim()&&(!session.sources.length||session.history.length))
    $('#mkFormats').hidden=!session.sources.length
  }
  function write(value){session.text=value;refresh()}
  function nextPhrase(){
    session.index=(session.index+1)%QuickPlan.examples.length
    refresh()
    $('.home-swap')?.focus({preventScroll:true})
  }
  function fill(text){
    const el=$('#request')
    el.value=text
    write(text)
    el.focus()
  }
  function tryPhrase(){fill(QuickPlan.examples[session.index])}
  function followUp(task){
    session.history=[message()]
    session.question=task.question
    session.unit=task.unit
    session.text=''
    render()
    $('#request').focus()
  }
  function revise(){
    const old=message()
    session.history=[]
    session.question=''
    session.unit=''
    session.text=old
    render()
    $('#request').focus()
  }
  function renderHome(){
    const recent=recents(), first=!recent.length
    if(!session||session.actor!==accountId||session.role!==activeRoleId){
      session={actor:accountId,role:activeRoleId,index:0,text:'',sources:[],history:[],question:''}
    }
    if(!session.prompt||!$('.home-greeting'))session.prompt=nextPrompt()
    startClock()
    const cite=resourcePages.some(k=>can(k))||availableOutlines().length>0
    session.sources=session.sources.filter(s=>s.plan?can('outline')&&canAccessProject(state.projs[s.project]):!s.id||assetList().some(a=>a.id===s.id))
    return `<section class="home-launch ${first?'first-visit':''}">
      <h1 class="home-greeting"><span>${esc(actorName()[0])}老师，<span id="homeSalutation">${salutation(new Date())}</span>！</span>${session.prompt}</h1>
      <p class="home-caption">从一个主题规划整门课，也可以只做一份课件或讲义。</p>
      <div class="home-composer">
        ${session.question?`<div class="home-clarify"><div><span>${esc(session.history.join('，'))}</span>${btn('修改原话','StudioHome.revise()','','text')}</div><b>${I('spark')}${esc(session.question)}</b></div>`:''}
        <div id="sourceList">${chips()}</div>
        <textarea id="request" rows="2" aria-label="告诉星知 Super Agent 你的任务" placeholder="${session.question?'在这里补充你的想法…':placeholder}"
          oninput="StudioHome.write(this.value)" onkeydown="if(event.key==='Enter'&&!event.isComposing&&!event.shiftKey){event.preventDefault();StudioHome.send()}">${esc(session.text)}</textarea>
        <div class="home-tools">
          <input hidden type="file" id="homeFile" multiple accept="${MaterialFiles.accept}" onchange="StudioHome.upload(this)">
          ${btn('上传资料',"$('#homeFile').click()",'plus','')}
          ${cite?`<button id="homeCite" aria-controls="resourceDrawer" aria-expanded="false" onclick="StudioHome.pickResource()">${I('cite',17)}引用资源</button>`:''}
          <button class="home-send" ${session.reading||(!session.text.trim()&&(!session.sources.length||session.history.length))?'disabled':''} onclick="StudioHome.send()" aria-label="发送任务" title="发送任务">发送 ${I('up',18)}</button>
        </div>
        <div id="homeHint" aria-live="polite">${hint()}</div>
      </div>
      <div id="mkFormats" ${session.sources.length?'':'hidden'}>支持 DOCX、PPTX、XLSX、文字版 PDF、文本和代码　·　每份最多读取 2.4 万字</div>
      <div id="mkUploadState" role="status">${esc(session.warning)}</div>
      <div class="home-samples">${I('eye',17)}查看成果示例
        <button onclick="StudioHome.example(0)">课程大纲</button>
        <button onclick="StudioHome.example(2)">首课材料包</button>
      </div>
      ${IntroStudio.recents()}${SlideStudio.recents()}
      ${recent.length?`<section class="home-recent"><div class="between"><h2>${I('clock',20)}最近编辑的课程</h2>
        <button onclick="StudioHome.allCourses()">全部课程${I('chev',16)}</button></div>
        ${recent.map(courseRow).join('')}</section>`:''}
    </section>${cite?resourceDrawer():''}`
  }
  function courseRow({id,i,at},color){
    const u=state.projs[id].units[i],name=esc(u.title)
    const links=MaterialStudio.pending(state.projs[id])?btn('继续准备材料',`MaterialStudio.open(${id})`,'file',''):CoursePlan.pending(state.projs[id])?btn(CoursePlan.statusLabel(state.projs[id]),`openProject(${id})`,"list",""):[['list','课程大纲'],['ppt','课件'],['book','讲义'],['media','视频'],['quiz','作业']]
      .map(([icon,label],k)=>(k===0?can('outline'):can('docs'))?btn(label,`StudioHome.openPart(${id},${i},${k})`,icon,''):'').join('')
    const kit=state.projs[id].kit&&can('docs')&&can('activities')&&can('outline')
    return `<div class="home-folder">
      <div class="home-row"><button class="home-open" onclick="${kit?`MaterialStudio.open(${id},${i})`:CourseDesign.eligible(state.projs[id])?`CourseDesign.open(state.projs[${id}])`:`openProject(${id},${i})`}">${folderArt(color)}<span>${name}</span></button>
      <time datetime="${new Date(at).toISOString()}">${since(at)}</time>
      ${links?`<button class="home-expand" aria-label="展开或收起${name}的资料" aria-expanded="false" aria-controls="folder${color}" onclick="StudioHome.toggle(this)">${I('down',17)}</button>`:''}</div>
      <div class="home-parts" id="folder${color}" hidden>${links}</div>
    </div>`
  }
  function toggle(el){
    const target=document.getElementById(el.getAttribute('aria-controls'))
    target.hidden=!target.hidden
    el.setAttribute('aria-expanded',!target.hidden)
  }
  function allCourses(){
    if(!active()||!mayOpenProject())return deny()
    modal('全部课程','<input type="search" id="allUnits" aria-label="搜索课程" placeholder="搜索课程或所属项目" oninput="StudioHome.searchUnits()"><div id="unitResults"></div>','',680)
    searchUnits()
    $('#allUnits').focus()
  }
  function searchUnits(){
    const q=val('allUnits').toLowerCase()
    $('#unitResults').innerHTML=permittedProjects().flatMap(p=>p.units.map((u,i)=>({p,u,i})))
      .filter(({p,u})=>(u.title+p.name).toLowerCase().includes(q))
      .map(({p,u,i})=>`<button class="hot" onclick="openProject(${p.id},${i})"><div class="grow">${esc(u.title)}<small>${esc(p.name)}</small></div>${I('chev')}</button>`).join('')||empty('没有匹配的课程')
  }
  function openPart(id,i,k){
    const p=state.projs[id]
    if(!active()||!canAccessProject(p)||!can(k?'docs':'outline'))return deny()
    if(CourseDesign.eligible(p)&&[1,2].includes(k)){
      if(CourseDesign.open(p))CourseDesign.select(k===2?3:p.units[0].design.work[2].length?2:1)
      return
    }
    if(!k)return openProject(id,i)
    const u=p.units[i]
    const docs=activities(u).flatMap((a,ai)=>a.sco.map((s,j)=>({s,ai,j})))
    const matches=docs.filter(({s})=>k===1?s.kind===0:k===2?s.kind===7&&!s.parts.some(t=>[4,9].includes(t.kind)):k===3?s.parts.some(t=>[4,9].includes(t.kind)):s.kind===6)
    openProject(id,i,2)
    if(!matches.length)return toast('暂未添加此类资料，已打开课程教学资料')
    if(matches.length===1)return showSCO(matches[0].ai,matches[0].j)
    modal(u.title,matches.map(({s,ai,j})=>btn(s.name,`showSCO(${ai},${j})`,'file','hot')).join(''))
  }

  function chips(){
    return session.sources.map((s,i)=>`<button class="home-chip" onclick="StudioHome.remove(${i})" title="移除${esc(s.name)}">${I('file',16)}<span>${esc(s.name)}${s.cut?' · 已截取':''}</span>${I('x',15)}</button>`).join('')
  }
  function remove(i){session.sources.splice(i,1);$('#sourceList').innerHTML=chips();refresh()}
  function attach(s){
    if(session.sources.length>=MaterialFiles.maxDocs)return toast('最多可引用 10 份资料')
    if(session.sources.some(x=>s.id?s.id===x.id:!x.id&&s.name===x.name))return toast('该资料已添加')
    session.sources.push(s)
    $('#sourceList').innerHTML=chips();refresh()
    if($('#resourceDrawer:not([inert])'))findResource()
  }
  async function upload(el){
    const files=Array.from(el.files),owner=session
    el.value=''
    if(owner.reading)return
    owner.reading=true;refresh()
    $('#mkUploadState').textContent='正在本地提取正文…'
    el.disabled=true
    try{
      const {docs,warnings}=await MaterialFiles.readAll(files,MaterialFiles.maxDocs-owner.sources.length)
      if(!active()||owner!==session)return
      for(const doc of docs)attach(doc)
      owner.warning=warnings.join('\n')
      $('#mkUploadState').textContent=owner.warning
    }finally{owner.reading=false;el.disabled=false;if(owner===session&&active())refresh()}
  }
  const availableOutlines=()=>can('outline')?permittedProjects().filter(p=>p.syllabus?.phase==='production'):[]
  function resourceDrawer(){
    return `<div class="home-shade" aria-hidden="true" onclick="StudioHome.closeResources()"></div>
      <section id="resourceDrawer" aria-labelledby="resourceTitle" inert>
        <div class="ref-head">
          <div class="between"><h2 id="resourceTitle">${I('cite',21)}引用资源</h2>
            ${ic('x','关闭资源抽屉','StudioHome.closeResources()')}</div>
          <label class="ref-search">${I('search',18)}
            <input type="search" id="resourceKeyword" aria-label="搜索可用资源" placeholder="搜索资源名称、类型或分组" oninput="StudioHome.findResource()">
          </label>
          <div class="ref-filters" role="group" aria-label="资源类型"></div>
        </div>
        <div class="ref-meta"><span id="refCount" role="status"></span><span id="refUsage"></span></div>
        <div id="homeAssets"></div>
      </section>`
  }
  function pickResource(){
    const drawer=$('#resourceDrawer')
    if(!active()||!drawer)return deny()
    if(!drawer.inert)return closeResources()
    const tabs=[['all','全部']]
    if(availableOutlines().length)tabs.push(['plan','已审大纲'])
    for(const k of resourcePages)if(can(k))tabs.push([k,ResourceHub.typeName(k)])
    $('.ref-filters').innerHTML=tabs.map(([k,label])=>`<button data-type="${k}" aria-pressed="${k==='all'}" onclick="StudioHome.findResource(this)">${label}</button>`).join('')
    $('#resourceKeyword').value=''
    $('#homeCite').setAttribute('aria-expanded','true')
    drawer.inert=false
    findResource()
    $('#resourceKeyword').focus({preventScroll:true})
  }
  function closeResources(focus='#homeCite'){
    const drawer=$('#resourceDrawer')
    if(!drawer||drawer.inert)return
    $('#homeCite').setAttribute('aria-expanded','false')
    if(focus)$(focus)?.focus({preventScroll:true})
    drawer.inert=true
  }
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&$('#resourceDrawer:not([inert])')){
      e.preventDefault()
      closeResources()
    }
  })
  document.addEventListener('focusin',e=>{
    if($('#resourceDrawer:not([inert])')&&!e.target.closest('#resourceDrawer,#homeCite'))closeResources(null)
  })
  function findResource(filter){
    if(!active()||!$('#resourceDrawer:not([inert])'))return
    if(filter){
      $('.ref-filters [aria-pressed=true]').setAttribute('aria-pressed','false')
      filter.setAttribute('aria-pressed','true')
    }
    const type=$('.ref-filters [aria-pressed=true]').dataset.type
    const q=val('resourceKeyword').toLowerCase()
    const rows=[],sources=session.sources,full=sources.length>=MaterialFiles.maxDocs
    function add(name,meta,icon,id,added,category=''){
      if(![name,meta,category].some(t=>t.toLowerCase().includes(q)))return
      rows.push(`<button class="ref-row" ${added||full?'disabled':''} data-id="${esc(id)}" onclick="StudioHome.${category?'useResource(this.dataset.id)':'useOutline(+this.dataset.id)'}">
        ${icon}<span class="ref-label">${esc(name)}<small>${esc(meta)}</small></span>
        ${added?`<span class="ref-added">${I('check',15)}已引用</span>`:I('plus',18)}</button>`)
    }
    if(type==='all'||type==='plan'){
      for(const p of availableOutlines()){
        add(p.name,`已审大纲 · ${p.syllabus.chapters.length} 章`,`<span class="rc-icon indigo">${I('list',19)}</span>`,
          p.id,sources.some(s=>s.plan&&s.project===p.id))
      }
    }
    for(const a of assetList()){
      const k=resourcePage(a)
      if(type!=='all'&&type!==String(k))continue
      const meta=[...new Set([slides[a.kind],ResourceHub.groupName(a)])].join(' · ')
      add(a.name,meta,ResourceHub.image(k),a.id,sources.some(s=>s.id===a.id),ResourceHub.typeName(k))
    }
    $('#refCount').textContent=`共 ${rows.length} 份资源`
    $('#refUsage').textContent=full?'已达到资料上限':`已添加 ${sources.length} / ${MaterialFiles.maxDocs} 份资料`
    const list=$('#homeAssets')
    list.innerHTML=rows.join('')||empty(q?'没有找到相关资源，换个关键词试试':'此分类暂无可用资源')
    list.scrollTop=0
  }
  function useOutline(id){
    const p=state.projs[id]
    if(!active()||!canAccessProject(p)||!can('outline')||p.syllabus?.phase!=='production')return deny()
    const f=p.syllabus.profile
    const sections=p.syllabus.chapters.flatMap((c,i)=>{
      if(OutlineLessons.ready(c))return ['第'+(i+1)+'章 '+c.title,...c.lessons.map((l,j)=>
        '第'+(j+1)+'节 '+l.title+'｜'+l.mins+' 分钟\n目标：'+c.goal+'\n'+OutlineLessons.text(l))]
      return ['第'+(i+1)+'课 '+c.title+'｜'+c.mins+' 分钟\n目标：'+c.goal+'\n'+c.points.map(t=>t.name+'　'+(t.target==null?'':OutlineEngine.requirement(t)+'　')+t.train+' '+t.check).join('\n')]
    })
    const body=['课程名称：'+p.name,'学员：'+f.audience,'基础：'+OutlineEngine.levels[f.level],...sections].join('\n')
    closeResources('#request')
    attach({name:p.name+' · 已审大纲',body,plan:true,project:id})
  }
  function useResource(id){
    const a=state.lib.find(item=>String(item.id)===id)
    if(!active()||!permittedAsset(a))return deny()
    closeResources('#request')
    attach({id:a.id,name:a.name})
  }
  function example(m){
    const content=[
      `<h3>RAG 企业知识库实战 · 大纲节选</h3><p>大学生，具备 Python 基础。通过前测发现，学员需要练习从文档中定位证据。</p>
        <div class="trial"><b>第 1 章　认识检索</b><span>从原文中定位证据</span></div>
        <div class="trial"><b>第 2 章　文档入库</b><span>完成文档切片与索引</span></div>
        <div class="trial"><b>第 3 章　召回验证</b><span>比较 Top 1 和 Top 3 的命中情况</span></div>
        <div class="trial"><b>第 4 章　生成答案</b><span>搭建带来源的问答链</span>${pill('新兴技能','purple')}</div>
        <div class="notice mt">第 4 章先演示答案和证据的对应关系，再让学员测试资料不足时如何拒答。教师先用两组问题完成操练，准备录屏和验收表。</div>`,
      `<div class="between mb"><h3>RAG 检索实战</h3><span>45 分钟</span></div>${[
        ['5','问题导入','展示一次失败的检索，请学员推测原因。'],
        ['10','教师演示','演示如何将检索结果与原文逐段对照。'],
        ['20','学员实操','分别取前 1 条和前 3 条，比较检索结果。'],
        ['10','课堂检验','提交对照记录，说明问题出在哪一步。']
      ].map(([t,a,b])=>`<div class="trial"><b>${t} 分钟</b><strong>${a}</strong><span>${b}</span></div>`).join('')}`,
      `<h3>RAG 检索实战 · 首课材料</h3><div class="home-slides">${[
        ['问题导入','检索失败了，先查哪里？'],['操作演示','提问 → 检索 → 对照原文'],['课堂练习','对比 Top 1 和 Top 3 的结果']
      ].map(([a,b],i)=>`<div><small>0${i+1}　${a}</small><b>${b}</b></div>`).join('')}</div><p><b>实操作业</b>　在实验页中分别运行 Top 1 和 Top 3，提交命中记录和漏检原因。</p>
      <details class="answer"><summary>查看参考答案</summary>先将 Top K 调到 3，核实召回片段包含答案，再对比生成结果。</details>`
    ]
    modal(m===0?'课程大纲示例':modeInfo[m][0]+'成果示例',`<div class="home-question">${examples[m]}</div><div class="home-result">${content[m]}</div>`,btn('关闭','closeModal()')+btn('使用示例',`StudioHome.fillExample(${m})`,'pen','primary'),680)
  }
  function fillExample(m){
    closeModal()
    if(session.question)revise()
    fill(examples[m])
  }
  function send(){
    if(!active())return deny()
    const s=session
    if(s.reading)return toast('资料还在读取中，请稍候')
    s.text=val('request')
    const docs=s.sources.flatMap(src=>{
      if(src.plan&&(!can('outline')||!canAccessProject(state.projs[src.project])))return []
      if(!src.id)return src.body?[src]:[]
      const a=state.lib.find(x=>x.id===src.id&&permittedAsset(x))
      return a?[MaterialFiles.resource(a)]:[]
    })
    if(!s.text&&(!docs.length||s.history.length)){$('#request').focus();return}
    const msg=message(),task=QuickPlan.infer(msg,docs)
    if(task.route==='intro')return IntroStudio.start(task,docs,s.sources)
    if(task.question)return followUp(task)
    if(s.history.length)revise()
    if(task.route==='quick'&&task.kinds.includes('ppt'))return SlideStudio.start(task,docs,s.sources)
    if(task.route==='quick')return QuickDraft.open(task,docs)
    if(task.route==='kit'){
      if(MaterialStudio.start(msg,docs))clear()
      return
    }
    const evidence=docs.map(doc=>'《'+doc.name+'》\\n'+doc.body.slice(0,12000)).join('\\n\\n')
    if(task.route==='outline'){
      if(CoursePlan.start(msg,evidence))clear()
      return
    }
    const src=msg+'\\n'+evidence
    const target=/LangGraph|多\s*Agent/i.test(src)?10:/RAG|检索|向量|知识库/i.test(src)?9:/Python|字典|函数/i.test(src)?4:0
    const topic=outline.flatMap(g=>g.list)[target].title
    const mins=Math.min(240,Math.max(5,Number(msg.match(/(\d+)\s*分钟/)?.[1])||45))
    const times=[.12,.34,.78,1].map(x=>Math.round(mins*x))
    const result=['问题导入：展示一个失败的案例，收集学员的猜测。','教师演示：逐步演示'+topic+'，标注每一步的输入与输出。','学员实操：更换一组输入，自行复现并保留两组结果。','课堂检验：请学员解释差异，并提出一项改进。'].map((v,i)=>(times[i]-(times[i-1]||0))+' 分钟　'+v).join('\n')
    const foot=btn('返回输入框','closeModal()')+btn('进入制课','StudioHome.begin()','chev','primary')
    modal('教学设计 · 任务草稿',`<p class="note">本地模拟，可修改草稿再进入制课。${myWizard()?'新任务会替换未完成的制课草稿。':''}</p>${input('homePlan','任务与预期成果',msg+'\n\n'+result,8)}${evidence?input('homeEvidence','参考资料',evidence,4):''}`,foot,650)
    s.target=target
  }
  function begin(){
    if(!active())return deny()
    if(!val('homePlan'))return invalid('homePlan')
    const ask=val('homePlan'), evidence=$('#homeEvidence')?val('homeEvidence'):''
    const way=/访谈|萃取/.test(ask)?1:evidence?3:0
    const target=session.target
    clear()
    start(target===9?1:0,way,ask,{homeTarget:target,target,evidence})
  }
  return {active,initCourses,edited,clear,recents,header,render:renderHome,tryPhrase,nextPhrase,revise,toggle,allCourses,searchUnits,openPart,
    write,upload,remove,pickResource,closeResources,findResource,useResource,useOutline,example,fillExample,send,begin}
})()
