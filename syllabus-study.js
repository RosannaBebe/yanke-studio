// Readiness belongs to the teacher's work on this draft. Answers stay in the dialog.
function createTeacherStudy({current,allPoints,editor,accessible,mark,refresh,button,title,bar,summary}){
  const approved=()=>accessible()&&current().phase==='approved'&&can('outline','edit')
  const allowed=()=>!pendingStudioState&&(editor()||approved())&&current().step===3
  const planned=p=>p.kind==='技能'?2:1
  const pending=p=>[1,2].includes(p.readiness)
  const chosen=({p})=>p.trend===1||p.readiness>0
  const item=(i,j)=>current().chapters[i]?.points[j]
  function row({p,i,j},extra=false){
    const c=current().chapters[i],l=c.lessons?.findIndex(l=>l.ids.includes(j))
    const place=l>=0?`第 ${i+1} 章 · 第 ${l+1} 节`:`第 ${i+1} 章`
    const skill=p.kind==='技能',done=p.readiness>=3,args=i+','+j
    const name=done?'复习':skill?'动手练习':'开始学习'
    return `<article class="ts-row" data-point="${i}-${j}">
      <div><div class="row wrap">${pill(p.kind+'点',skill?'green':'indigo')}<h3>${esc(p.name)}</h3><small>${place}</small></div>
      <p>${esc(TeacherStudy.get(p).focus)}</p></div>
      <div class="row ts-actions">
      ${extra?button('加入研习',`planStudy(${args})`,'plus','btn compact'):
        `${done?pill(p.readiness===3?'自评已掌握':'已完成研习','green'):p.readiness===0?pill('暂不研习'):''}
        ${button(name,`study(${args})`,skill?'play':'book',done?'btn':'gentle')}
        ${button(pending(p)?'我已掌握':'重新安排',`planStudy(${args})`,'','ts-toggle')}
        ${p.trend===1?'':button('移出研习',`unplanStudy(${args})`,'','ts-remove')}`}
      </div></article>`
  }
  function scan(s){
    const points=allPoints(s),fresh=points.filter(x=>x.p.trend===1),list=points.filter(chosen)
    const other=points.filter(x=>!chosen(x)),count=fresh.filter(x=>x.p.kind==='知识').length
    const total=list.filter(x=>x.p.readiness).length,left=list.filter(x=>pending(x.p)).length
    const stats=`已扫描 ${points.length} 个教学要点，`+(fresh.length?
      `建议关注 ${count} 个知识点和 ${fresh.length-count} 个技能点。`:'暂未发现需要优先研习的新知识或新技能。')
    const progress=total?`<div class="ts-meter"><div class="between"><small>研习进度</small><b>${total-left} / ${total}</b></div>
      <progress aria-label="已完成研习或自评掌握的要点" max="${total}" value="${total-left}"></progress></div>`:''
    const materials=approved()&&MaterialStudio.canFromOutline(pro())
    return `${summary(s.profile)}<section class="panel sy-box ts-scan">
      ${title('新知识与新技能扫描',stats,progress)}
      <div class="ts-info">${I('spark',17)}<div>根据大纲中的技术名称和教研标记推荐，未联网判断技术新旧。${list.length?'已熟悉的内容可直接选「我已掌握」。':'如需提前练习，可从下方添加要点。'}</div></div>
      ${list.map(x=>row(x)).join('')}
      ${other.length?`<details class="ts-more"><summary>其他教学要点（${other.length}）</summary>${other.map(x=>row(x,true)).join('')}</details>`:''}
      </section>
      ${approved()?`<div class="sy-bar sy-study-bar">${button('返回审核结果','studyStep(4)')}<span>${left?'还有 '+left+' 项待研习':'教师准备已完成'}</span>
        ${left?'':button('进入教学设计','produce()','chev',materials?'btn':'primary')}
        ${materials?btn('按大纲生成材料','MaterialStudio.fromOutline()','ppt','primary'):''}</div>`:
        bar('back(2)','核对送审稿','studyStep(4)','chev',left?'还有 '+left+' 项待研习，审核通过后仍可继续':'可进入下一步核对大纲')}`
  }
  function studyStep(n){
    if(pendingStudioState||!(n===4&&allowed()||n===3&&approved()))return deny()
    current().step=n;mark();refresh()
  }
  function saveProgress(i,j,value){
    item(i,j).readiness=value
    mark();closeModal();render()
    const target=$('[data-point="'+i+'-'+j+'"]')
    target?.querySelector('button')?.focus({preventScroll:true})
    target?.scrollIntoView({block:'nearest'})
  }
  function unplanStudy(i,j){
    if(!allowed()||!item(i,j)||item(i,j).trend===1)return deny()
    saveProgress(i,j,0)
    $('.ts-more summary')?.focus()
  }
  function planStudy(i,j){
    if(!allowed()||!item(i,j))return deny()
    const p=item(i,j)
    saveProgress(i,j,pending(p)?3:planned(p))
  }
  let active
  function lab(){
    if(allowed()&&active&&$('#modal[open] .ts-lab')&&item(active.i,active.j)===active.p)return active
  }
  function study(i,j){
    if(!allowed()||!item(i,j))return deny()
    const p=item(i,j),m=TeacherStudy.get(p)
    active={i,j,p,m}
    const task=m.test?`<textarea id="tsAnswer" aria-label="练习答案 JSON" rows="${Math.min(10,m.starter.split('\n').length+2)}"
      spellcheck="false" oninput="CoursePlan.clearFeedback()">${esc(m.starter)}</textarea>
      <div class="between">${button('运行示例','checkStudy()','play','gentle')}${button('重置示例','resetStudy()','reset','text')}</div>
      <div id="tsFeedback" role="status"></div><details><summary>查看参考答案</summary><pre>${esc(m.answer)}</pre></details>`:
      `<p>请在授课环境中试讲或实操，按以下标准自检。</p>${[m.practice,...m.criteria].map(x=>`<label class="sy-check"><input type="checkbox" onchange="CoursePlan.checkStudy()">${esc(x)}</label>`).join('')}<div id="tsFeedback" role="status"></div>`
    modal(p.name,`<div class="ts-lab">
      <section><h3>${I('book',18)} ${p.kind==='知识'?'理解概念':'操作要领'}</h3><p>${esc(m.lesson)}</p>
      <div class="ts-example"><b>${m.test?'示例':'试讲任务'}</b><p>${esc(m.example)}</p></div>
      ${m.test?`<b>课前试讲</b><p>${esc(m.practice)}</p>
        <a href="${m.source[1]}" target="_blank" rel="noopener noreferrer">${esc(m.source[0])} ↗</a>`:`<b>准备材料</b><p>${esc(p.material)}</p>`}
      </section>
      <section><h3>${I('target',18)} ${m.test?'动手验证':'自主练习'}</h3><p>${esc(m.task)}</p>
      ${m.test?'<small>本地示例，只验证本题的 JSON 数据。不会调用模型。</small>':''}${task}</section></div>`,
      button('下载研习单','studySheet()','download','text')+
      '<button id="tsDone" class="primary" disabled onclick="CoursePlan.completeStudy()">完成研习</button>',920)
  }
  function clearFeedback(){
    $('#tsFeedback').textContent=''
    $('#tsDone').disabled=true
  }
  function resetStudy(){
    const a=lab()
    if(!a?.m.test)return
    $('#tsAnswer').value=a.m.starter;clearFeedback()
  }
  function checkStudy(){
    const a=lab()
    if(!a)return false
    const self=!a.m.test
    const result=self?{ok:!$('.ts-lab input:not(:checked)'),message:'已完成自检，可记录本次研习。'}:TeacherStudy.check(a.m,$('#tsAnswer').value)
    const feedback=$('#tsFeedback')
    feedback.textContent=self&&!result.ok?'':result.message
    feedback.className=result.ok?'ts-ok':'ts-retry'
    $('#tsDone').disabled=!result.ok
    if(!self)feedback.scrollIntoView({block:'nearest'})
    return result.ok
  }
  function completeStudy(){
    if(!checkStudy())return
    saveProgress(active.i,active.j,4)
    active=null
  }
  function studySheet(){
    const a=lab()
    if(!a)return
    const {m,p,i}=a
    const lines=[p.name+' · 教师研习单',current().profile.topic+' · 第 '+(i+1)+' 章',m.focus,
      '学习要点',m.lesson,m.example,'自主练习',m.task,...(m.test?
      [m.starter,'参考答案',m.answer,m.success,'课前试讲',m.practice,'延伸阅读',m.source.join('\n')]:[p.material,'自检标准',m.practice,...m.criteria])]
    MaterialExport.download(new Blob([lines.join('\n\n')],{type:'text/plain;charset=utf-8'}),p.name+'-研习单.txt')
  }
  return {scan,studyStep,planStudy,unplanStudy,study,resetStudy,clearFeedback,checkStudy,completeStudy,studySheet}
}
