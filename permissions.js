
// Selecting a page grants read access. All changes to data require a separate action.
const accessPages = {
  0:['工作台',{metrics:'课程数据',queue:'项目进度',news:'行业动态',feedback:'课堂反馈',handle:'处理反馈',agent:'星知 Agent'}],
  1:['课程项目',{create:'新建项目',revise:'发起修订',versions:'版本记录'}],
  outline:['课程大纲',{edit:'编辑课程'}],
  activities:['活动编排',{edit:'编排活动'}],
  docs:['教学资料',{edit:'制作与挂载'}],
  review:['质量评审',{submit:'提交评审',respond:'回复意见',audit:'Agent 预检',comment:'评审意见',reject:'退回修改',publish:'通过并发布'}],
  teaching:['备课与授课',{prepare:'个人备课',present:'进入授课',post:'提交反馈'}],
  2:['课件管理',{create:'新建课件',edit:'编辑课件'}],
  3:['题库管理',{create:'新建试题',edit:'编辑试题'}],
  8:['试卷管理',{create:'新建试卷',edit:'编辑试卷'}],
  4:['素材管理',{create:'新建素材',edit:'编辑素材'}],
  9:['Agent 构建',{edit:'维护 Agent'}],
  10:['Memory 管理',{edit:'维护记忆'}],
  11:['课程资源',{}],
  5:['角色权限',{create:'创建角色',configure:'编辑角色与权限',members:'管理成员',remove:'删除角色'}]
}
const subPages=['outline','activities','docs','review','teaching']
const resourcePages=[2,3,8,4]
const roleSections=[
  ['工作空间',[0,1,...subPages]],
  ['资源中心',[11,...resourcePages]],
  ['智能体中心',[9,10]],
  ['系统设置',[5]]
]
const menuOrder=roleSections.flatMap(([,keys])=>keys.filter(k=>typeof k==='number'))
const staff=[
  ['林知远','智能体教研组'],['陈思雨','教学质量组'],['周明','授课组'],['许薇','平台运营组'],
  ['顾清','智能体教研组'],['江远','编程基础组'],['李雯','教学质量组'],['张嘉宁','授课组'],
  ['张扬','编程基础组'],['贺然','智能体教研组'],['程悦','授课组'],['赵冬','教学质量组']
]
const permissionUI={current:0,tab:0,query:'',draft:null,collapsed:new Set(),scope:null,back:null}
let activeRoleId=0, accountId=0
const roleById=id=>state.roles.find(r=>r.id===id)
const activeRole=()=>roleById(activeRoleId)
const actorName=()=>staff[accountId]?.[0]||'模拟成员'
const can=(k,act)=>{const granted=activeRole()?.rights[k];return !!granted&&(!act||granted.includes(act))}
const currentTeam=()=>staff[accountId]?.[1]
const allActions=k=>Object.keys(accessPages[k][1])
const roleDate=()=>new Date().getFullYear()+'/'+time()
const logAuthor=()=>actorName()+' · '+activeRole().name
function initialRoles(){
  const all=Object.fromEntries(Object.keys(accessPages).map(k=>[k,allActions(k)]))
  const reader=Object.fromEntries([11,...resourcePages].map(k=>[k,[]]))
  const views={1:['versions'],outline:[],activities:[],docs:[]}
  const home=['metrics','queue','feedback','agent']
  let presets=[
    { ...all,review:['submit','respond','audit'] },
    { ...reader,...views,0:[...home,'handle'],review:['audit','comment','reject','publish'] },
    { ...reader,...views,0:home,teaching:all.teaching },
    all
  ]
  delete presets[0].teaching
  return presets.map((src,id)=>{
    const rights=copy(src)
    const old=state.perm?.[id]
    if(old){
      for(let k of resourcePages)rights[k]=old[3]?allActions(k):[]
      if(!old[4])rights[0]=rights[0].filter(a=>a!=='handle')
      if(old[4]&&!rights[0].includes('handle'))rights[0].push('handle')
    }
    const members=[[0,4,5],[1,6],[2,7,10],[3]][id]
    return {id,name:people[id]?.[1]||'平台管理员',description:people[id]?.[2]||'管理所有页面、操作和数据，保留完整的管理入口。',members,rights,scopes:{},author:'系统',created:'内置角色',logs:[]}
  })
}
function initPermissions(){
  if(!state.roles){
    state.roles=initialRoles()
    state.nextRole=4
    delete state.perm
  }
  if(!state.studioModules){
    for(const r of state.roles){
      if(r.id===0||r.id===3)Object.assign(r.rights,{9:allActions(9),10:allActions(10)})
      if(r.id<=3&&resourcePages.some(k=>r.rights[k]))r.rights[11]=[]
    }
    state.studioModules=1
  }
  StudioHome.initCourses()
  // Stable IDs preserve scoped selections when resources are reordered or renamed.
  state.projs.forEach((p,i)=>{p.owner??=[0,5,4,8][i]??0})
  state.lib.forEach((a,i)=>{
    if(a.id==null)a.id='seed'+i
    if(a.owner==null){
      let owner=staff.findIndex(x=>x[0]===a.src)
      a.owner=owner>=0?owner:/Python|字典|容器/.test(a.name)?5:/Lang|Coze|切分|AI 项目/.test(a.name)?4:0
    }
  })
  permissionUI.current=0
  permissionUI.draft=null
  permissionUI.back=null
  permissionUI.tab=0
  permissionUI.query=''
  setRole(0)
  save()
}
function setRole(id,member){
  let r=roleById(id)
  if(!r)return
  activeRoleId=id
  accountId=r.members.includes(member)?member:r.members[0]??-id-1
  // Only the dashboard's default view is selected here. Individual grants govern actions.
  role=can('teaching')&&!can('review')&&!can(1,'create')?2:
        !can(1,'create')&&['comment','publish','reject'].some(a=>can('review',a))?1:0
}
function personalCopies(p){
  if(accountId===2)return p.teaching
  p.personalByMember??={}
  return p.personalByMember[accountId]??={}
}
function scopeAllows(k,x){
  if(!x||!can(k))return false
  let s=activeRole().scopes[k]
  if(!s||s.mode==='all')return true
  if(s.mode==='own')return accountId===x.owner
  if(s.mode==='team')return x.owner===accountId||!!currentTeam()&&staff[x.owner]?.[1]===currentTeam()
  return s.ids.includes(x.id)
}
const canAccessProject=p=>scopeAllows(1,p)&&(role!==2||!!p.hist.length)&&(!CoursePlan.pending(p)||can('outline'))&&(!MaterialStudio.pending(p)||MaterialStudio.allowed())
const permittedProjects=()=>state.projs.filter(canAccessProject)
const resourcePage=x=>x.kind===6?8:x.kind===0?2:x.kind===1?3:4
const permittedAsset=x=>x&&scopeAllows(resourcePage(x),x)
const assetList=()=>state.lib.filter(permittedAsset)
const canMakePaper=()=>can(8,'create')&&can(3)
const canDevelop=()=>can(1,'create')
const mayReview=()=>['comment','publish','reject'].some(a=>can('review',a))
const tabKey=i=>personal&&i===3?'teaching':subPages[i]
const allowedSteps=()=>[0,1,2,3].filter(i=>can(tabKey(i)))
const mayOpenProject=()=>subPages.some(k=>can(k))
function allowProjectAction(k){
  if(page!==6||!canAccessProject(pro()))return false
  return personal?can('teaching','prepare')&&can(k)&&!!who():can(k,'edit')&&!locked(pro())&&pro().status!=='已上线'
}
function includeCreated(k,id){
  const range=activeRole().scopes[k]
  if(range?.mode==='selected'&&!range.ids.includes(id))range.ids.push(id)
}
function deny(){toast('当前角色无此权限，或内容不在授权范围内')}
function permittedRoute(n){
  if(n===16)return CourseDesign.allowed()
  if(n===15)return IntroStudio.allowed()
  if(n===14)return SlideStudio.allowed()
  if(n===13)return canAccessProject(pro())&&!!pro()?.kit&&can('docs')&&can('activities')&&can('outline')
  if(n===12)return canAccessProject(pro())&&can('outline')&&!!pro()?.syllabus
  if(n===6)return canAccessProject(pro())&&mayOpenProject()&&!CoursePlan.pending(pro())&&!MaterialStudio.pending(pro())
  if(n===7)return canDevelop()
  return menuOrder.includes(n)&&can(n)
}
function firstMenu(){return menuOrder.find(k=>can(k))??-1}
function showSwitcher(){
  modal('切换角色',`<p class="note">按选定角色体验权限。可选择模拟成员，查看本人或本组的数据范围。</p>`+
    state.roles.map(r=>`<div class="switch-role ${activeRoleId===r.id?'selected':''}">
      <button class="grow" onclick="enterRole(${r.id},+$('#mbr${r.id}').value)">
      ${roleMark(r)}<span class="grow"><b>${esc(r.name)}</b><small>${Object.keys(r.rights).length} 个页面 · ${r.members.length} 人</small></span>${I(activeRoleId===r.id?'check':'chev',16)}</button>
      <select class="compact" id="mbr${r.id}" aria-label="${esc(r.name)}的演示成员">${r.members.map(m=>`<option value="${m}" ${accountId===m?'selected':''}>${staff[m][0]}</option>`).join('')||'<option value="-1">模拟成员</option>'}</select>
    </div>`).join('')+'<p class="note">点击角色名称切换。每次只体验一个角色，未分配成员的角色也可预览。</p>','',560)
}
function switchForProject(id,i,tab,teach){
  setRole(id)
  if(canAccessProject(pro())&&mayOpenProject()&&(!teach||can('teaching')))openProject(pid,i,tab,teach)
  else{go(firstMenu());toast('已切换角色，该项目不在当前授权范围内')}
}
function enterRole(id,member){
  if(!leavePermissions())return
  permissionUI.back=null
  setRole(id,member)
  closeModal()
  go(firstMenu())
}
function previewRole(){
  if(!leavePermissions())return
  const r=selectedRole()
  permissionUI.back=[activeRoleId,accountId,r.id]
  setRole(r.id)
  go(firstMenu())
}
function exitRolePreview(){
  const [id,member,target]=permissionUI.back
  permissionUI.back=null
  setRole(id,member)
  permissionUI.current=target
  permissionUI.draft=null
  go(5)
}
function roleBanner(){
  return permissionUI.back?`<div class="preview-role">${I('eye')}<span class="grow">正在预览 <b>${esc(activeRole().name)}</b> · ${actorName()}　操作会保存到演示数据中</span>${btn('退出预览','exitRolePreview()','swap','btn compact')}</div>`:''
}
function noAccess(){
  return `<section class="panel pad blank-role">${I('shield',38)}<h2>尚未分配可见页面</h2><p class="note">请为此角色勾选导航与页面，或切换到其他角色。</p>${btn('切换角色','switcher()','swap','primary')}</section>`
}

