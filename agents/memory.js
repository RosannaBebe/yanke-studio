/* Separate versioned collections shared by the two layouts. Read on demand
   so saving an Agent never overwrites a Memory edit or project data. */
function studioCollection(kind,initial){
  const key='yanke-studio-'+kind+'-v1'
  function read(){
    try{
      const saved=JSON.parse(localStorage.getItem(key))
      if(Array.isArray(saved))return saved
    }catch{}
    return structuredClone(initial)
  }
  function save(records){
    try{ localStorage.setItem(key,JSON.stringify(records));return true }
    catch{ toast('无法保存，请检查浏览器存储空间和权限');return false }
  }
  function put(id,fields){
    const items=read()
    if(!id){
      items.unshift({...fields,id:Math.max(Date.now(),...items.map(i=>i.id+1))})
    }else{
      const current=items.find(e=>e.id===id)
      if(!current)return toast('记录已删除，请刷新后重试')
      Object.assign(current,fields)
    }
    return save(items)
  }
  function toggle(id){
    const item=read().find(x=>x.id===id)
    if(!item)return toast('记录已删除，请刷新后重试')
    if(!put(id,{on:!item.on}))return false
    toast(item.on?'已停用':'已启用')
    return true
  }
  function remove(id){return save(read().filter(x=>x.id!==id))}
  function reset(){try{localStorage.removeItem(key)}catch{}}
  return {read,put,toggle,remove,reset}
}

/* Memory records belong to one agent. Only enabled records with matching
   keywords (or no restriction) participate in a local task. */
