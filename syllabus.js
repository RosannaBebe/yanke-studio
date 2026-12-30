// The outline has its own submission history. Only an approved plan can be
// converted into editable activities. Course publication remains a separate review.
const CoursePlan = (() => {
  const engine=OutlineEngine
  const steps=['学员画像','学情诊断','大纲编排','研习与定稿','大纲审核']
  const scores=['未掌握','需引导','已掌握']
  const trends=['常规','新兴','待核实']
  const readiness=['无需预习','需先学习','需先操练','已掌握','已完成研习']
  const methods={teach:'教授方式',train:'训练方式',material:'建议材料',check:'验收标准'}
  const current=()=>pro()?.syllabus
  const statusLabel=p=>({draft:'大纲草稿',returned:'大纲待修改',review:'大纲'+p.status,approved:'大纲已通过',production:'大纲已通过'})[p.syllabus.phase]
  const pending=p=>!!p?.syllabus&&p.syllabus.phase!=='production'
  const accessible=()=>page===12&&!!current()&&canAccessProject(pro())&&can('outline')
  const editor=()=>accessible()&&can('outline','edit')&&['draft','returned'].includes(current().phase)
  const canJudge=ok=>accessible()&&current().phase==='review'&&can('review',ok?'publish':'reject')&&
    ![pro().owner,current().rounds.at(-1).sender].includes(accountId)
  const allPoints=s=>s.chapters.flatMap((c,i)=>c.points.map((p,j)=>({p,i,j})))
  const todo=s=>allPoints(s).filter(({p})=>[1,2].includes(p.readiness))
  const sum=s=>s.chapters.reduce((n,c)=>n+Number(c.mins),0)
  const button=(label,action,icon='',style='btn')=>btn(label,'CoursePlan.'+action,icon,style)
  const title=(label,meta='',action='')=>`<div class="sy-title"><div><h2>${esc(label)}</h2>${meta?`<p>${esc(meta)}</p>`:''}</div>${action}</div>`
  const options=(arr,i)=>arr.map((label,k)=>`<option value="${k}" ${+i===k?'selected':''}>${esc(label)}</option>`).join('')
  const tag=p=>pill(trends[p.trend]+(p.trend===2?'':p.kind),['','purple','orange'][p.trend])
  const mark=()=>{StudioHome.edited(pro(),0);save()}
  const refresh=()=>{closeModal();render();window.scrollTo(0,0)}
  function start(request,evidence){
    if(!canDevelop()||!can('outline','edit')||!can(0,'agent')){deny();return false}
    const f=engine.parse(request)
    const name=f.topic||'未命名课程'
    const p={id:state.projs.length,owner:accountId,name,ver:10,gs:[],last:0,units:[{title:name,desc:'课程大纲草稿',pts:[]}],
      status:'研发中',audience:f.audience,goal:f.goal,hist:[],issues:[],log:[],teaching:{},fb:[],users:0,classes:0,rate:null,teachers:0,
      syllabus:{phase:'draft',step:0,request,evidence:evidence.slice(0,24000),profile:f,turns:[],diagnosis:[],chapters:[],rounds:[],focus:0}}
    state.projs.push(p)
    includeCreated(1,p.id)
    StudioHome.edited(p,0)
    note(actorName()+' 创建了课程大纲草稿',p)
    open(p)
    return true
  }
  function open(p){
    if(!p?.syllabus||!canAccessProject(p)||!can('outline'))return deny()
    pid=p.id;idx=0;go(12)
  }
  function bar(back,label,action,icon='chev',hint=''){
    return `<div class="sy-bar">${back?button('上一步',back):btn('返回项目','go(1)')}<span>${esc(hint)}</span>${action?button(label,action,icon,'primary'):''}</div>`
  }
  function screen(){
    const s=current(),editing=editor(),n=editing?s.step:4
    const statusText=statusLabel(pro())
    return `<div class="sy">
      <div class="sy-head"><div class="row wrap"><h1>${editing?'生成课程大纲':s.phase==='review'?'课程大纲审核':'课程大纲'}</h1>
      ${pill(statusText,s.phase==='returned'?'orange':['approved','production'].includes(s.phase)?'green':'indigo')}</div>
      <span class="sy-save">${I('spark',16)} 星知 Agent · 本地模拟${editing?'　草稿自动保存在此浏览器':''}</span></div>
      <ol class="sy-steps">${steps.map((x,i)=>`<li class="${i===n?'now':i<n?'past':''}" ${i===n?'aria-current="step"':''}><button ${i<n&&editing?`onclick="CoursePlan.back(${i})"`:'disabled'}><i>${i<n?I('check',15):i+1}</i>${x}</button></li>`).join('')}</ol>
      ${s.phase==='returned'&&can('review')?`<div class="sy-alert"><b>第 ${s.rounds.length} 轮退回意见</b>　${esc(s.rounds.at(-1).comment)} ${button('查看送审稿',`history(${s.rounds.length-1})`,'','text')}</div>`:''}
      ${[profile,diagnosis,outline,finalize,review][n](s)}</div>`
  }
  const interview=OutlineInterview
  function profile(s){
    const f=s.profile
    const field=(key,label,placeholder,wide=false,area=false)=>`<label data-field="${key}" class="${wide?'sy-full':''}"><span>${label}</span>${area?
      `<textarea name="${key}" rows="2" maxlength="800" placeholder="${placeholder}">${esc(f[key])}</textarea>`:
      `<input name="${key}" value="${esc(f[key])}" placeholder="${placeholder}" maxlength="${key==='topic'?120:key==='detail'?800:320}">`}</label>`
    const pick=(key,label,list)=>`<label data-field="${key}"><span>${label}</span><select name="${key}"><option value="">待补充</option>${options(list,f[key]===''?-1:f[key])}</select></label>`
    queueMicrotask(()=>{if($('#syProfile'))syncProfile()})
    return `<div class="sy-intake">
      <section class="panel sy-info">
        <div class="between"><h2>课程信息</h2><span id="syCount"></span></div>
        <p>根据对话自动填写，你也可以直接修改。 ${!s.turns&&!s.assessed?button('重新识别原需求','reparse()','','text sm sy-reparse'):''}</p>
        <form id="syProfile" class="sy-grid" oninput="CoursePlan.capture(event)" onsubmit="event.preventDefault()">
        ${field('topic','课程主题','课程名称或主题',true)}
        ${field('goal','学习目标','学完后，学员能独立完成什么？',true,true)}
        ${field('audience','学员群体','例如，计算机专业大学生')}
        ${pick('age','年龄段',engine.ages)}
        ${pick('level','相关知识基础',engine.levels)}
        ${pick('exp','相关实践经历',engine.experience)}
        ${field('detail','已有知识和经验（选填）','例如，学过 Java 语法，做过简单的控制台程序',true)}
        <div class="sy-full" data-field="duration"><span>总学习时长</span><small id="syTime"></small><div class="row">
        <input aria-label="总学习时长" type="number" step="any" min="0.01" name="duration" value="${esc(f.duration)}" placeholder="待补充">
        <select aria-label="时长单位" name="unit">${[[60,'小时'],[1,'分钟'],[45,'课时（45 分钟）'],[360,'天（6 小时）']].map(([v,t])=>`<option value="${v}" ${+f.unit===v?'selected':''}>${t}</option>`).join('')}</select></div></div>
        </form>
      </section>
      <section class="panel sy-agent" aria-label="课程需求访谈">
        <div class="sy-chat">
          <div class="sy-chat-head">${bot}<h2>星知 <strong>Agent</strong></h2><small>课程访谈</small>
            ${s.evidence?button('参考资料','sources()','paper','text sm'):''}</div>
          <div id="syThread" tabindex="0" aria-label="访谈记录"><div class="sy-log" role="log" aria-live="polite"></div></div>
          <form id="syComposer" onsubmit="event.preventDefault();CoursePlan.reply()">
            <textarea id="syReply" rows="2" maxlength="1200" aria-label="回复星知 Agent" oninput="this.form.querySelector('button').disabled=!this.value.trim()" onkeydown="if(event.key==='Enter'&&!event.shiftKey&&!event.isComposing&&event.keyCode!==229){event.preventDefault();CoursePlan.reply()}"></textarea>
            <button aria-label="发送回复" title="发送回复" disabled>${I('up',20)}</button>
          </form>
        </div>
      </section>
    </div>
    <div class="sy-bar">${btn('返回项目','go(1)')}<span id="syRemaining"></span>
      <button class="primary" id="syContinue" onclick="CoursePlan.diagnose()">${I('spark',17)}开始学情诊断</button></div>`
  }
  function sources(){
    if(accessible())modal('参考资料',`<div class="pre">${esc(current().evidence)}</div>`)
  }
  const bubble=t=>`<div class="sy-mine">${esc(t)}</div>`
  function conversation(s,q,left){
    const f=s.profile,turns=s.turns||[]
    const initial=String(s.request||'').trim()
    const intro=initial.length>94?`<details class="sy-mine"><summary>最初的需求</summary>${esc(initial)}</details>`:bubble(initial)
    const history=turns.map((a,i)=>`<div class="sy-history">${esc(a.prompt)}</div>${bubble(a.reply)}
      ${a.status?`<div class="sy-status">${a.before&&Object.keys(a.before).length?I('check',15):''}${esc(a.status)}
        ${i===turns.length-1&&a.before?button('撤回','undoReply()','','text'):''}</div>`:''}`).join('')
    const opening=/CRM/i.test(f.goal)&&/电商/.test(f.goal)?'我会围绕 CRM 和电商两个实战项目规划大纲。':
      String(f.level)==='0'?'我会从零基础开始规划大纲，先确认哪些内容需要带着学员练。':
      '我会先规划整门课的大纲。你可以一次告诉我多项信息。'
    const introText=turns.length?'':`<div class="sy-greet">${opening}</div>`
    if(!left.length){
      const total=engine.minutes(f)
      const brief=`${f.audience} · ${engine.ages[f.age]}\n${engine.levels[f.level]}，${engine.experience[f.exp]}`
      const optional=q.key==='ai'?`<div class="sy-scope"><b>${esc(q.title)}</b> <small>选填</small>
        <div>${q.options.map(([name],i)=>button(name,`reply(${i})`,'','')).join('')}</div></div>`:''
      return `${intro}${history}<div class="sy-final">
        <h3>${I('check',17)} 课程需求小结</h3>
        <p><b>${esc(f.topic)}</b> · ${interview.durationText(f)}</p>
        <p>${esc(brief)}</p><p>学习目标　${esc(f.goal)}</p></div>${optional}
        <div class="sy-greet">${total<180&&/全栈|独立上线|完整项目/.test(f.topic+f.goal)?'按目前的时长，建议聚焦一个可完成的任务，或适当增加课时。':''}确认后，点击「开始学情诊断」，用前测核对学员起点。</div>`
    }
    return `${intro}${history}${introText}<div class="sy-question">
      <h3>${esc(q.title)}</h3><p>${esc(q.hint)}</p>
      <div class="sy-answers">${q.options.map(([text],i)=>`<button onclick="CoursePlan.reply(${i})"><span>${esc(text)}</span>${I('chev',15)}</button>`).join('')}</div>
      ${left.length>1?button('稍后再答','later()','','sy-later'):''}</div>`
  }
  const inProfile=()=>editor()&&current().step===0&&$('#syProfile')
  function syncProfile(){
    if(!inProfile())return
    const s=current(),f=s.profile,left=interview.missing(f),q=interview.next(s)
    const count=interview.required.length
    if(s.turns)$('#syProfile')?.parentElement.querySelector('.sy-reparse')?.remove()
    $('#syCount').textContent=left.length?'已填写 '+(count-left.length)+' / '+count:'信息已齐'
    $('#syTime').textContent=left.includes('duration')?'':'共 '+engine.minutes(f)+' 分钟'
    $('#syContinue').disabled=!!left.length
    $('#syRemaining').textContent=left.length?'还需确认 '+left.length+' 项':''
    for(const el of document.querySelectorAll('#syProfile [data-field]')){
      el.classList.toggle('sy-asking',el.dataset.field===q.key)
      el.classList.toggle('sy-empty',left.includes(el.dataset.field))
    }
    const box=$('#syReply'),thread=$('#syThread')
    box.placeholder=q.placeholder
    const log=thread.firstElementChild
    const html=conversation(s,q,left)
    if(log._transcript!==html){
      const expanded=log.querySelector('details[open]')
      log.innerHTML=html
      if(expanded&&log.querySelector('details'))log.querySelector('details').open=true
      log._transcript=html
      thread.scrollTop=thread.scrollHeight
    }
  }
  function updateProfile(){
    const s=current(),f=s.profile
    pro().name=pro().units[0].title=f.topic.trim()||'未命名课程'
    pro().goal=f.goal;pro().audience=f.audience
    mark()
    syncProfile()
  }
  function capture(event){
    if(!inProfile())return
    const s=current(),input=event.target
    if(!Object.hasOwn(s.profile,input.name))return
    s.profile[input.name]=input.value
    const turn=s.turns?.at(-1)
    if(turn)delete turn.before
    updateProfile()
  }
  function setReply(text){
    const box=$('#syReply')
    box.value=text;$('#syComposer button').disabled=!text.trim()
  }
  function applyReply(){
    const f=current().profile
    for(const input of $('#syProfile').elements){
      if(String(f[input.name])!==input.value)input.value=f[input.name]
    }
    updateProfile()
  }
  function reply(i){
    if(!inProfile())return
    const box=$('#syReply'),text=box.value.trim()
    if(i==null&&!text)return
    if(i==null&&/^(?:跳过|稍后再答|先跳过|下一个问题)$/.test(text)&&interview.missing(current().profile).length>1){
      setReply('');later();return
    }
    interview.answer(current(),text,i)
    if(i==null)setReply('')
    applyReply()
    if(i==null)box.focus({preventScroll:true})
  }
  function later(){
    if(!inProfile())return
    interview.defer(current())
    updateProfile()
  }
  function reparse(){
    if(!inProfile())return
    const s=current()
    if(s.turns||s.assessed)return
    s.turns=[{prompt:'旧版草稿',reply:'重新识别原需求',status:'已重新识别，可撤回以恢复原有填写内容。',before:copy(s.profile)}]
    s.profile=engine.parse(s.request)
    applyReply()
  }
  function undoReply(){
    if(!inProfile())return
    const text=interview.undo(current())
    if(text===undefined)return
    applyReply()
    if(text!=='重新识别原需求'&&!$('#syReply').value)setReply(text)
    $('#syReply').focus({preventScroll:true})
  }
  function diagnose(){
    if(!inProfile()||interview.missing(current().profile).length)return
    const s=current(),f=s.profile
    if(!f.topic.trim()||!f.goal.trim()||!f.audience.trim())return toast('请补全课程主题、学习目标和学员群体')
    if(!Number.isSafeInteger(engine.minutes(f))||engine.minutes(f)<1)return toast('请填写至少 1 分钟的学习时长')
    const signature=JSON.stringify([f.topic,f.goal,f.audience,f.age,f.level,f.exp,f.detail])
    if(signature!==s.assessed){
      s.diagnosis=engine.diagnose(f,s.evidence)
      s.assessed=signature
    }
    pro().audience=f.audience;pro().goal=f.goal
    s.step=1;mark();refresh()
  }
  function summary(f){
    return `<div class="sy-context"><b>${esc(f.topic)}</b><span>${esc(f.audience)} · ${esc(engine.ages[f.age])} · ${engine.minutes(f)} 分钟</span></div>`
  }
  function diagnosis(s){
    const f=s.profile,gaps=s.diagnosis.filter(d=>d.score<2)
    return `${summary(f)}<div class="sy-columns"><section class="panel sy-box">
      ${title('学员准备好了吗？','以下为预估。让学员试答或操作后，按实际表现点选掌握程度。')}
      ${s.diagnosis.map((d,i)=>`<div class="sy-probe"><div>${pill(d.kind+'点',d.kind==='知识'?'indigo':'green')} <b>${esc(d.name)}</b><p>${esc(d.probe)}</p></div>
        <div class="sy-choose" role="group" aria-label="${esc(d.name)}">${scores.map((x,k)=>`<button aria-pressed="${k===d.score}" onclick="CoursePlan.score(${i},${k})">${x}</button>`).join('')}</div></div>`).join('')}
      </section><div class="sy-side"><section class="sy-tip"><h3>${I('spark',18)} 学情建议</h3>
      <p>${engine.levels[f.level]}，${engine.experience[f.exp]}。${esc(f.detail)}</p>
      <b>${gaps.length?'需补足 '+gaps.length+' 项':'先修项已掌握'}</b>
      <p>${gaps.length?'优先练习'+esc(gaps.map(d=>d.name).join('、'))+'，为薄弱环节多留时间。':'压缩基础讲解，直接从应用案例开始。'}</p>
      <p>${+f.age<2?'选用校园情境，分轮练习，交替讲解。':+f.age===3?'用岗位任务组织演示和验收。':'用课程项目串联概念与实操。'}</p></section>
      <section class="panel sy-box"><h3>${I('target',18)} 学习目标</h3><p>${esc(f.goal)}</p></section></div></div>
      ${bar('back(0)',s.chapters.length?'确认并查看大纲':'生成课程大纲','generate()','spark')}`
  }
  function score(i,k){
    if(!editor())return
    current().diagnosis[i].score=k;mark();render()
  }
  function back(n){
    if(!editor()||n>=current().step)return
    current().confirmed=false;current().step=n;mark();refresh()
  }
  function generate(force=false){
    if(!editor()||current().step!==1)return
    const s=current(),key=JSON.stringify([s.assessed,s.diagnosis.map(d=>d.score)])
    if(!force&&s.chapters.length&&s.generated!==key){
      return modal('更新课程大纲','画像或前测结果已变动。重新生成会替换当前章节和要点，也可以保留人工修改后自行调整。',cancel()+button('保留现有章节','generate(2)')+button('重新生成','generate(true)','spark','primary'))
    }
    if(!s.chapters.length||force===true){
      s.chapters=engine.generate(s.profile,s.diagnosis,s.evidence)
      s.focus=0
    }else if(s.allocated!==engine.minutes(s.profile)&&!engine.allocate(s.chapters,engine.minutes(s.profile))){
      return toast('时长不足，请增加总时长或重新生成')
    }
    s.generated=key;s.allocated=engine.minutes(s.profile);s.step=2;mark();refresh()
  }

  function pointView(p,i,j,edit){
    return `<article class="sy-point"><div class="sy-title"><div class="row wrap">${pill(p.kind+'点',p.kind==='知识'?'indigo':'green')}<h3>${esc(p.name)}</h3>${tag(p)}</div>
      ${edit?`<div class="row">${button('编辑',`pointForm(${i},${j})`,'pen','text sm')}${ic('trash','删除要点',`CoursePlan.remove(${i},${j})`)}</div>`:''}</div>
      <dl>${Object.entries(methods).map(([k,label])=>`<dt>${label}</dt><dd>${esc(p[k])}</dd>`).join('')}</dl>
      <p class="sy-reason">${I('spark',15)} ${esc(p.reason)}${edit?'':' · '+readiness[p.readiness]+([1,2].includes(p.readiness)?'　'+esc(p.prep):'')}</p></article>`
  }
  function outline(s){
    const i=s.focus,c=s.chapters[i],t=engine.minutes(s.profile),diff=t-sum(s)
    return `${summary(s.profile)}<div class="sy-columns sy-outline">
      <section class="panel sy-box sy-chapters">
      ${title('章节目录',s.chapters.length+' 章 · '+allPoints(s).length+' 个要点',button('添加章节','chapterForm(-1)','plus','text sm'))}
      <div class="sy-meter"><span style="width:${Math.min(100,sum(s)*100/t)}%"></span></div>
      <div class="between"><small class="${diff?'sy-error':''}">${sum(s)} / ${t} 分钟${diff?'（'+(diff>0?'剩余':'超出')+Math.abs(diff)+'）':''}</small>${button('重新分配','balance()','','text sm')}</div>
      <div class="sy-list">${s.chapters.map((v,k)=>`<button aria-pressed="${i===k}" onclick="CoursePlan.focus(${k})"><span>${num(k+1)}</span><b>${esc(v.title)}</b><small>${v.mins} 分钟</small></button>`).join('')}</div>
      <p>先看每章时长，再核对知识与技能。新兴标记为本地规则建议，可在编辑中修正。</p></section>
      <section class="panel sy-box">
      ${title('第 '+(i+1)+' 章　'+c.title,c.goal,`<div class="row wrap">${button(c.mins+' 分钟 · 编辑',`chapterForm(${i})`,'pen','text sm')}${i?ic('up','上移章节','CoursePlan.move(-1)'):''}${i<s.chapters.length-1?ic('down','下移章节','CoursePlan.move(1)'):''}${s.chapters.length>1?ic('trash','删除章节',`CoursePlan.remove(${i})`):''}</div>`)}
      ${c.points.map((p,j)=>pointView(p,i,j,true)).join('')||empty('为本章添加知识点和技能点')}
      <div class="row wrap mt">${button('添加知识点',`pointForm(${i},-1)`,'plus','btn compact')}${button('添加技能点',`pointForm(${i},-2)`,'plus','btn compact')}
      ${i+1<s.chapters.length?button('下一章',`focus(${i+1})`,'chev','text sm'):''}</div></section></div>
      ${bar('back(1)','研习与定稿','finish()','chev','修改后自动保存')}`
  }
  function focus(i){
    if(!editor())return
    current().focus=i;save();render()
    $('.sy-outline').scrollIntoView({block:'start'})
  }
  function move(dir){
    if(!editor())return
    const s=current(),i=s.focus
    if(!s.chapters[i+dir])return
    s.chapters.splice(i+dir,0,...s.chapters.splice(i,1))
    s.focus+=dir;mark();render()
  }
  function balance(){
    if(!editor())return
    const s=current()
    if(!engine.allocate(s.chapters,engine.minutes(s.profile)))return toast('每章至少需要 1 分钟，请减少章节或增加总时长')
    mark();render();toast('已根据诊断与章节权重重新分配时长')
  }
  function chapterForm(i){
    if(!editor())return
    const s=current(),c=s.chapters[i]
    modal(c?'编辑章节':'添加章节',input('syName','章节名称',c?.title)+input('syGoal','章节目标',c?.goal,2)+
      `<label class="field" for="syMinutes">学习时长（分钟）</label><input type="number" min="1" max="9007199254740991" required id="syMinutes" value="${c?.mins??Math.max(1,engine.minutes(s.profile)-sum(s))}"><p class="note">调整后可在章节目录中重新分配总时长。</p>`,confirmBtn('保存章节',`CoursePlan.chapterSave(${i})`))
  }
  function chapterSave(i){
    if(!editor())return
    const s=current(),mins=+val('syMinutes')
    if(!val('syName')||!val('syGoal'))return invalid(!val('syName')?'syName':'syGoal')
    if(!Number.isSafeInteger(mins)||mins<1)return $('#syMinutes').reportValidity()
    const c={title:val('syName'),goal:val('syGoal'),mins}
    if(i<0)s.focus=s.chapters.push({...c,points:[],weight:4})-1
    else Object.assign(s.chapters[i],c)
    mark();closeModal();render()
  }
  function remove(i,j=-1,confirmed=false){
    if(!editor())return
    const s=current(),c=s.chapters[i]
    if(j<0&&s.chapters.length===1)return
    if(!confirmed)return modal('确认删除',`删除「${esc(j<0?c.title:c.points[j].name)}」${j<0?'及其所有要点':''}？`,confirmBtn('确认删除',`CoursePlan.remove(${i},${j},true)`))
    if(j<0){s.chapters.splice(i,1);s.focus=Math.min(i,s.chapters.length-1)}
    else c.points.splice(j,1)
    mark();closeModal();render()
  }
  function pointForm(i,j){
    if(!editor())return
    const p=current().chapters[i].points[j],kind=p?.kind||(j===-1?'知识':'技能')
    modal((p?'编辑':'添加')+kind+'点',input('syPoint',kind+'点名称',p?.name)+
      `<div class="between wrap"><label class="field" for="syTrend">新兴性判断</label>${button('按名称建议教法与练法',`suggest(${i},${j})`,'spark','text sm')}</div>
      <select id="syTrend">${options(trends,p?.trend??2)}</select>`+
      input('syReason','判断依据',p?.reason||'由研发团队结合行业实践核实。')+
      Object.entries(methods).map(([k,label])=>input('sy'+k,label,p?.[k],2)).join('')+input('syprep','教师研习建议',p?.prep,2),
      confirmBtn('保存要点',`CoursePlan.pointSave(${i},${j})`),630)
  }
  function suggest(i,j){
    if(!editor())return
    if(!val('syPoint'))return invalid('syPoint')
    const c=current().chapters[i],kind=c.points[j]?.kind||(j===-1?'知识':'技能')
    const p=engine.point(kind,val('syPoint'),'完成「'+val('syPoint')+'」并对照目标检查。'+c.goal,'本章案例',true)
    $('#syTrend').value=p.trend;$('#syReason').value=p.reason
    for(const k of [...Object.keys(methods),'prep'])$('#sy'+k).value=p[k]
  }
  function pointSave(i,j){
    if(!editor())return
    const points=current().chapters[i].points,old=points[j],kind=old?.kind||(j===-1?'知识':'技能')
    const p={kind,name:val('syPoint'),trend:+val('syTrend'),reason:val('syReason')}
    for(const id of ['syPoint','syReason',...Object.keys(methods).map(k=>'sy'+k)])if(!val(id))return invalid(id)
    for(const k of [...Object.keys(methods),'prep'])p[k]=val('sy'+k)
    if(!p.prep)p.prep=kind==='知识'?'核对定义并准备案例。':'完成一次独立演练。'
    p.readiness=old?.trend===p.trend&&old.name===p.name?old.readiness:p.trend===1?(kind==='知识'?1:2):0
    if(j<0)points.push(p);else points[j]=p
    mark();closeModal();render()
  }
  function valid(s){
    if(sum(s)!==engine.minutes(s.profile)||!s.chapters.length){toast('请先核对总时长，或点击「重新分配」');return false}
    const missing=s.chapters.findIndex(c=>!['知识','技能'].every(k=>c.points.some(p=>p.kind===k)))
    if(missing>=0){focus(missing);toast('第 '+(missing+1)+' 章要同时包含知识点和技能点');return false}
    return true
  }
  function finish(){
    if(!editor()||current().step!==2||!valid(current()))return
    current().step=3;mark();refresh()
  }
  function preparation(s,approved=false){
    const list=allPoints(s),fresh=list.filter(({p})=>p.trend===1)
    const rows=list.slice().sort((a,b)=>Number(b.p.trend===1)-Number(a.p.trend===1))
    return `<section class="panel sy-box">${title('教师研习清单',`新兴知识 ${fresh.filter(x=>x.p.kind==='知识').length} 项 · 新兴技能 ${fresh.filter(x=>x.p.kind==='技能').length} 项 · 待核实 ${list.filter(x=>x.p.trend===2).length} 项`,pill('待研习 '+todo(s).length+' 项',todo(s).length?'orange':'green'))}
      <p>${approved?'完成已计划的学习和操练，或根据已有经验调整判断，再进入教学设计。':'请按自己的熟悉程度调整。选为「需先学习」或「需先操练」的内容，可在审核通过后完成。'}</p>
      ${rows.map(({p,i,j})=>`<div class="sy-prep"><div><div class="row wrap">${tag(p)} <b>${esc(p.name)}</b><small>第 ${i+1} 章</small></div><p>${esc(p.prep)}</p></div>
      <select aria-label="${esc(p.name)}的研习判断" onchange="CoursePlan.prepare(${i},${j},+this.value)">${options(readiness,p.readiness)}</select></div>`).join('')}</section>`
  }
  function prepare(i,j,value){
    if(!editor()&&!(accessible()&&current().phase==='approved'&&can('outline','edit')))return deny()
    current().confirmed=false;current().chapters[i].points[j].readiness=value;mark();render()
  }

  function documentView(s){
    const f=s.profile
    return `<section class="panel sy-box sy-document">
      ${title(f.topic,f.goal,pill(s.chapters.length+' 章 · '+sum(s)+' 分钟','indigo'))}
      <p>${esc(f.audience)} · ${engine.ages[f.age]} · ${engine.levels[f.level]} · ${engine.experience[f.exp]}　${esc(f.detail)}</p>
      <details><summary>学情诊断 · ${s.diagnosis.length} 项</summary>${s.diagnosis.map(d=>`<p>${pill(scores[d.score])} <b>${esc(d.name)}</b>　${esc(d.probe)}</p>`).join('')}</details>
      ${s.chapters.map((c,i)=>`<details><summary>第 ${i+1} 章　${esc(c.title)} <small>${c.mins} 分钟 · ${c.points.length} 个要点</small></summary><p>${esc(c.goal)}</p>${c.points.map(p=>pointView(p)).join('')}</details>`).join('')}
      </section>`
  }
  function finalize(s){
    return `${summary(s.profile)}<div class="sy-columns"><div class="sy-side">${preparation(s)}${documentView(s)}</div>
      <div class="sy-side"><section class="panel sy-box">${title('研发团队定稿','送审后锁定当轮大纲，退回后可修改并重新提交。')}
        <div class="sy-team">${I('shield',20)} <div><b>教学质量组</b><small>上级审核团队 · 模拟流转</small></div></div>
        <label class="field" for="syMessage">${s.rounds.length?'本轮修改说明':'送审说明（选填）'}</label>
        <textarea id="syMessage" rows="4" oninput="CoursePlan.message(this.value)" placeholder="${s.rounds.length?'说明如何处理了退回意见':'请审核团队重点关注哪些部分？'}">${esc(s.message)}</textarea>
        <label class="sy-check"><input type="checkbox" id="syConfirm" ${s.confirmed?'checked':''} onchange="CoursePlan.confirmTeam(this.checked)">我已和研发团队核对学情、课时与教授与训练方式，确认大纲定稿。</label>
        ${can('review','submit')?button(s.rounds.length?'提交大纲复审':'提交大纲审核','submit()','send','primary'):'当前角色没有提交评审权限'}
      </section>${rounds(s)}</div></div>
      ${bar('back(2)','预览送审稿','preview()','book')}`
  }
  function preview(){
    if(editor())modal('大纲预览',`<div class="sy">${documentView(current())}</div>`,'',800)
  }
  function message(value){if(editor()){current().message=value;save()}}
  function confirmTeam(value){if(editor()){current().confirmed=value;save()}}
  function submit(){
    if(!editor()||!can('review','submit')||current().step!==3)return deny()
    const s=current()
    if(!valid(s))return
    if(s.rounds.length&&!s.message?.trim()){$('#syMessage').focus();return toast('请说明如何处理上一轮退回意见')}
    if(!s.confirmed){$('#syConfirm').focus();return toast('请先与研发团队确认大纲定稿')}
    const {profile,diagnosis,chapters}=s
    s.rounds.push({sender:accountId,author:actorName(),at:time(),message:s.message||'',snapshot:copy({profile,diagnosis,chapters})})
    s.phase='review';s.message='';s.confirmed=false
    pro().status=s.rounds.length===1?'审核中':'复审中'
    StudioHome.edited(pro(),0)
    note(actorName()+' 将第 '+s.rounds.length+' 轮课程大纲提交教学质量组')
    refresh()
  }
  function history(i){
    if(!accessible()||!can('review'))return deny()
    const r=current().rounds[i]
    modal('第 '+(i+1)+' 轮送审快照',`<div class="sy">${documentView(r.snapshot)}</div>`,'',820)
  }
  function rounds(s){
    if(!can('review')||!s.rounds.length)return ''
    return `<section class="panel sy-box"><h3>审核记录</h3>${s.rounds.map((r,i)=>`<div class="sy-round">
      <div class="between wrap">${button('第 '+(i+1)+' 轮送审稿',`history(${i})`,'file','text sm')}${pill(r.result||'待审核',r.result==='通过'?'green':r.result?'orange':'indigo')}</div>
      <small>${esc(r.author)} · ${esc(r.at)}</small>${r.message?`<p>${esc(r.message)}</p>`:''}
      ${r.result?`<small>${esc(r.reviewer)} · ${esc(r.when)}</small><p>${esc(r.comment)}</p>`:''}</div>`).reverse().join('')}</section>`
  }
  function swapButton(){
    if(permissionUI.back||!can('review'))return ''
    const inspect=current().phase==='review'&&can('review','submit'),author=roleById(0)?.members.includes(pro().owner)
    if(!inspect&&(!author||can('outline','edit')))return ''
    return roleById(inspect?1:0)?button(inspect?'切换至质评审核':'切回研发老师',`swap(${inspect?1:0})`,'swap','gentle'):''
  }
  function swap(id){
    if(permissionUI.back||!accessible())return deny()
    const p=pro()
    setRole(id,id===0?p.owner:undefined)
    StudioHome.clear()
    if(canAccessProject(p)&&can('outline'))open(p)
    else go(firstMenu())
  }
  function review(s){
    const judge=canJudge(true)||canJudge(false),accepted=s.phase==='approved',produced=s.phase==='production'
    const canPrepare=accepted&&can('outline','edit')
    let action=''
    if(judge)action=`<section class="panel sy-box">
      ${title('教学质量组审核','核对学员起点、分章时长、知识技能与训练方式是否匹配。通过只确认大纲，课程仍需另行送审。')}
      ${input('syComment','审核意见（退回时必填）','',4)}<div class="row wrap mt">
      ${canJudge(false)?button('退回修改','decide(false)','','btn'):''}
      ${canJudge(true)?button('通过大纲','decide(true)','check','primary'):''}</div></section>`
    else if(produced)action=`<section class="panel sy-box">${title('大纲已通过','当前为定稿记录，课堂活动可在项目中维护。')}${btn('返回课程项目',`openProject(${pid},0,1)`,'chev','primary')}</section>`
    else if(accepted)action=`<section class="panel sy-box">${title('大纲已通过',canPrepare?(todo(s).length?'请先完成 '+todo(s).length+' 项教师研习。':'可将章节和教授与训练方式转为课堂活动。'):'等待研发老师继续教学设计。')}
      ${canPrepare?button('进入教学设计','produce()','chev','primary'):swapButton()}</section>`
    else if(s.phase==='review')action=`<section class="panel sy-box">${title('等待教学质量组审核','本轮大纲已锁定。可在此浏览器切换角色，模拟上级审核。')}${swapButton()}</section>`
    else action=`<section class="panel sy-box">${title(s.phase==='returned'?'已退回研发团队':'研发团队正在编写','草稿仅供查看。')}${swapButton()}</section>`
    return `<div class="sy-columns sy-review"><div class="sy-side">${documentView(s)}${canPrepare?preparation(s,true):''}</div><div class="sy-side">${action}${rounds(s)}</div></div>
      ${bar('','','')}`
  }
  function decide(ok){
    if(!canJudge(ok))return deny()
    const s=current(),comment=val('syComment')
    if(!ok&&!comment)return invalid('syComment')
    Object.assign(s.rounds.at(-1),{reviewer:actorName(),when:time(),result:ok?'通过':'退回',comment:comment||'同意按此大纲开展教学设计。'})
    s.phase=ok?'approved':'returned';s.step=2
    pro().status=ok?'研发中':'待修改'
    note(actorName()+(ok?' 通过了课程大纲':' 退回课程大纲')+'　'+comment)
    refresh()
  }
  function produce(){
    if(!accessible()||current().phase!=='approved'||!can('outline','edit'))return deny()
    const s=current(),p=pro()
    if(todo(s).length){$('.sy-prep').scrollIntoView({block:'center'});return toast('请先完成或调整教师研习清单')}
    const f=s.profile
    const activities=s.chapters.map(c=>{
      const parts=c.points.map(x=>({kind:2,name:x.kind+'点 · '+x.name,
        body:Object.entries(methods).map(([k,label])=>label+'　'+x[k]).join('\n')}))
      return {name:c.title,type:'实战演练',must:true,duration:c.mins,
        task:[c.goal,...c.points.map(x=>x.name+'　'+x.teach+' '+x.train)].join('\n'),
        sco:[{name:c.title+' · 教学实施建议',kind:7,parts}]}
    })
    p.gs=[{title:p.name,days:Math.ceil(sum(s)/360),desc:f.goal,goal:s.chapters.map(c=>c.goal),list:[{title:p.name,id:0,g:0,j:0}]}]
    p.units=[{title:p.name,desc:f.goal,pts:allPoints(s).map(({p})=>p.name),activities}]
    s.phase='production'
    StudioHome.edited(p,0)
    note('已按通过的大纲生成 '+activities.length+' 项课堂活动')
    openProject(p.id,0,1)
  }
  return {start,open,pending,statusLabel,screen,capture,sources,reply,later,undoReply,reparse,diagnose,score,back,generate,focus,move,balance,chapterForm,chapterSave,
    pointForm,pointSave,suggest,remove,finish,prepare,preview,message,confirmTeam,submit,history,swap,decide,produce}
})()