// Role editor. Permission checkboxes and scopes share an explicit save boundary.
const selectedRole=()=>roleById(permissionUI.current)
const editableRole=()=>can(5,'configure')&&selectedRole().id!==3&&!permissionUI.back
const roleDraft=()=>permissionUI.draft
function dirtyRole(){
  let d=roleDraft(),r=selectedRole()
  return !!d&&!!r&&(JSON.stringify(r.rights)!==JSON.stringify(d.rights)||JSON.stringify(r.scopes)!==JSON.stringify(d.scopes))
}
function leavePermissions(){
  if(dirtyRole()&&!confirm('当前权限尚未保存，确定放弃修改吗？'))return false
  permissionUI.draft=null
  return true
}
const roleMark=r=>`<span class="role-mark rm${Math.min(r.id,4)}">${I(['book','shield','cap','users'][r.id]||'layers',19)}</span>`
function roleCards(){
  let q=permissionUI.query.toLowerCase()
  let filtered=state.roles.filter(r=>r.name.toLowerCase().includes(q))
  return [true,false].map(builtin=>{
    const list=filtered.filter(r=>(r.id<4)===builtin)
    return list.length?`<div class="role-group">${builtin?'内置角色':'自定义角色'}<small>${list.length}</small></div>`+list.map(r=>`
    <button class="role-card ${permissionUI.current===r.id?'selected':''}" onclick="chooseRole(${r.id})" aria-pressed="${permissionUI.current===r.id}">
      ${roleMark(r)}<span class="grow"><b>${esc(r.name)}</b><small>${r.members.length} 名成员</small></span>${permissionUI.current===r.id?I('chev',16):''}
    </button>`).join(''):''
  }).join('')||empty('没有匹配的角色')
}
function chooseRole(id){
  if(permissionUI.current===id||!leavePermissions())return
  permissionUI.current=id
  permissionUI.tab=0
  permissionUI.collapsed.clear()
  render()
  if(innerWidth>800)window.scrollTo(0,0)
  else $('#roleCards .selected')?.scrollIntoView({block:'nearest',inline:'nearest'})
}
function permissions(){
  const u=permissionUI
  const r=selectedRole()
  if(!u.draft)u.draft=copy(r)
  const write=!u.back,admin=write&&can(5,'create')
  const info=`<div class="role-summary">
    <div class="between wrap">
      <div class="row wrap"><h2>${esc(r.name)}</h2>${pill(r.id<4?'内置角色':'自定义角色',r.id<4?'indigo':'green')}${r.id===activeRoleId?pill('当前角色') :''}</div>
      <div class="row role-tools">
        ${editableRole()?btn('编辑',`roleForm('edit')`,'pen','text'):''}
        ${admin?btn('复制',`roleForm('copy')`,'layers','text'):''}
        ${r.id>3&&write&&can(5,'remove')&&r.id!==activeRoleId?btn('删除','removeRole()','trash','text remove-role'):''}
        ${!u.back?btn('预览角色','previewRole()','eye','btn compact'):''}
      </div>
    </div>
    <p>${esc(r.description||'暂无角色描述')}</p>
    <div class="role-facts"><button class="text" onclick="roleTab(1)">${I('users',15)} ${r.members.length} 名成员</button>
    <span>创建人　${esc(r.author)}</span>${r.id>=4?`<span>创建时间　${esc(r.created)}</span>`:''}</div>
  </div>`
  let panel=info+`<div class="role-nav">${['权限配置','角色成员','变更记录'].map((t,i)=>`<button class="${u.tab===i?'on':''}" onclick="roleTab(${i})">${t}${i===1?`<em>${r.members.length}</em>`:''}</button>`).join('')}<span class="grow"></span>${u.tab===0?btn(u.collapsed.size?'全部展开':'全部收起','toggleSections()','list','text'):''}</div>`
  return head('角色权限','按角色分配可见页面、操作权限和数据范围。',btn('切换角色','switcher()','swap')+(admin?btn('创建角色','roleForm()','plus','primary'):''))+
  `<div class="role-layout"><section class="panel role-browser"><div class="row"><h2>角色列表</h2>${pill(state.roles.length)}</div>
     <div class="role-query">${I('search',16)}<input type="search" placeholder="搜索角色名称" aria-label="搜索角色名称" value="${esc(u.query)}" oninput="permissionUI.query=this.value.trim();$('#roleCards').innerHTML=roleCards()"></div>
     <div id="roleCards">${roleCards()}</div></section>
     <section class="panel role-details">${panel}<div id="roleBody">${u.tab===0?rightsPanel():u.tab===1?roleMembers():roleLogs()}</div></section>
  </div>`
}
function roleTab(n){
  permissionUI.tab=n
  render()
}
function roleForm(mode='new'){
  if(permissionUI.back||!(mode==='edit'?editableRole():can(5,'create')))return deny()
  if(!leavePermissions())return
  permissionUI.draft=copy(selectedRole());render()
  const r=selectedRole(),edit=mode==='edit',clone=mode==='copy'
  modal(edit?'编辑角色':clone?'复制角色':'创建角色',
    input('roleName','角色名称',edit?r.name:clone?r.name+'副本':'').replace('id="roleName"','id="roleName" maxlength="32" placeholder="例如　外聘讲师"')+
    input('roleDesc','角色描述（选填）',mode==='new'?'':r.description,3).replace('id="roleDesc"','id="roleDesc" maxlength="160" placeholder="描述该角色的职责和使用场景"')+
    (edit?'':`<label class="field" for="roleTemplate">初始权限</label><select id="roleTemplate"><option value="-1">从空白开始</option>${state.roles.map(a=>`<option value="${a.id}" ${clone&&a.id===r.id?'selected':''}>沿用${esc(a.name)}的权限</option>`).join('')}</select><div class="note">仅复制页面、操作及数据范围。成员需单独分配。</div>`)+
    '<p role="alert" class="role-error" id="roleError"></p>',confirmBtn(edit?'保存修改':'创建并配置',`storeRole(${edit})`))
  $('#roleName').focus()
}
function recordRole(r,msg){
  r.logs.unshift({time:roleDate(),by:logAuthor(),msg})
  r.logs=r.logs.slice(0,60)
}
function storeRole(edit){
  if(permissionUI.back||!(edit?editableRole():can(5,'create')))return deny()
  let name=val('roleName'),description=val('roleDesc')
  if(!name||state.roles.some(r=>(!edit||r.id!==permissionUI.current)&&r.name.toLowerCase()===name.toLowerCase())){
    $('#roleError').textContent=name?'名称已存在，请换一个名称。':'请输入角色名称。'
    $('#roleName').focus()
    return
  }
  let r=selectedRole()
  if(edit){
    r.name=name;r.description=description;recordRole(r,'修改了角色信息')
  }else{
    const src=roleById(+val('roleTemplate'))
    r={id:state.nextRole++,name,description,rights:copy(src?.rights||{}),scopes:copy(src?.scopes||{}),author:actorName(),created:roleDate(),logs:[],members:[]}
    state.roles.push(r)
    recordRole(r,src?'复制了「'+src.name+'」的权限':'创建空白角色')
  }
  permissionUI.current=r.id
  permissionUI.query=''
  permissionUI.tab=0
  permissionUI.collapsed.clear()
  permissionUI.draft=null
  save();closeModal();render();window.scrollTo(0,0)
  $('#roleCards .selected')?.scrollIntoView({block:'nearest',inline:'nearest'})
  toast(edit?'角色信息已更新':'角色已创建，请配置权限并保存')
}
function removeRole(){
  let r=selectedRole()
  if(!can(5,'remove')||permissionUI.back||r.id<4||r.id===activeRoleId)return deny()
  modal('删除角色',`<p>确认删除「${esc(r.name)}」吗？</p><p class="note">将解除 ${r.members.length} 人的该角色授权。课程、资源和成员资料会保留。</p>`,cancel()+btn('确认删除','confirmRemoveRole()','','danger'))
}
function confirmRemoveRole(){
  let id=permissionUI.current
  if(!can(5,'remove')||permissionUI.back||id<4||id===activeRoleId)return deny()
  state.roles=state.roles.filter(x=>x.id!==id)
  Object.assign(permissionUI,{current:0,draft:null,tab:0,query:''})
  save();closeModal();render();toast('已删除角色')
}
function roleMembers(){
  const r=selectedRole()
  return `<div class="role-pane"><div class="between wrap mb"><h3>已分配成员 · ${r.members.length}</h3>${can(5,'members')&&!permissionUI.back&&r.id!==3?btn('管理成员','manageMembers()','users','primary compact'):''}</div>`+
  (r.members.map(i=>`<div class="member-line"><span class="avatar a${i%3}">${staff[i][0][0]}</span><b class="grow">${staff[i][0]}</b><small>${staff[i][1]}</small>${i===accountId?pill('当前成员','indigo'):''}</div>`).join('')||empty('尚未分配成员'))+
  `<p class="note">使用模拟成员体验本人和本组的数据范围。切换角色时可选择成员。</p></div>`
}
function manageMembers(){
  let r=selectedRole()
  if(!can(5,'members')||permissionUI.back||r.id===3)return deny()
  modal('管理成员 · '+r.name,`<input type="search" placeholder="搜索姓名或教研组" oninput="filterChecks(this.value)"><div class="choice-list">${staff.map(([n,g],i)=>`<label class="member-line"><input type="checkbox" class="member-check" value="${i}" ${r.members.includes(i)?'checked':''}><span class="avatar a${i%3}">${n[0]}</span><span class="grow">${n}</span><small>${g}</small></label>`).join('')}<p hidden class="no-matches">没有匹配成员</p></div>`,confirmBtn('保存成员','saveMembers()'))
}
function filterChecks(q){
  let n=0
  document.querySelectorAll('#modal .choice-list label').forEach(l=>{
    l.hidden=!l.textContent.toLowerCase().includes(q.toLowerCase().trim())
    if(!l.hidden)n++
  })
  $('#modal .no-matches').hidden=!!n
}
function saveMembers(){
  const r=selectedRole()
  if(!can(5,'members')||permissionUI.back||r.id===3)return deny()
  r.members=[...document.querySelectorAll('.member-check:checked')].map(el=>Number(el.value))
  recordRole(r,'更新角色成员，共 '+r.members.length+' 人')
  if(activeRoleId===r.id)setRole(activeRoleId,accountId)
  save();closeModal();render();toast('成员已更新')
}
function roleLogs(){
  let r=selectedRole()
  return `<div class="role-pane">${r.logs.map(x=>`<div class="log-entry"><small>${esc(x.time)}　${esc(x.by)}</small><p>${esc(x.msg)}</p></div>`).join('')||empty('尚无变更记录')}</div>`
}