const ycMemory = (() => {
  const initial = [
    {id:1,agent:1,name:'检索失败的对照练习',text:'固定问题与文档，对比两组 Top 3 召回结果，标注遗漏的目标段落并解释原因。',keywords:['RAG','检索','召回','知识库'],on:true},
    {id:2,agent:1,name:'课堂成果验收',text:'提交可复现的操作步骤、实际输出和一条改进建议。',keywords:[],on:true},
    {id:3,agent:2,name:'还原真实案例',text:'写出最初的异常、采取的动作和最终结果，并说明每次判断的依据。',keywords:[],on:true},
    {id:4,agent:3,name:'步骤检查清单',text:'每个操作步骤都要标注输入、预期结果以及失败后的处理方式。',keywords:[],on:true},
    {id:5,agent:4,name:'企业材料使用规范',text:'使用企业案例前，替换材料中的客户名称、联系方式和内部编号。',keywords:['客户','企业','真实案例'],on:true}
  ]
  const db = studioCollection('memory',initial)
  let scope = 0
  const related = id => db.read().filter(m=>m.agent===id)
  function match(id,source){
    if(!can(10))return []
    const text=source.toLowerCase()
    return related(id).filter(m=>m.on&&(!m.keywords.length||m.keywords.some(word=>text.includes(word.toLowerCase()))))
  }
  function open(id){
    if(!can(10))return deny()
    scope=id
    go(10)
  }
  function owners(id,all=false){
    return (all?'<option value="0">全部 Agent</option>':'')+
      ycAgents.list().map(a=>`<option value="${a.id}" ${a.id===id?'selected':''}>${esc(a.name)}${a.on?'':'（已停用）'}</option>`).join('')
  }
  function page(){
    if(!can(10))return ''
    if(scope&&!ycAgents.byId(scope))scope=0
    return head('Memory 管理','按 Agent 管理教学经验和要求。制课时只引用已启用且匹配当前任务的记忆。',
        can(10,'edit')?btn('新增记忆','ycMemory.edit()','plus','primary'):'')+
      `<section class="panel yc-memory">
        <div class="yc-toolbar">
          <select aria-label="按 Agent 筛选" onchange="ycMemory.filter(+this.value)">${owners(scope,true)}</select>
          <select aria-label="按记忆状态筛选" class="yc-status" id="ycMemStatus" onchange="ycMemory.filter()">${ycStatusOptions()}</select>
          ${ycSearchBox('ycMemSearch','搜索记忆、内容或关键词','ycMemory.filter()')}
        </div>
        <div id="ycMemList">${rows()}</div>
      </section>`
  }
  function rows(query='',status=''){
    const agents=ycAgents.list()
    const found=db.read().filter(m=>(!scope||m.agent===scope)&&(!status||+m.on===+status)&&
        [m.name,m.text,...m.keywords].some(s=>s.toLowerCase().includes(query)))
    if(!found.length)return empty('没有匹配的记忆')
    return `<div class="yc-memory-row yc-memory-heading"><span>记忆名称与内容</span><span>所属 Agent</span><span>触发关键词</span><span>状态</span><span>操作</span></div>`+
      found.map(m=>{
        const a=agents.find(a=>a.id===m.agent)
        const edit=can(10,'edit')
        const keys=m.keywords.length?m.keywords.map(k=>`<span>${esc(k)}</span>`).join(''):'<small>始终引用</small>'
        return `<div class="yc-memory-row">
          <button class="yc-mem-title" onclick="ycMemory.edit(${m.id})">
            <b>${esc(m.name)}</b><span>${esc(m.text)}</span>
          </button>
          <div class="yc-owner"><span>${a?esc(a.name):'请重新指定 Agent'}</span>${a&&!a.on?'<small>Agent 已停用</small>':''}</div>
          <div class="yc-tags">${keys}</div>
          ${ycToggle(m,edit,'ycMemory')}
          <div class="row yc-actions">
            ${btn(edit?'编辑':'查看',`ycMemory.edit(${m.id})`,'','text')}
            ${edit?ic('trash','删除记忆',`ycMemory.remove(${m.id})`,'yc-delete'):''}
          </div></div>`
      }).join('')+`<div class="yc-count">共 ${found.length} 条记忆</div>`
  }
  function filter(id=scope){
    scope=id
    $('#ycMemList').innerHTML=rows(val('ycMemSearch').toLowerCase(),val('ycMemStatus'))
  }
  function edit(id=0){
    const mutable=can(10,'edit')
    if(!can(10)||(!id&&!mutable))return deny()
    if(!ycAgents.list().length)return toast('请先创建一个 Agent')
    const item=db.read().find(m=>m.id===id)
    if(id&&!item)return toast('这条记忆已删除，请刷新列表')
    const data=item||{agent:scope,keywords:[],on:true}
    modal(mutable?id?'编辑记忆':'新增记忆':'查看记忆',
      `<fieldset class="yc-form" ${mutable?'':'disabled'}>
       <label class="field" for="ycOwner">所属 Agent</label><select id="ycOwner">${owners(data.agent)}</select>
       ${input('ycMemName','记忆名称',data.name)}
       ${input('ycMemText','记忆内容',data.text,4)}
       ${input('ycWords','触发关键词（选填）',data.keywords.join('，'))}
       <small>用逗号分隔，命中任意一项就会引用。留空时始终引用。</small>
       <label class="yc-check"><input id="ycMemEnabled" type="checkbox" ${data.on?'checked':''}>启用这条记忆</label>
       </fieldset>`,mutable?confirmBtn('保存记忆',`ycMemory.store(${id})`):btn('关闭','closeModal()'),560)
    $('#ycMemName').maxLength=48
    $('#ycMemText').maxLength=600
    $('#ycWords').maxLength=160
    $('#ycWords').placeholder='例如 RAG，检索，知识库'
  }
  function store(id){
    if(!can(10,'edit'))return deny()
    for(const k of ['ycOwner','ycMemName','ycMemText'])if(!val(k))return invalid(k)
    const agent=+val('ycOwner')
    if(!ycAgents.byId(agent))return toast('请重新选择所属 Agent')
    const keywords=[...new Set(val('ycWords').split(/[，,、\n]+/).map(x=>x.trim()).filter(Boolean))]
    const item={agent,name:val('ycMemName'),text:val('ycMemText'),keywords,on:$('#ycMemEnabled').checked}
    if(db.put(id,item)){
      if(scope)scope=agent
      closeModal();render();toast('记忆已保存')
    }
  }
  function toggle(id){
    if(!can(10,'edit'))return deny()
    if(db.toggle(id))filter()
  }
  function remove(id,confirmed=false){
    if(!can(10,'edit'))return deny()
    const item=db.read().find(m=>m.id===id)
    if(!item)return toast('记忆不存在')
    if(!confirmed)return modal('删除记忆？',`<p>将删除「${esc(item.name)}」。已经生成的课程内容会保留。</p>`,
      cancel()+btn('确认删除',`ycMemory.remove(${id},true)`,'','danger'))
    if(db.remove(id)){closeModal();filter();toast('已删除记忆')}
  }
  return {page,filter,edit,store,remove,toggle,open,match,related,reset(){scope=0;db.reset()}}
})()
function memoryManager(){return ycMemory.page()}
