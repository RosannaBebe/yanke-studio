/* The studio runs a transparent local simulation. The trial and the wizard
   share the same lookup and output, without a model, network or secret. */
function ycSearchBox(id,hint,oninput){
  return `<label class="yc-search">${I('search',16)}<input id="${id}" type="search" aria-label="${hint}" placeholder="${hint}" oninput="${oninput}"></label>`
}
function ycStatusOptions(){
  return '<option value="">全部状态</option><option value="1">已启用</option><option value="0">已停用</option>'
}
function ycToggle(item,edit,control){
  const label=item.on?'已启用':'已停用'
  if(!edit)return pill(label,item.on?'green':'')
  return `<button role="switch" aria-checked="${item.on}" class="yc-toggle" aria-label="${item.on?'停用':'启用'}${esc(item.name)}" onclick="${control}.toggle(${item.id})"><span></span>${label}</button>`
}
const ycAgents=(()=>{
  const db=studioCollection('agents',[
    {id:1,way:0,name:'实战课程设计师',prompt:'以真实岗位任务开场。先给出待解决的问题，再拆分为可操作的练习和可验收的成果。',on:true},
    {id:2,way:1,name:'专家访谈助手',prompt:'围绕一个真实的业务案例提炼关键决策，把专家经验转化为学员可以复现的实践任务。',on:true},
    {id:3,way:2,name:'岗位流程分析师',prompt:'按实际工作顺序整理操作步骤，列出关键判断、常见错误和交付标准。',on:true},
    {id:4,way:3,name:'资料整理助手',prompt:'沿用原始资料里的术语和事实。把核心知识点改写为课堂练习，并注明需要补充核实的内容。',on:true}
  ])
  const byId=id=>db.read().find(a=>a.id===id)
  const available=way=>db.read().filter(a=>a.on&&a.way===way)
  function page(){
    if(!can(9))return ''
    return head('Agent 构建','为不同制课方式配置专属助手。可先试运行，再在制课时选择使用。',can(9,'edit')?btn('创建 Agent','ycAgents.edit()','plus','primary'):'')+
      `<div class="yc-toolbar yc-topbar">
        <select id="ycTask" aria-label="按任务类型筛选" onchange="ycAgents.filter()"><option value="">全部任务类型</option>${ways.map((w,k)=>`<option value="${k}">${w[1]}</option>`).join('')}</select>
        <select id="ycStatus" aria-label="按 Agent 状态筛选" class="yc-status" onchange="ycAgents.filter()">${ycStatusOptions()}</select>
        ${ycSearchBox('ycAgentSearch','搜索 Agent 或角色指令','ycAgents.filter()')}
      </div>
      <div id="ycAgentList" class="yc-agent-list">${cards(db.read())}</div>
      <p class="note">本地模拟 · 试运行和制课使用相同的指令与记忆匹配规则，不调用外部模型。</p>`
  }
  function cards(list){
    if(!list.length)return empty('没有匹配的 Agent')
    const editable=can(9,'edit')
    return list.map(a=>{
      const w=ways[a.way]
      const notes=can(10)?ycMemory.related(a.id):[]
      return `<section class="panel pad yc-agent">
        <div class="between">
          <span class="yc-badge yc-way-${a.way}">${I(w[0],23)}</span>
          <div class="grow"><h2>${esc(a.name)}</h2><small>${w[1]}</small></div>
          ${ycToggle(a,editable,'ycAgents')}
        </div>
        <p class="sm">${esc(a.prompt)}</p>
        <div class="between wrap yc-card-foot">
          ${can(10)?`<button class="yc-memory-link" onclick="ycMemory.open(${a.id})">${I('layers',16)}记忆 ${notes.length} 条 ${I('chev',13)}</button>`:''}
          <div class="row">
            ${editable?ic('trash','删除 Agent',`ycAgents.remove(${a.id})`,'yc-delete')+btn('编辑',`ycAgents.edit(${a.id})`,'','text'):''}
            ${btn('试运行',`ycAgents.trial(${a.id})`,'play','gentle compact')}
          </div>
        </div>
      </section>`
    }).join('')
  }
  function filter(){
    const q=val('ycAgentSearch').toLowerCase(),way=val('ycTask'),on=val('ycStatus')
    $('#ycAgentList').innerHTML=cards(db.read().filter(a=>(!way||a.way===+way)&&(!on||+a.on===+on)&&
      [a.name,a.prompt].some(t=>t.toLowerCase().includes(q))))
  }
  function toggle(id){
    if(!can(9,'edit'))return deny()
    if(db.toggle(id))filter()
  }
  function edit(id=0){
    if(!can(9,'edit'))return deny()
    const data=id?byId(id):{on:true,way:0}
    if(!data)return toast('这个 Agent 已删除，请刷新列表')
    modal(id?'编辑 Agent':'创建 Agent',
      input('ycName','Agent 名称',data.name)+
      '<label class="field" for="ycWay">任务类型</label>'+pick('ycWay',ways.map(w=>w[1]),data.way)+
      input('ycInstructions','角色指令',data.prompt,5)+
      `<small>角色指令和命中记忆会写入重点课的实践任务和案例讲义。请勿填写敏感信息。</small>
       <label class="yc-check"><input id="ycEnabled" type="checkbox" ${data.on?'checked':''}>在制课时启用</label>`,
      confirmBtn('保存 Agent',`ycAgents.store(${id})`),560)
    $('#ycName').maxLength=36
    $('#ycName').placeholder='例如 企业知识库实战教练'
    $('#ycInstructions').maxLength=1000
    $('#ycInstructions').placeholder='写下该助手的角色、课堂任务要求与验收标准'
  }
  function store(id){
    if(!can(9,'edit'))return deny()
    for(const k of ['ycName','ycInstructions'])if(!val(k))return invalid(k)
    const name=val('ycName')
    if(db.read().some(a=>a.id!==id&&a.name.toLowerCase()===name.toLowerCase())){
      const el=$('#ycName')
      el.setCustomValidity('该 Agent 名称已存在');el.reportValidity();el.oninput=()=>el.setCustomValidity('')
      return
    }
    if(db.put(id,{name,way:+val('ycWay'),prompt:val('ycInstructions'),on:$('#ycEnabled').checked})){
      closeModal();render();toast('Agent 已保存')
    }
  }
  function remove(id,confirmed=false){
    if(!can(9,'edit'))return deny()
    const a=byId(id)
    if(!a)return toast('这个 Agent 已删除')
    if(ycMemory.related(id).length){
      return modal('请先处理关联记忆',`<p>「${esc(a.name)}」还有关联记忆。请先在 Memory 管理中更改所属 Agent 或删除这些记忆，也可以直接停用该助手。</p>`,
        cancel()+(can(10,'edit')?btn('管理记忆',`ycMemory.open(${id})`,'layers','primary'):''))
    }
    if(!confirmed)return modal('删除 Agent？',`<p>将删除「${esc(a.name)}」。已生成的课程内容会保留。</p>`,cancel()+btn('确认删除',`ycAgents.remove(${id},true)`,'','danger'))
    if(db.remove(id)){closeModal();filter();toast('已删除 Agent')}
  }
  function trial(id){
    if(!can(9))return deny()
    const a=byId(id)
    if(!a)return toast('这个 Agent 已删除')
    const samples=['面向转岗学员，设计一节 RAG 检索质量评估实战课。','访谈售后主管，复盘一次知识库引用旧条款的案例。','提炼故障定位、修复和验收的工作流程。','参考企业内部手册，整理客户咨询的实战案例。']
    modal('试运行 · '+a.name,
      `<div class="row">${pill(ways[a.way][1],'indigo')}<small>${a.on?'仅预览，不会创建课程':'已停用，仅可在这里测试'}</small></div>`+
      input('ycTrialInput','模拟制课任务',samples[a.way],3)+
      '<div id="ycTrialOutput" aria-live="polite"></div>',btn('关闭','closeModal()')+
      btn('运行测试',`ycAgents.run(${id})`,'play','primary'),640)
    $('#ycTrialInput').oninput=()=>$('#ycTrialOutput').replaceChildren()
    run(id)
  }
  function run(id){
    if(!can(9))return deny()
    if(!val('ycTrialInput'))return invalid('ycTrialInput')
    const a=byId(id)
    if(!a)return toast('这个 Agent 已删除')
    const memory=ycMemory.match(id,val('ycTrialInput'))
    $('#ycTrialOutput').innerHTML=`<div class="between wrap mt mb"><h3>任务预览</h3>${can(10)?pill('命中 '+memory.length+' 条记忆','indigo'):''}</div>
      <div class="notice pre yc-preview">${esc(val('ycTrialInput')+'\n'+output(a,memory))}</div><p class="note">本地模拟 · 按关键词引用记忆，正式制课时也会匹配课程需求和补充材料。</p>`
  }
  function output(agent,memory){
    return ['','【'+agent.name+'】',agent.prompt,...memory.map(m=>'· '+m.name+'　'+m.text)].join('\n')
  }
  function selected(d){
    if(!can(9))return
    const options=available(d.way),chosen=d.agentSelections?.[d.way]
    return chosen===undefined?options[0]:options.find(a=>a.id===chosen)
  }
  function memories(a,d){
    const source=[d.title,d.audience,d.ask,d.goal,d.step?d.focus:'',...(
      d.way===1?d.answers:d.way===2?[d.task,d.how,d.judge]:d.way===3?[d.evidence]:[]
    )].join('\n')
    return ycMemory.match(a.id,source)
  }
  function context(d){
    const a=selected(d)
    return a?output(a,memories(a,d)):''
  }
  function picker(d){
    if(!can(9))return ''
    const options=available(d.way),a=selected(d)
    const memory=a?memories(a,d):[]
    return `<div class="yc-picker">
      <div class="between wrap"><label for="ycAssistant" class="inline"><b>${I('spark',17)} 制课 Agent</b></label>
        <small>${ways[d.way][1]}</small></div>
      <select aria-label="选择制课 Agent" id="ycAssistant" onchange="ycAgents.choose(+this.value)">
        <option value="0">${options.length?'不使用附加指令':'暂无可用助手，使用基础模板'}</option>
        ${options.map(item=>`<option value="${item.id}" ${a===undefined||a.id!==item.id?'':'selected'}>${esc(item.name)}</option>`).join('')}
      </select>
      ${a?`<details><summary>查看角色指令${can(10)?' · 命中 '+memory.length+' 条记忆':''}</summary>
        <p>${esc(a.prompt)}</p>${memory.map(m=>`<p><b>${esc(m.name)}</b><br>${esc(m.text)}</p>`).join('')}
        <small>生成方案时重新匹配，结果将写入实践任务和案例讲义。</small>
      </details>`:''}
    </div>`
  }
  function choose(id){
    if(!can(9)||!canDevelop())return deny()
    if(id&&!available(draft.way).some(a=>a.id===id))return toast('该助手已停用或更改了任务类型')
    draft.agentSelections??={}
    draft.agentSelections[draft.way]=id
    keep()
    // Only update the picker so an unsent interview answer survives the switch.
    $('.yc-picker').outerHTML=picker(draft)
    if(draft.step===2)render()
  }
  return {page,filter,toggle,edit,store,remove,trial,run,picker,context,choose,byId,list:db.read,reset:db.reset}
})()
function agentManager(){return ycAgents.page()}
function agentTaskPicker(d){return ycAgents.picker(d)}
function agentTaskContext(d){return ycAgents.context(d)}
function resetAgents(){ycAgents.reset();ycMemory.reset()}

// Draft inputs save without a full render. Refresh only the memory preview.
document.addEventListener('input',event=>{
  if(!event.target.matches('.wizard input[id^="w"], .wizard textarea[id^="w"]'))return
  const picker=$('.yc-picker')
  if(!picker||!draft)return
  const opened=!!picker.querySelector('details[open]')
  picker.outerHTML=agentTaskPicker(draft)
  if(opened)document.querySelector('.yc-picker details')?.setAttribute('open','')
})