const roleTick=(label,checked,action,aria=label,locked=false)=>`<label class="role-tick"><input type="checkbox" aria-label="${esc(aria)}" ${checked===true?'checked':''} ${checked==='some'?'data-mixed':''} ${locked||!editableRole()?'disabled':''} onchange="${action}">${label}</label>`
function syncMixed(){document.querySelectorAll('[data-mixed]').forEach(x=>x.indeterminate=true)}
function scopeText(k,s){
  return s?.mode==='selected'?`指定${k===1?'项目':'资源'} · ${s.ids.length}`:s?.mode==='own'?'本人创建':s?.mode==='team'?'本组数据':k===1?'全部项目':'全部资源'
}
function scopeCell(k,on){
  if(k===5)return '<small>—</small>'
  if(!on)return '<small>未授权</small>'
  if(k===11)return '<small>继承各资源库与项目范围</small>'
  if(k===9||k===10)return '<small>本地演示空间</small>'
  if(k===0||subPages.includes(k))return `<small>${k===0?'跟随课程项目':roleDraft().scopes[1]?'继承 · '+scopeText(1,roleDraft().scopes[1]):'继承项目范围'}</small>`
  const s=roleDraft().scopes[k]
  return `<button class="scope-btn ${s&&s.mode!=='all'?'limited':''}" aria-label="设置${accessPages[k][0]}数据权限" title="设置数据权限" onclick="editScope(${k})" ${editableRole()?'':'disabled'}>${scopeText(k,s)}${I('down',14)}</button>`
}
function rightsRow(k){
  const [name,actions]=accessPages[k],grants=roleDraft().rights[k],on=!!grants
  const key=JSON.stringify(k).replaceAll('"',"'")
  let sub=subPages.includes(k)
  return `<div class="rights-row ${sub?'subrow':''} ${on?'granted':'not-granted'}">
   <div class="perm-name">${sub?'<i></i>':''}${roleTick(name,on,`toggleGrant(${key},this.checked)`,'查看'+name)}</div>
   <div class="perm-actions">${Object.entries(actions).map(([a,t])=>roleTick(t,grants?.includes(a),`changeAction(${key},'${a}',this.checked)`,name+' · '+t)).join('')}</div>
   <div class="perm-scope">${scopeCell(k,on)}</div></div>`
}
function sectionRows([name,keys],i){
  const open=!permissionUI.collapsed.has(i)
  const n=keys.filter(k=>roleDraft().rights[k]).length
  return `<div class="rights-section">
    <button onclick="foldRights(${i})" class="fold-role" aria-label="${open?'收起':'展开'}${name}" aria-expanded="${open}">${I(open?'down':'chev',15)}</button>
    ${roleTick(name,n===keys.length?true:n?'some':false,`grantSection(${i},this.checked)`,'全选'+name+'页面')}
    <small>${n} / ${keys.length}</small>
   </div>${open?keys.map(rightsRow).join(''):''}`
}
function rightsPanel(){
  const d=roleDraft(),changed=dirtyRole()
  const warnings=[]
  const a=d.rights
  if((a[0]||[]).some(k=>['metrics','queue','feedback'].includes(k))&&!a[1])warnings.push('工作台的项目数据需要同时开放「课程项目」。')
  if(a[8]?.includes('create')&&!a[3])warnings.push('新建试卷需要从「题库管理」选题。')
  if(a[2]?.includes('create')&&!a[4])warnings.push('新建课件需要从「素材管理」选材。')
  if((a.review?.includes('submit')&&!a.review.includes('respond')))warnings.push('提交评审后，回复修改意见需单独授权。')
  return `<div class="role-intro"><span>${I('help',15)} 勾选页面即可查看，操作权限另行勾选。</span>
   ${editableRole()?`<div class="row">${btn('设为只读','readOnlyGrants()','','text')}${btn('清空','clearGrants()','','text')}</div>`:
   `<span>${d.id===3?'平台管理员保留完整权限':'当前仅可查看'}</span>`}</div>
   ${warnings.length?`<div class="role-warnings">${warnings.join(' ')}</div>`:''}
   <div class="rights-matrix"><div class="rights-row rights-head"><div>导航与页面</div><div>操作权限</div><div>数据范围</div></div>
   ${roleSections.map(sectionRows).join('')}</div>
   <div class="role-save">
    <div class="grow"><b>${Object.keys(d.rights).length}</b> 个页面　<b>${Object.values(d.rights).flat().length}</b> 项操作 ${changed?'<span class="dirty-dot">未保存</span>':''}</div>
    ${editableRole()?`<button class="btn" onclick="resetDraft()" ${changed?'':'disabled'}>撤销修改</button><button class="primary" onclick="saveGrants()" ${changed?'':'disabled'}>${I('check',16)} 保存权限</button>`:''}
   </div>`
}
function redrawRights(){
  let y=window.scrollY
  $('#roleBody').innerHTML=rightsPanel()
  syncMixed()
  window.scrollTo(0,y)
}
function resetDraft(){permissionUI.draft=copy(selectedRole());redrawRights()}
function foldRights(i){
  const folded=permissionUI.collapsed
  if(folded.has(i))folded.delete(i);else folded.add(i)
  refreshRights()
}
function toggleSections(){
  const s=permissionUI.collapsed
  if(s.size)s.clear();else roleSections.forEach((_,i)=>s.add(i))
  refreshRights()
}
function refreshRights(){redrawRights();$('.role-nav .text').lastChild.textContent=permissionUI.collapsed.size?'全部展开':'全部收起'}
function setPage(k,on){
  let grants=roleDraft().rights
  if(on){
    if(subPages.includes(k))grants[1]??=[]
    grants[k]??=[]
  }else{
    delete grants[k]
    if(k===1)for(let sub of subPages)delete grants[sub]
    if(k==='outline'&&grants[1])grants[1]=grants[1].filter(a=>a!=='create')
    if(['activities','docs'].includes(k)&&grants.teaching)grants.teaching=grants.teaching.filter(a=>a!=='present')
  }
}
function grantSection(i,on){
  if(!editableRole())return
  roleSections[i][1].forEach(k=>setPage(k,on));redrawRights()
}
function toggleGrant(k,on){
  if(!editableRole())return
  setPage(k,on)
  redrawRights()
}
function changeAction(k,act,on){
  if(!editableRole())return
  if(on)setPage(k,true)
  let grants=roleDraft().rights[k]||[]
  let desired=new Set(grants)
  if(on)desired.add(act);else desired.delete(act)
  if(k===0){
    if(on&&act==='handle')desired.add('feedback')
    if(!on&&act==='feedback')desired.delete('handle')
  }
  if(k==='teaching'&&on){
    if(['prepare','present'].includes(act))for(let sub of subPages.slice(0,3))setPage(sub,true)
  }
  if(k===1&&act==='create'&&on)setPage('outline',true)
  roleDraft().rights[k]=allActions(k).filter(a=>desired.has(a))
  redrawRights()
}
function readOnlyGrants(){
  if(!editableRole())return
  for(let k in roleDraft().rights)roleDraft().rights[k]=[]
  redrawRights()
}
function clearGrants(){if(editableRole()){roleDraft().rights={};redrawRights()}}
function saveGrants(){
  if(!editableRole())return deny()
  let r=selectedRole(),d=roleDraft(),changes=[]
  for(let [k,[name,actions]] of Object.entries(accessPages)){
    let before=r.rights[k],after=d.rights[k],parts=[]
    if(Boolean(before)!==Boolean(after))parts.push(after?'已开放':'已关闭')
    for(let a of Object.keys(actions)){
      if(!!before?.includes(a)!==!!after?.includes(a))parts.push((after?.includes(a)?'允许':'取消')+actions[a])
    }
    if(JSON.stringify(r.scopes[k])!==JSON.stringify(d.scopes[k]))parts.push('范围调整为'+scopeText(+k,d.scopes[k]))
    if(parts.length)changes.push(name+' · '+parts.join('、'))
  }
  if(r.id===activeRoleId&&!d.rights[5]?.includes('configure')&&!confirm('保存后当前角色将失去权限配置能力，可切换至平台管理员继续管理。确定保存吗？'))return
  recordRole(r,changes.join('。')||'更新权限')
  r.rights=copy(d.rights)
  r.scopes=copy(d.scopes)
  if(r.id===activeRoleId)setRole(r.id,accountId)
  permissionUI.draft=null
  save()
  if(!can(5))go(firstMenu());else render()
  toast('权限已保存，切换或预览角色即可验证')
}
function editScope(k){
  if(!editableRole()||!roleDraft().rights[k])return deny()
  const s=copy(roleDraft().scopes[k]||{mode:'all',ids:[]})
  permissionUI.scope={k,...s}
  const what=k===1?'项目':'资源'
  modal('设置数据权限 · '+accessPages[k][0],`<div class="scope-choice">
    ${[['all','全部'+what,'可查看此页面的所有'+what],['team','本组数据','由当前成员所在教研组创建'],['own','本人创建','仅当前成员自己创建的'+what],['selected','指定'+what,'只允许访问下方选中的'+what]].map(([mode,title,explain])=>
    `<label><input type="radio" name="scopeMode" value="${mode}" ${s.mode===mode?'checked':''} onchange="selectScopeMode(this.value)"><span><b>${title}</b><small>${explain}</small></span></label>`).join('')}</div>
    <div id="pickScope" ${s.mode==='selected'?'':'hidden'}><div class="between mt mb"><h3>选择${what}</h3><small id="scopeCount">已选 ${s.ids.length} 项</small></div>
    <input type="search" placeholder="搜索${what}名称" oninput="filterChecks(this.value)">
    <div class="choice-list">${(k===1?state.projs:state.lib.filter(x=>resourcePage(x)===k)).map(x=>`<label class="member-line"><input type="checkbox" class="scope-check" value="${esc(x.id)}" ${s.ids.includes(x.id)?'checked':''} onchange="updateScopeCount()"><span class="grow">${esc(x.name)}${k===1?' · '+num(x.id+1):''}</span><small>${staff[x.owner]?.[0]||'模拟成员'}</small></label>`).join('')}
    <p hidden class="no-matches">没有匹配的${what}</p></div></div>
    <p class="note">${k===1?'项目下所有页面和工作台的项目数据继承此范围。':'资源中心、搜索和选材入口共用此范围。'} 已授权新建时，新建内容自动纳入范围。</p>
    <p class="role-error" id="roleError" role="alert"></p>`,confirmBtn('确定范围','confirmScope()'),580)
}
function updateScopeCount(){
  $('#scopeCount').textContent='已选 '+document.querySelectorAll('.scope-check:checked').length+' 项'
  $('#roleError').textContent=''
}
function selectScopeMode(mode){
  permissionUI.scope.mode=mode
  $('#pickScope').hidden=mode!=='selected';updateScopeCount()
}
function confirmScope(){
  if(!editableRole())return deny()
  const {mode,k}=permissionUI.scope
  let ids=mode==='selected'?[...document.querySelectorAll('.scope-check:checked')].map(el=>k===1?+el.value:el.value):[]
  if(mode==='selected'&&!ids.length){$('#roleError').textContent='请至少选择一项数据。';return}
  if(mode==='all')delete roleDraft().scopes[k]
  else roleDraft().scopes[k]={mode,ids}
  closeModal();redrawRights()
}

