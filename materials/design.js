// A workspace belongs to one approved course. Only completed blocks are saved.
// The pending job has no live timer after a refresh, so it can always be resumed safely.
const CourseDesign=(()=>{
  const names=['课程介绍','导学课 PPT','课件 PPT','配套讲义']
  const art=DesignSlides.art,styles=DesignSlides.themes
  const button=(label,fn,ico='',cls='btn')=>btn(label,'CourseDesign.'+fn,ico,cls)
  const icon=(ico,title,fn,cls='')=>ic(ico,title,'CourseDesign.'+fn,cls)
  const ppt=k=>k===1||k===2
  let d,m,project,timer,pick,chooser,drawer='',preview=false,saved=true,previous,follow=true,agentText='',openChapters
  const demoKey=()=>'xingzhi.design.sample.'+accountId+'.'+activeRoleId
  const canMake=()=>can('docs','edit')&&can('outline')&&can(0,'agent')
  const eligible=p=>p?.syllabus?.phase==='production'&&p.syllabus.chapters.length&&canAccessProject(p)&&canMake()&&!locked(p)&&p.status!=='已上线'
  const allowed=()=>!!d&&(project?project===pro()&&eligible(project):canDevelop()&&canMake())
  const active=()=>page===16&&allowed()&&!pendingStudioState
  const blocks=()=>d.work[d.tab]
  const current=()=>blocks()[d.index[d.tab]]
  const ready=k=>available(d,k)
  const status=()=>!saved?'仅本次有效':project?'已保存到本机':'示例 · 本机保存'
  const asset=(k,theme,list)=>({title:names[k],kind:ppt(k)?0:7,studio:ppt(k),design:true,section:k,blocks:list,theme})
  const file=(k=d.tab,theme=d.theme,list=d.work[k])=>asset(k,theme,list)
  function open(p,route=true){
    if(p?!eligible(p):!canMake()||!canDevelop())return deny()
    if(pendingStudioState)return toast('请先返回工作台同步最新数据')
    clearTimeout(timer);timer=null;project=p
    if(p){pid=p.id;idx=0}
    const s=p?.syllabus||DesignPlan.sample()
    m=DesignPlan.read(s,p?.name||s.name)
    agentText=agentTaskContext({way:3,title:m.short,ask:m.l.title,goal:m.goal,audience:m.audience,evidence:m.focus})
    d=p?.units[0].design
    if(!p)try{d=JSON.parse(localStorage.getItem(demoKey()))}catch{}
    d??={tab:0,theme:null,index:[0,0,0,0],work:[DesignPlan.intro(m),[],[],[]],history:[],job:null}
    if(p)p.units[0].design=d
    chooser=ppt(d.tab)&&d.theme===null
    pick=d.theme??0;drawer='';preview=false;previous=null;openChapters=new Set([0])
    go(16)
    if(route)history.pushState(null,'',p?'#design-'+p.id:'#design-demo')
    persist()
    return true
  }
  function route(){
    const id=location.hash.match(/^#design-(demo|\d+)$/)?.[1]
    if(!id)return false
    const p=id==='demo'?null:state.projs[+id]
    if(id!=='demo'&&!p)return false
    return !!open(p,false)
  }
  function leave(){
    clearTimeout(timer);timer=null
    if(location.hash.startsWith('#design-'))history.replaceState(null,'',location.pathname+location.search)
  }
  function back(){
    if(!project||pendingStudioState)return go(0)
    leave();openProject(project.id,0,2,false)
  }
  function persist(){
    if(!active())return
    try{
      if(project){StudioHome.edited(project,0);saved=save()!==false}
      else {localStorage.setItem(demoKey(),JSON.stringify(d));saved=true}
    }catch{saved=false}
    const el=$('#cdSave')
    if(el)el.textContent=status()
  }
  function header(){
    return `<div class="cd-head">
      ${icon('chev',project?'返回项目详情':'返回工作台','back()','cd-back')}${logo}
      <b>教学设计</b><span class="sep"></span><span class="ell grow" title="${esc(m.name)}">${esc(m.short)}</span>
      <small id="cdSave">${status()}</small>
      ${button('课程风格','style()','layers','btn compact cd-theme')}
      ${button('Agent',"panel('agent')",'spark','gentle compact cd-mobile')}
    </div>`
  }
  function entry(k,label=names[k]){
    return `<button class="cd-entry" aria-current="${d.tab===k}" onclick="CourseDesign.select(${k})">
      ${I(ppt(k)?'ppt':k?'book':'file',17)}<span class="grow">${label}</span>
      ${ready(k)?I('check',15):d.job?.tab===k?I('clock',14):''}</button>`
  }
  function tree(){
    return `<div class="cd-tree-head between"><b>课程目录</b><small>${m.chapters.length} 章</small></div>
      ${entry(0)}${entry(1)}<div class="cd-split"></div>
      ${m.chapters.map((c,i)=>`<details ${openChapters.has(i)?'open':''} ontoggle="CourseDesign.expand(${i},this.open)">
        <summary>${I('chev',14)}<b>第 ${i+1} 章　${esc(c.title)}</b></summary>
        ${(c.lessons?.length?c.lessons:[c]).map((l,j)=>i+j===0?
          `<div class="cd-first"><b>1.1　${esc(l.title)}</b>${entry(2)}${entry(3)}</div>`:
          `<div class="cd-disabled" title="本次演示开放第一章第一节">${i+1}.${j+1}　${esc(l.title)}</div>`).join('')}
      </details>`).join('')}
      <p class="cd-foot">演示范围包括导学课和第一章第一节。</p>`
  }
  function screen(){
    queueMicrotask(scrollChat)
    return `<div class="cd-root" data-drawer="">
      <button class="cd-shade" aria-label="收起侧栏" onclick="CourseDesign.panel('')"></button>
      <nav class="cd-tree">${tree()}</nav>
      <section class="cd-main">${stage()}</section>
      <section class="cd-agent">
        <div class="cd-agenthead">${bot}<b>星知 Agent</b><small>本地模拟</small>${icon('x','收起助手',"panel('')",'cd-mobile')}</div>
        <div class="cd-talk">${talk()}</div>
        <div class="cd-chat"><div id="cdContext"></div><textarea id="cdReply" rows="2" maxlength="400" aria-label="给星知 Agent 的消息" placeholder="说说你想怎么调整…" onkeydown="if(event.key==='Enter'&&!event.isComposing&&!event.shiftKey){event.preventDefault();CourseDesign.send()}"></textarea>
        <div class="between"><small>Shift + Enter 换行</small>${icon('send','发送','send()','cd-send')}</div></div>
      </section></div>`
  }
  function panel(which){
    drawer=which
    $('.cd-root').dataset.drawer=drawer
  }
  function expand(i,yes){if(yes)openChapters.add(i);else openChapters.delete(i)}
  function renderStage(keep=false,chat=true){
    const root=$('.cd-main')
    if(!root)return
    const y=root.scrollTop,x=$('.cd-thumbs')?.scrollLeft||0
    root.innerHTML=stage()
    root.scrollTop=keep?y:0
    if($('.cd-thumbs')){
      const strip=$('.cd-thumbs'),tile=strip.querySelector('[aria-current=true]')
      strip.scrollLeft=x
      if(tile&&(tile.offsetLeft<strip.scrollLeft||tile.offsetLeft+tile.offsetWidth>strip.scrollLeft+strip.clientWidth))
        strip.scrollLeft=tile.offsetLeft-8
    }
    document.querySelectorAll('.cd-tree .cd-entry').forEach((el,k)=>{
      el.setAttribute('aria-current',k===d.tab)
      el.querySelector('span').nextElementSibling?.remove()
      el.insertAdjacentHTML('beforeend',ready(k)?I('check',15):d.job?.tab===k?I('clock',14):'')
    })
    if(chat)$('.cd-talk').innerHTML=talk()
    scrollChat()
  }
  function scrollChat(){
    const chat=$('.cd-talk')
    if(!chat)return
    chat.scrollTop=chat.scrollHeight
    $('#cdContext').textContent=chooser?'整门课程 · PPT 风格':names[d.tab]+(current()?(ppt(d.tab)?' · 第 '+(d.index[d.tab]+1)+' 页':' · '+current()[0]):'')
  }
  function style(){
    if(!active())return
    if(timer)return toast('请先暂停制作，再切换风格')
    if(d.theme===null&&!ppt(d.tab))d.tab=1
    pick=d.theme??0;chooser=true;preview=false;panel('');renderStage()
  }
  function choose(i){
    if(!active()||!chooser||!styles[i])return
    pick=i;renderStage(true)
  }
  function apply(){
    if(!active()||!chooser)return
    const first=d.theme===null
    d.theme=pick;chooser=false
    reply('已将「'+styles[pick][0]+'」用于整门课。'+(first?'':'已制作的课件也同步更新了。'))
    if(first&&!d.job&&ppt(d.tab))return start(d.tab)
    persist();renderStage()
  }
  function select(k){
    if(!active()||!Number.isInteger(k)||!names[k])return
    panel('')
    if(timer)pause()
    chooser=ppt(k)&&d.theme===null;pick=d.theme??0;preview=false;d.tab=k
    if(k>=2)openChapters.add(0)
    const chapter=$('.cd-tree details')
    if(k>=2&&chapter)chapter.open=true
    persist();renderStage()
  }
  function stylePanel(){
    const k=ppt(d.tab)?d.tab:1
    const pages=d.work[k].length?d.work[k]:[[k===1?m.short:m.l.title,k===1?'从「'+m.l.title+'」开始':m.c.title,k===1?'课程导学':'第一章 · 第一节']]
    return `<div class="cd-style">
      <h2>选择整门课的 PPT 风格</h2>
      <p>导学课和各节课件共用一套模板。更换风格会同步更新所有页面，保留已编辑的文字。</p>
      <div class="cd-options">${styles.map(([name],i)=>`<button aria-pressed="${pick===i}" onclick="CourseDesign.choose(${i})">
        ${art(file(k,i,pages))}<span>${name}</span>${pick===i?`<i>${I('check',14)}</i>`:''}</button>`).join('')}</div>
      <div class="cd-sample">${art(file(k,pick,pages))}</div>
      <div class="between wrap"><small>封面预览　·　16:9</small>${button(d.theme===null?'使用此风格并开始制作':'应用到整门课','apply()','spark','primary')}</div></div>`
  }
  function toolbar(){
    const k=d.tab,doc=!ppt(k)
    return `<div class="cd-bar">${icon('list','课程目录',"panel('tree')",'cd-compact')}
      <b class="grow ell">${chooser?'课程风格':names[k]}</b>
      ${chooser?button('返回',`select(${d.theme===null?0:k})`,'','text'):ready(k)?
        (doc?'':button(preview?'退出放映':'放映','play()','play','btn compact'))+
        button(doc?'导出 Word':'导出 PPTX','download(this)','download','btn compact'):''}</div>`
  }
  function stage(){
    const k=d.tab,job=d.job,here=job?.tab===k,next=k===0?'制作导学课 PPT':k===1?'制作第一节课件':k===2?'制作配套讲义':''
    const content=chooser?stylePanel():!blocks().length?brief():ppt(k)?deck():paper()
    let end=''
    if(!chooser){
      if(job){
        end=`<div class="cd-progress"><span class="${timer?'cd-spin':''}"></span><span class="grow">${timer?'正在制作':'已暂停'} · ${names[job.tab]}　${d.work[job.tab].length} / ${job.total}</span>
        ${!here?button('回到制作页',`select(${job.tab})`,'','text'):timer?button('暂停','pause()','','btn compact'):button('继续制作','resume()','play','primary compact')}</div>`
      }else if(!blocks().length)end=button('开始制作','start('+k+')','spark','primary')
      else if(!preview&&next)end=button(ready(k+1)?'查看'+names[k+1]:next,'next()','chev','primary')
    }
    return toolbar()+`<div class="cd-inner">${content}${end?`<div class="cd-end">${end}</div>`:''}</div>`
  }
  function brief(){
    const k=d.tab
    const jobs=k===1?['引入真实问题','明确学习收获','展示学习路线','安排体验任务','准备第一节课']:
      m.plan.map(([label,title,task,mins])=>`${title}　${mins?mins+' 分钟':''}\n${task}`)
    return `<div class="cd-paper"><small>${k===1?'课程导学':'第一章 · 第一节'}　/　${ppt(k)?esc(styles[d.theme][0]):'学员讲义'}</small>
      <h1>${esc(k===1?m.short:m.l.title)}</h1><p>${esc(k===1?m.goal:m.focus)}</p>
      <h2>${k===1?'导学安排':'已审大纲中的教学安排'}</h2>
      ${jobs.map((v,i)=>`<div class="cd-task"><b>${num(i+1)}</b><span>${esc(v)}</span></div>`).join('')}</div>`
  }
  function deck(){
    const at=d.index[d.tab],list=blocks(),f=file()
    return `<div class="cd-slide">
      <div class="between"><small>${d.tab===1?'课程导学':'第 1 章　/　1.1　'+esc(m.l.title)}</small>
        <small>${esc(styles[d.theme][0])}　·　16:9</small></div>
      <div class="cd-canvas">${art(f,at,!preview)}</div>
      ${preview?`<div class="cd-play">${icon('chev','上一页','turn(-1)','cd-back')}${at+1} / ${list.length}${icon('chev','下一页','turn(1)')}</div>`:
      `<div class="cd-thumbs">${list.map((b,j)=>`<button aria-label="第 ${j+1} 页" onclick="CourseDesign.focus(${j})" aria-current="${at===j}">${art(f,j)}<small>${j+1}</small></button>`).join('')}</div>
      <label class="cd-notes"><b>${I('message',16)} 讲师备注</b>
      <textarea rows="2" maxlength="800" aria-label="讲师备注" oninput="CourseDesign.edit(4,this)">${esc(current()[4])}</textarea></label>`}
    </div>`
  }
  function rich(kind,value){
    if(!kind||kind==='tip')return ''
    if(kind==='table')return `<table>${value.split('\n').map((row,i)=>`<tr>${row.split('|').map(v=>i?`<td>${esc(v.trim())}</td>`:`<th>${esc(v.trim())}</th>`).join('')}</tr>`).join('')}</table>`
    return `<pre>${esc(value)}</pre>`
  }
  function paper(){
    const doc=d.tab===3
    return `<article class="cd-paper"><small>${doc?'第 1 章　/　1.1　学员讲义':'课程介绍　/　'+m.chapters.length+' 章'}</small>
      <h1>${esc(doc?m.l.title:m.short)}</h1>
      ${blocks().map(([title,body,kind,value],j)=>`<section data-part="${j}" class="${kind==='tip'?'cd-tip':''}" onclick="CourseDesign.focus(${j})">
        <div class="between"><h2>${esc(title)}</h2>${icon('pen','编辑第 '+(j+1)+' 段','modify('+j+')')}</div>
        <p>${esc(body)}</p>${rich(kind,value)}</section>`).join('')}</article>`
  }
  function focus(i){
    if(!active()||!blocks()[i])return
    follow=false;d.index[d.tab]=i;persist()
    if(ppt(d.tab))renderStage(true)
    else {
      document.querySelectorAll('[data-part]').forEach(el=>el.classList.toggle('cd-selected',+el.dataset.part===i))
      scrollChat()
    }
  }
  function modify(i){
    if(!active()||ppt(d.tab)||!blocks()[i])return
    if(timer)pause()
    const el=$('[data-part="'+i+'"]'),[title,body,kind,value]=blocks()[i]
    el.innerHTML=`<input aria-label="段落标题" maxlength="100" value="${esc(title)}" oninput="CourseDesign.write(${i},0,this.value)">
      <textarea aria-label="段落正文" rows="5" maxlength="3500" oninput="CourseDesign.write(${i},1,this.value)">${esc(body)}</textarea>
      ${value!=null?`<textarea rows="6" aria-label="${kind==='table'?'用竖线分隔表格列':'示例代码'}" maxlength="4500" oninput="CourseDesign.write(${i},3,this.value)">${esc(value)}</textarea>`:''}
      ${button('完成','done()','check','primary compact')}`
    el.querySelector('textarea').focus()
  }
  function write(i,field,value){
    if(!active()||!blocks()[i])return
    follow=false;previous=null;blocks()[i][field]=value;persist()
  }
  function edit(field,el){
    if(!active()||!current())return
    if(timer){clearTimeout(timer);timer=null;$('.cd-progress').outerHTML=progressPaused();$('.cd-talk').innerHTML=talk()}
    const at=d.index[d.tab]
    write(at,field,el.value)
    const tile=$('.cd-thumbs [aria-current=true] .ds-art')
    if(tile)tile.outerHTML=art(file(),at)
    const piece=SlideLayout.layout(file(),at).find(o=>o.field===field)
    if(piece)el.style.fontSize=piece.size/12.8+'cqw'
  }
  function syncArt(){
    // Refresh the rendered result without replacing the active text editor mid-keystroke.
    if(!active()||!ppt(d.tab)||!current()||!$('.cd-canvas'))return
    const temp=document.createElement('template')
    temp.innerHTML=art(file(),d.index[d.tab],true)
    const live=$('.cd-canvas .ds-art')
    for(const el of temp.content.querySelectorAll('textarea')){
      const old=live.querySelector('[data-field="'+el.dataset.field+'"]')
      if(old){old.style.cssText=el.style.cssText;el.replaceWith(old)}
    }
    live.replaceWith(temp.content)
  }
  function progressPaused(){
    return `<div class="cd-progress"><span class="grow">已暂停 · ${blocks().length} / ${d.job.total}</span>${button('继续制作','resume()','play','primary compact')}</div>`
  }
  function play(){preview=!preview;renderStage()}
  function turn(delta){focus((d.index[d.tab]+delta+blocks().length)%blocks().length)}
  document.addEventListener('keydown',e=>{
    if(page!==16||!preview||e.target.matches('input,textarea'))return
    if(e.key==='Escape')play()
    if(e.key==='ArrowLeft'||e.key==='ArrowRight')turn(e.key==='ArrowRight'?1:-1)
  })
  function content(k){
    return k===1?DesignPlan.guide(m,d.work[0]):k===2?DesignPlan.lesson(m):DesignPlan.handout(m)
  }
  function start(k){
    if(!active()||![1,2,3].includes(k)||d.job)return
    select(k)
    if(chooser||ready(k))return
    d.job={tab:k,total:content(k).length}
    resume()
  }
  function next(){
    if(d.tab<3)start(d.tab+1)
  }
  function resume(){
    if(!active()||timer||!d.job)return
    const k=d.job.tab
    if(k!==d.tab||chooser)select(k)
    const list=content(k)
    d.job.total=list.length
    follow=true;preview=false
    function tick(){
      timer=null
      if(!active()||d.job?.tab!==k||k!==d.tab)return
      const n=blocks().length
      if(n<list.length)blocks().push(list[n])
      if(follow)d.index[k]=blocks().length-1
      if(blocks().length===list.length){
        d.job=null
        if(follow&&!ppt(k))d.index[k]=0
        reply(names[k]+'已完成，共 '+blocks().length+(ppt(k)?' 页。点击画面可直接改字，也可以调整讲师备注。':' 段。可以点铅笔改写内容或示例。'))
      }else timer=setTimeout(tick,950)
      persist();renderStage(!follow)
      if(follow&&!ppt(k)&&d.job)$('.cd-main').scrollTop=$('.cd-main').scrollHeight
    }
    timer=setTimeout(tick,850)
    persist();renderStage()
  }
  function pause(){
    if(!active()||!timer)return
    clearTimeout(timer);timer=null;persist();renderStage(true)
  }
  function reply(text,user=false){
    d.history.push({text,user})
    if(d.history.length>24)d.history.shift()
  }
  function suggestions(){
    if(d.job)return [timer?'暂停制作':'继续制作']
    if(!chooser&&ppt(d.tab)&&preview)return ['退出放映']
    if(chooser)return styles.map(x=>x[0])
    if(!blocks().length)return ['开始制作']
    if(!d.tab&&!previous)return ['制作导学课 PPT','精简这段']
    return ['精简'+(ppt(d.tab)?'本页':'这段'),'加一个课堂提问',...(previous?['撤销修改']:[])]
  }
  function talk(){
    const k=d.tab,j=d.job
    let prompt=chooser?'点击缩略图可以预览，「'+styles[pick][0]+'」将用于整门课。确认后才会应用。':
      preview?'正在放映。用左右方向键翻页，按 Esc 返回编辑。':
      j?(timer?'正在制作':'已暂停')+names[j.tab]+'，已完成 '+d.work[j.tab].length+' / '+j.total+'。':
      !blocks().length?'已读入大纲。'+(k===3?'我会准备学员可以照着操作的案例、步骤和自检方法。':'先看这节课的教学安排，准备好就可以开始制作。'):
      k===0?'我根据课程目标整理了介绍。你可以先改一段，再为导学课和第一节课件选同一套风格。':
      ppt(k)?'选中一页，告诉我怎么改。比如“标题改成'+(m.type==='html'?'网页标题为什么变蓝了？':m.type==='http'?'一次查询是怎么完成的？':'动手试一试')+'”':'选中段落后，可以让我精简文字，或直接说“正文改为…”。'
    return `<div class="cd-source">${I('book',16)}<span>${project?'已审大纲':'示例大纲'} · ${esc(m.short)}</span></div>
      ${d.history.map(x=>`<p class="${x.user?'cd-user':'cd-msg'}">${esc(x.text)}</p>`).join('')}
      <p class="cd-msg">${esc(prompt)}</p>
      ${j?`<progress max="${j.total}" value="${d.work[j.tab].length}"></progress>`:''}
      <div class="cd-suggest">${suggestions().map((x,i)=>button(x,'send('+i+')','','cd-chip')).join('')}</div>
      ${agentText?`<details class="cd-memory"><summary>制课 Agent 与记忆</summary><p>${esc(agentText)}</p></details>`:''}`
  }
  function send(index){
    if(!active())return
    const q=index==null?val('cdReply'):suggestions()[index]
    if(!q)return
    if(index==null)$('#cdReply').value=''
    reply(q,true)
    if(preview){
      preview=false
      if(q==='退出放映'){persist();renderStage();return}
    }
    if(timer&&/暂停|停止/.test(q))return pause()
    if(!timer&&d.job&&/继续|恢复/.test(q))return resume()
    if(timer)pause()
    const styleId=styles.findIndex(([name])=>q.includes(name))
    if(chooser&&/使用此风格|应用到整门课/.test(q))return apply()
    if(/风格|模板/.test(q)||styleId>=0){
      style()
      if(styleId>=0)choose(styleId)
      persist();return
    }
    if(!d.job&&!/(改成|改为|替换|换成|写成)/.test(q)&&/制作|生成|开始|打开/.test(q)){
      const target=/讲义/.test(q)?3:/导学/.test(q)?1:/第一节|首节|1\.1/.test(q)?2:d.tab||1
      if(chooser&&d.theme===null&&target===d.tab&&/确认|开始制作/.test(q))return apply()
      return start(target)
    }
    const b=current(),k=d.tab,i=d.index[k],where=names[k]+'第 '+(i+1)+(ppt(k)?' 页':' 段')
    const change=q.match(/(标题|正文|备注|示例|响应)(?:改为|改成|换成|替换为|写成|[：:])\s*([^]+)/)
    if(/撤销/.test(q)&&previous){
      const {tab,at,before}=previous
      d.work[tab][at]=before;d.index[tab]=at;previous=null;if(tab!==k)select(tab);reply('已撤销上一次 Agent 修改。')
    }else if(chooser||!b)reply('请先确认风格并开始制作，再选择想改的内容。')
    else {
      const before=copy(b)
      if(change){
        const field={标题:0,正文:1,示例:3,备注:4,响应:5}[change[1]]
        if(b[field]!==undefined&&(field!==3||b[3]))b[field]=change[2].trim().slice(0,field===0?70:ppt(k)&&field!==4?220:2500)
      }else if(/精简|缩短|简短/.test(q)){
        const parts=b[1].split(/(?<=[。？！])|\n/).filter(Boolean)
        if(parts.length>1)b[1]=parts.slice(0,Math.ceil(parts.length/2)).join('')
        else if(b[1].includes('，'))b[1]=b[1].split('，')[0]+'。'
      }else if(/提问|问题/.test(q)){
        const question=m.type==='http'?'收到 404 时，你会先检查路径还是订单号？为什么？':m.type==='html'?'删掉样式后，哪个标签还能说明这是主标题？':'怎样用一个新例子验证「'+m.focus+'」？'
        const field=ppt(k)?4:1
        if(!b[field].includes(question))b[field]+='\n'+question
      }
      if(JSON.stringify(before)!==JSON.stringify(b)){
        previous={tab:k,at:i,before}
        reply('已更新'+where+(/提问|问题/.test(q)&&ppt(k)&&!change?'的讲师备注':'')+'。可以撤销。')
      }else reply('这次没有改动。可以说“标题改成…”或“正文改为…”，也可以让我加一个课堂提问。')
    }
    persist();renderStage(true)
  }
  // Material readers use the current unit (or its released snapshot). Never expose the chat.
  function shared(){
    if(page===6&&canAccessProject(pro())&&can('docs'))return unit().design
  }
  function available(source,k){
    return !!source?.work[k]?.length&&source.job?.tab!==k
  }
  function materials(){
    const source=shared()
    if(!source)return ''
    return `<h3 class="mt mb">教学设计</h3><div class="spread">${names.map((name,k)=>available(source,k)?
      `<button class="blank asset cd-asset" onclick="CourseDesign.download(this,${k})">${badge(ppt(k)?0:2)}
      <span class="grow">${k>=2?'第一节 · ':''}${name}<small>${ppt(k)?styles[source.theme][0]+'　'+source.work[k].length+' 页 · PPTX':'Word 文档'}</small></span>${I('download',16)}</button>`:'').join('')}</div>`
  }
  async function download(el,k){
    const editor=k===undefined
    const source=editor&&active()?d:!editor?shared():null
    if(editor)k=d?.tab
    if(!available(source,k)||el.disabled)return
    el.disabled=true
    try{
      const name=editor?(k<2?m.short:m.l.title):unit().title
      const view=asset(k,source.theme,source.work[k])
      await MaterialExport.exportPack({name,objective:editor?m.goal:unit().desc,files:[copy(view)]},0)
    }catch{toast('导出失败，请确认本地组件已加载后重试')}finally{el.disabled=false}
  }
  return {eligible,allowed,open,route,leave,back,header,screen,panel,expand,select,style,choose,apply,focus,modify,write,edit,syncArt,
    done:()=>renderStage(true),next,start,pause,resume,send,turn,play,download,materials}
})()