function canWriteAsset(k,i){
  if(!resourcePages.includes(k))return false
  return i<0?can(k,'create'):can(k,'edit')&&permittedAsset(state.lib[i])&&resourcePage(state.lib[i])===k
}
function mayRespond(){
  return can('review','respond')&&canAccessProject(pro())&&!locked(pro())&&pro().status!=='已上线'
}
function projectControls(p){
  const out=[]
  if(can(1,'versions'))out.push(btn('版本记录','versions()','clock'))
  if(personal){
    if(role!==2&&subPages.slice(0,4).some(k=>can(k)))out.push(btn('返回项目','openProject(pid,idx,0,false)','folder'))
    if(can('teaching','present')&&can('activities')&&can('docs'))out.push(btn('进入授课','present()','play','primary'))
  }else{
    if(can('outline'))out.push(btn('预览','preview(pid)','eye'))
    if(can('teaching')&&p.hist.length)out.push(btn('进入备课','openProject(pid,idx,0,true)','book'))
    if(p.status==='已上线'&&can(1,'revise'))out.push(btn('发起修订','revision()','pen','primary'))
    else if(!locked(p)&&p.status!=='已上线'&&can('review','submit'))out.push(btn(p.status==='待修改'?'提交复审':'提交评审','submitReview()','send','primary'))
    else if(can('review'))out.push(btn('查看评审','tabs(3)','shield','gentle'))
  }
  return out.join('')
}

