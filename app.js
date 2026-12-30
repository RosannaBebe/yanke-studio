
const $=s=>document.querySelector(s),copy=structuredClone,esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),lines=t=>t.split('\n').map(x=>x.trim()).filter(Boolean),num=i=>String(i).padStart(2,'0'),date=(n=0)=>{let t=new Date();t.setDate(t.getDate()+n);return `${num(t.getMonth()+1)}/${num(t.getDate())}`},time=()=>date()+' '+new Date().toTimeString().slice(0,5)
const people=[['林知远','课程研究员','负责选题、课程研发与提交评审'],['陈思雨','课程质量评估','审核课程、提出修改意见并确认发布'],['周明','课程讲师','个性化备课、授课和提交反馈']]
const menus=['工作台','课程项目','课件管理','题库管理','素材管理','角色权限','项目','Agent 制课','试卷管理','Agent 构建','Memory 管理','课程资源'],symbols=['home','folder','ppt','quiz','img','shield','book','spark','layers','spark','memory','catalogue']
const stories=[
['新岗位','AI Agent 应用工程师','招聘 JD','重点关注工作流编排、企业知识库和工具调用。','用 LangGraph 编排多步骤任务，结合 RAG 构建可溯源的知识问答。',10],
['新技能','RAG 检索质量评估','岗位技能跟踪','招聘要求从能搭建知识库延伸到能评估召回和定位错误。','补充召回失败的排查任务，要求学生给出一组检索对照结果。',9],
['新行业','智慧养老中的多模态智能体','行业观察','养老机构需要把设备状态、语音交互与照护业务衔接起来。','围绕 AI 星海智伴设计从设备上报到智能问答的实践任务。',13],
['竞品','智能体服务中台项目上新','竞品观察','模拟同类课程新增了多业务系统共享智能体的实战项目。','以 AgentCenter 演示 MCP 工具集成和多智能体协同。',20]]
const slides=['教学课件','随堂测验','课程讲义','课程介绍','音视频脚本','图示','试卷','讲义','图片','视频'],labs=['课件','试题','素材'],flow=['课程大纲','活动编排','教学资料','质量评审'],CNS='一二三四五六七八九十'
const title='AI应用与智能体开发',storeKey='yanke-studio-itcast-app-5'

function fresh(){
 const make=(id,name,ver,status,gs,users,classes,rate,teachers)=>{let units=gs.flatMap(g=>g.list).map(c=>({title:c.title,desc:c.desc,pts:copy(c.pts)})),prev=copy(units);let ix=id===0?9:0
 if(id===0){prev[ix].pts.pop();prev[ix].desc='了解 RAG 的基本原理，基于 LangChain 与 Milvus 构建外部知识库，使用召回的内容完成智能问答。'}
 else prev[0].desc='上期讲义以基础概念和案例讲解为主。'+prev[0].desc
 return {id,name,ver,status,gs,units,users,classes,rate,teachers,last:ix,story:0,audience:'大学生及转岗学习者',goal:'培养能够独立完成 AI 应用开发、部署与问题排查的工程实践能力。',hist:[{ver:status==='已上线'?ver:ver-1,units:status==='已上线'?copy(units):prev,when:date(-18),note:'已上线基础版'}],issues:[],log:[{msg:'课程组导入研发材料',when:date(-4)}],teaching:{},fb:[]}}
 const alt=(g,idx)=>[{...copy(outline[g]),list:idx.map((v,i)=>({...copy(outline[g].list[v]),id:i,j:i,g:0}))}]
 let projs=[make(0,title,60,'待修改',outline,1286,32,4.92,18),make(1,'Python 应用开发基础',32,'审核中',alt(1,[0,1,2,3]),846,21,4.86,12),make(2,'大模型评估与微调',21,'复审中',alt(6,[0]),638,16,4.89,9),make(3,'智能体零代码开发',20,'已上线',alt(0,[0,2,3]),516,13,4.81,8)]
 projs[0].issues=[{i:9,text:'建议给 RAG 系统评估增加一道检索失败的课堂练习，明确学生应提交的证据。',type:'必须修改',where:'教学活动',when:date(-1),done:false,ver:60}]
 projs[0].log.push({msg:'陈思雨退回课程，提出 1 条修改意见',when:date(-1)})
 projs[0].fb.push({text:'学生能完成向量库搭建，但遇到检索不到结果时，不知道先排查哪个环节。',ver:59,i:9,group:'AI 开发 26 期',when:date(-3),done:false})
 let lib=[['RAG 检索增强生成',0,9],['LangChain 核心组件',0,8],['Python 基础语法',0,4],['如何判断检索失败？',1,9],['什么是智能体？',1,3],['容器类型怎么选？',1,5],['RAG 课堂讲义',2,9],['LangGraph 编排手册',2,10],['Coze 课程介绍',3,3],['AI 项目部署演示脚本',4,11],['RAG 数据流示意',5,9]].map(([name,kind,i])=>({name,kind,body:material(projs[0].units[i],kind),src:title}))
 return {projs,lib,fav:[]}
}
function material(u,k){
 let [a,b=a,c=b]=u.pts,t=u.title,r=t==='RAG',q=r?'知识库已经导入文档，问答却没有命中正确段落。应该先检查什么？':t.includes('Coze')?'什么是智能体？':t.includes('数据容器')?'按姓名查找成绩，用列表还是字典？':`怎样在「${t}」实战中验证${b}是否正确？`
 return [
`01  ${t}\n${u.desc}\n\n02  关键概念\n${u.pts.join('  /  ')}\n\n03  课堂演示\n${r?'把一份产品文档按标题切分，写入向量库。对同一问题展示前 3 条召回片段，核对引用。':`围绕${b}，对照原始输入和输出，演示${c}。`}\n\n04  练习与复盘\n${q}`,
`${q}\n\n参考答案\n${r?'检查解析、切分和索引是否正确，直接查看召回结果。若目标段落未被召回，先调整检索，再检查生成环节。':t.includes('Coze')?'能够围绕目标理解输入、规划步骤并调用外部工具执行任务的系统。':t.includes('数据容器')?'可采用字典，将唯一姓名作为键，成绩作为对应值。重名时可改用学号。':`固定输入并写明${b}的预期输出，给出实际运行结果，再增加一组边界输入作对照。`}`,
`学习目标\n${u.desc}\n\n课堂要点\n${u.pts.map((s,i)=>`${i+1}. ${s}`).join('\n')}\n\n动手实践\n${q}\n\n提交要求\n保留操作步骤、两组输出和结论。`,
`${t}\n\n${u.desc}\n\n本课程涵盖${u.pts.slice(0,5).join('、')}。请准备一个实际问题，带着它完成课堂案例。`,
`00:00  引入问题\n${q}\n\n00:20  屏幕录制\n展示${a}，标注${b}相关的关键输入。\n\n01:00  对比演示\n围绕${c}替换一项输入并比较结果。\n\n02:00  收束\n请学员提交实验记录。`,
r?'加载文档 → 切分文本 → 向量化 → 索引与检索 → 生成回答':u.pts.slice(0,5).join(' → ')][k]
}
function plan(u,practice=false){return [['情境导入',5,material(u,1).split('\n')[0]],['核心讲解',practice?8:15,`结合实际案例，解释${u.pts.slice(0,4).join('、')}。`],['分组实操',practice?27:20,u.title==='RAG'?(practice?'固定同一个问题，更换两组切分长度。若召回失败，请交两次 Top 3 召回片段、目标段落及排查结论。':'导入一份产品手册，在 Milvus 建立索引，连接检索器并完成一次问答。'):`围绕${u.pts.at(-1)}完成最小案例，保留输入、输出和问题记录。`],['复盘测评',5,'交换作品，说明操作依据，提交一条可以验证的改进建议。']]}
let state;try{state=JSON.parse(localStorage.getItem(storeKey))}catch{}
if(!state){state=fresh();seedData()}
let role=0,page=0,pid=0,idx=9,step=0,personal=false,expanded=new Set([2]),filter='',metric=0,days=7,view='全部',slide=0,feedbackId,press,waiter,toastTimer,scrollY0=0
const pro=()=>state.projs[pid],hist=(p=pro())=>p.hist.at(-1),v=n=>'V'+(n/10).toFixed(1),get=(p,i)=>personalCopies(p)[i]?.u||hist(p).units[i],unit=()=>personal?get(pro(),idx):pro().units[idx],statusColor={'审核中':'indigo','复审中':'purple','待修改':'orange','研发中':'','已上线':'green'},locked=p=>['审核中','复审中'].includes(p.status),canedit=(k=tabKey(step))=>allowProjectAction(k)
function save(){if(pendingStudioState){toast('另一标签页有更新，本次修改未保存，请返回工作台后重试');return}try{localStorage.setItem(storeKey,JSON.stringify(state));return true}catch{toast('本地存储空间不足，变更仅本次有效');return false}}
function note(msg,p=pro()){p.log.push({msg,when:time()});save()}
function toast(t){$('#toast').textContent=t;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').textContent='',3000)}
function closeModal(){clearTimeout(waiter);$('#modal').close();$('#modal').replaceChildren();clearMedia()}
function modal(name,body,foot='',w=535){let d=$('#modal');d.style.width=`min(${w}px,95vw)`;d.innerHTML=`<div class="dialogtop"><h2 class="grow">${esc(name)}</h2>${ic('x','关闭','closeModal()')}</div><div class="dialogbody">${body}</div>${foot?`<div class="dialogfoot">${foot}</div>`:''}`;if(!d.open)d.showModal();d.scrollTop=0;clearMedia();connectMedia()}
$('#modal').addEventListener('click',e=>{if(e.target===$('#modal')&&e.clientX<e.target.getBoundingClientRect().left||e.target===$('#modal')&&e.clientX>e.target.getBoundingClientRect().right)closeModal()})
$('#modal').addEventListener('cancel',()=>clearTimeout(waiter))
const btn=(t,fn,ico='',cl='btn')=>`<button class="${cl}" onclick="${fn}">${ico?I(ico,17):''}${esc(t)}</button>`,ic=(i,t,fn,cl='')=>`<button aria-label="${t}" title="${t}" class="icon ${cl}" onclick="${fn}">${I(i,19)}</button>`,pill=(t,c='')=>`<span class="pill ${c}">${esc(t)}</span>`,status=p=>pill(CoursePlan.pending(p)?CoursePlan.statusLabel(p):p.status,p.syllabus?.phase==='approved'?'green':statusColor[p.status]),more=(t,action)=>`<button onclick="${action}">${t}${I('chev',14)}</button>`,empty=t=>`<div class="empty">${esc(t)}</div>`,cancel=()=>btn('取消','closeModal()'),confirmBtn=(t,fn)=>cancel()+btn(t,fn,'','primary'),input=(id,t,value='',n=0)=>`<label class="field" for="${id}">${esc(t)}</label>`+(n?`<textarea id="${id}" rows="${n}">${esc(value)}</textarea>`:`<input id="${id}" value="${esc(value)}">`),val=id=>$('#'+id).value.trim(),pick=(id,items,n=0,fn='')=>`<select id="${id}" aria-label="${id}" onchange="${fn}">${items.map((s,i)=>`<option value="${i}" ${n==i?'selected':''}>${esc(s)}</option>`).join('')}</select>`,user=r=>`<span class="avatar a${r}">${actorName()[0]}</span>`,head=(t,s,a='')=>`<div class="between pagehead wrap"><div><h1>${esc(t)}</h1>${s?`<div class="meta">${esc(s)}</div>`:''}</div><div class="row wrap">${a}</div></div>`,block=(t,body,act='',cl='')=>`<section class="panel pad ${cl}"><div class="ph"><h2>${t}</h2>${act}</div>${body}</section>`
const narrowNav=window.matchMedia('(max-width: 960px)')
function syncNavToggle(){
 const open=narrowNav.matches?document.body.classList.contains('mobile'):!document.body.classList.contains('slim')
 const toggle=$('.nav-toggle')
 if(!toggle)return
 toggle.title=open?'收起导航':'展开导航'
 toggle.setAttribute('aria-label',toggle.title)
 toggle.setAttribute('aria-expanded',String(open))
 $('.mobile-open').setAttribute('aria-expanded',String(open))
}
function toggleNav(){
 const mobile=narrowNav.matches
 const expanded=document.body.classList.toggle(mobile?'mobile':'slim')
 syncNavToggle()
 if(mobile)$(expanded?'#sidebar .brand':'.mobile-open').focus({preventScroll:true})
 rechart()
}
narrowNav.addEventListener('change',()=>{
 document.body.classList.remove('mobile')
 syncNavToggle()
})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&document.body.classList.contains('mobile')&&!$('#modal').open)toggleNav()
})
function nav(){
 const home=StudioHome.active()
 document.body.classList.toggle('studio-home',home)
 document.body.classList.toggle('slide-studio',page===14)
 document.body.classList.toggle('intro-studio',page===15)
 document.body.classList.toggle('course-design',page===16)
 if(page===16){$('#nav').innerHTML=CourseDesign.header();return}
 if(page===15){$('#nav').innerHTML=IntroStudio.header();return}
 if(page===14){$('#nav').innerHTML=SlideStudio.header();return}
 if(home){$('#nav').innerHTML=StudioHome.header();return}
 const active=[6,7,12,13].includes(page)?1:page
 const navItem=(label,action,icon,selected=false)=>`<button title="${esc(label)}" aria-label="${esc(label)}" ${selected?'class="active" aria-current="page"':''} onclick="${action}">${I(icon)}<span>${esc(label)}</span></button>`
 const sections=roleSections.map(([name,ks])=>{
   const links=ks.filter(k=>typeof k==='number'&&can(k)).map(k=>navItem(menus[k],`go(${k})`,symbols[k],active===k)).join('')
   return links?`<label>${name}</label>${links}`:''
 }).join('')
 const oldY=$('.nav-scroll')?.scrollTop||0
 $('#nav').innerHTML=`
 <button class="mobile-open icon" aria-label="打开导航" aria-controls="sidebar" onclick="toggleNav()">${I('hamburger',20)}</button>
 <div class="veil" onclick="toggleNav()"></div>
 <aside id="sidebar" aria-label="主导航">
   <button class="brand" aria-label="星知Studio" onclick="go(firstMenu())">${logo}<span><b>星知</b><strong lang="en">Studio</strong></span></button>
   <div class="nav-scroll">
     <div class="menu">${sections}</div>
     <div class="menu foot">
       ${navItem('演示指南','guide()','help')}
       ${!permissionUI.back&&can(5,'configure')?navItem('重置演示','resetDemo()','reset'):''}
       <button class="bottomrole" title="切换角色" aria-label="切换角色" onclick="switcher()">${I('swap')}<span>切换角色</span></button>
     </div>
   </div>
   <div class="nav-dock">
     <button class="nav-toggle icon" aria-controls="sidebar" onclick="toggleNav()">${I('foldNav',20)}</button>
     <button class="version-pill" title="版本记录" aria-label="版本记录 ${siteVersion}" onclick="releaseInfo()">${siteVersion}${I('clock',14)}</button>
   </div>
 </aside>
 <div class="top">
   <div class="top-inner">
     <button class="crumb" onclick="go(${active})">${menus[active]||'未授权'}</button>
     ${page==6?`<span class="inline meta ell">${I('chev',14)}${personal?'个人备课':mayReview()?'课程评审':'项目详情'}</span>`:''}
     <div class="row bar">
       <button class="search" aria-label="搜索课程、资源" onclick="searchAll()">${I('search',16)}搜索课程、资源<kbd>⌘ K</kbd></button>
       ${ic('bell','工作通知','notices()',tasks().length?'alert':'')}
       <button class="role" onclick="switcher()" title="切换角色">${user(role)}<span class="left"><b>${actorName()}</b><small>${esc(activeRole().name)}</small></span>${I('down',14)}</button>
     </div>
   </div>
 </div>`
 $('.nav-scroll').scrollTop=oldY
 syncNavToggle()
}
function go(n){if(n!==-1&&!permittedRoute(n))return deny();if(page===5&&n!==5&&!leavePermissions())return;if(page===12)CoursePlan.leave();if(page===14&&n!==14)SlideStudio.leave();if(page===15&&n!==15)IntroStudio.leave();if(page===16&&n!==16)CourseDesign.leave();page=n;personal=false;filter='';view='全部';closeModal();document.body.classList.remove('mobile');render();window.scrollTo(0,0)}
function render(){refreshStudioState();if(!permittedRoute(page))page=firstMenu();nav();$('#main').innerHTML=`<div class="shell">${roleBanner()}${page===-1?noAccess():page==0?dashboard():page==1?projects():page===16?CourseDesign.screen():page===15?IntroStudio.screen():page===14?SlideStudio.screen():page===13?MaterialStudio.screen():page===12?CoursePlan.screen():page===7?wizard():page===5?permissions():page===6?editor():page===9?agentManager():page===10?memoryManager():page===11?resourceCenter():library()}</div>`;if(page===5)syncMixed();if($('#chart'))chart();if($('#tree')){$('#tree').scrollTop=scrollY0}}
function switcher(){showSwitcher()}
function guide(){modal('星知Studio 演示指南',`<div class="stack"><div class="notice">项目 Project 下有多个模块 Module，每个模块包含课程 Course。课程按顺序组织课堂活动 Activity。每项活动可挂载课件、试卷等教学资料 SCO，由图文、视频、脚本、试题等素材组成。</div><p><b>1　研究员</b>　直接告诉星知想做什么，例如「用一页 PPT 讲清 Python 列表」。可下载单份材料，也可以从主题生成大纲，或上传大纲制作整套材料。点击课程名继续编辑，展开文件夹查看资料。在课程项目中也可以新建方案。也可以打开待修改项目，处理意见再提交。</p><p><b>2　质评老师</b>　点击右上角头像切换角色。大纲审核通过后，研发老师可继续教学设计。进入成课待审项目，选中具体课程，检查内容和材料，退回或复核发布。</p><p><b>3　讲师</b>　从已发布基础版按课程备课。保存个人改动，演示授课或反馈。若基础版更新，可比较和选择更新项。</p><p><b>4　Agent 和资源</b>　在「Agent 构建」维护制课方式和指令，在「Memory 管理」给各个 Agent 补充记忆。制课时可选用 Agent，在方案预览核对引用内容。「课程资源」可跨库查找、归类和追踪引用。</p><p><b>5　角色权限</b>　创建角色后勾选可见页面、操作和数据范围。保存后可预览，也可以在切换角色时选择成员。平台管理员保留全部管理权限。</p><div class="notice">《AI应用与智能体开发》V6.0 的大纲取自你提供的 PDF 第 4–45 页。V5.9、其他课程、角色、行业动态、数据及流程均为模拟。AI 使用本地模板，未接入在线模型、招聘平台或真实权限系统。数据仅存本浏览器。</div></div>`,btn('切换角色','switcher()','swap','primary'))}
function resetDemo(){if(!can(5,'configure')||permissionUI.back)return deny();modal('恢复初始演示？','将清除本浏览器内此次演示的项目修改、评审、资源、备课记录、Agent 配置与 Memory。',cancel()+btn('确认重置',`mediaStore('clear').catch(()=>{});resetAgents();StudioHome.clear();state=fresh();seedData();initPermissions();go(0);toast('已恢复演示数据')`,'','danger'))}



function tasks(){return permittedProjects().filter(p=>role===1?locked(p):role===2?p.hist.length:p.status!=='已上线')}
function cover(p){return art(p.id>3?0:p.id)}
function live(p){return `${p.name}　${v(hist(p).ver)}`}
function action(p){return !mayOpenProject()?'go(1)':`openProject(${p.id},${p.last},${!can('review')||role===2||p.status==='研发中'?0:3},${role==2})`}
function tasksHTML(a){return a.map(p=>`<button class="task" onclick="${action(p)}">${cover(p)}<div class="grow"><b>${esc(p.name)}</b><small class="ell">${MaterialStudio.pending(p)?'教学材料 · 待确认':CoursePlan.pending(p)?'课程大纲 · '+p.syllabus.chapters.length+' 章':role==2?v(hist(p).ver)+'　'+Object.keys(personalCopies(p)).length+' 门课程已备课':v(p.ver)+'　'+(p.status==='待修改'?p.issues.filter(x=>!x.done).length+' 条意见待跟进':p.status==='研发中'?'大纲已生成':'陈思雨评审')}</small></div>${role===2?pill(Object.keys(personalCopies(p)).length?'继续备课':'去备课','indigo'):status(p)}</button>`).join('')||empty('暂无待办事项')}
function notices(){modal('工作通知',`<h3>我的任务</h3>${tasksHTML(tasks())}<h3 class="mt">近期动态</h3>${can('review')?permittedProjects().flatMap(p=>p.log.slice(-1).map(e=>`<button class="hot" onclick="${action(p)}"><span><b>${esc(p.name)}</b><small>${esc(e.msg)}　${esc(e.when)}</small></span></button>`)).join(''):'<p class="note">暂无可查看动态</p>'}`)}
function dashboard(){
 if(StudioHome.active())return StudioHome.render()
let liveList=permittedProjects().filter(p=>p.hist.length),a=tasks(),t=new Date(),newbtn=btn('开始制课','start()','plus','primary big'),greeting=`${t.getHours()<11?'上午':t.getHours()<14?'中午':t.getHours()<18?'下午':'晚上'}好，${actorName()[0]}老师`
let top=head(greeting,!can(1)||!can(0,'queue')?activeRole().name:role==0?`已上线 ${liveList.length} 个项目，${a.filter(locked).length} 个审核中，${a.filter(p=>p.status==='待修改').length} 个待修改`:role===1?`当前有 ${a.length} 个项目等待评审，请按课程核对材料并记录结论。`:`可备课 ${a.reduce((n,p)=>n+hist(p).units.length,0)} 门，已创建 ${a.reduce((n,p)=>n+Object.keys(personalCopies(p)).length,0)} 份个人课程。`,canDevelop()?newbtn:!can(1)||!can(0,'queue')||role===0?'':btn(role==1?'进入评审':'开始备课',a.length?action(a[0]):'go(1)',role===1?'shield':'book','primary big'))
let latest=block(role==2?'备课与授课':role===1?'待我评审':'审核进度',`<div class="tasklist">${tasksHTML(a.slice(0,3))}</div>`,more('全部','go(1)'),'queue')
let hot=block('行业新动态',stories.map((s,i)=>story(s,i)).join(''),`<span class="meta">模拟情报</span>`,'hotbox')
let courses=`<section class="panel"><div class="ph inset"><h2>已上线课程项目</h2>${more('全部项目','go(1)')}</div><div class="table"><table><thead><tr><th>项目名称</th><th>授课班级</th><th>在学人数</th><th>学员评分</th><th></th></tr></thead><tbody>${liveList.map(p=>`<tr class="click" onclick="insights(${p.id})"><td><div class="row">${cover(p)}<div><h3>${esc(p.name)}</h3><small>${v(hist(p).ver)}</small></div></div></td><td>${p.classes}</td><td>${p.users.toLocaleString()}</td><td><span class="star">${I('star',14)}</span> ${p.rate||'—'}</td><td>${btn('详情',`event.stopPropagation();insights(${p.id})`,'','text')}</td></tr>`).join('')||'<tr><td colspan="5">当前范围内暂无上线项目</td></tr>'}</tbody></table></div></section>`
let topchart=block('课程使用概览',`<div id="metrics" class="row"></div><div id="chart" class="chart"></div>`,`<select class="compact" aria-label="数据周期" onchange="days=Number(this.value);chart()"><option value="7">近 7 天</option><option value="30" ${days===30?'selected':''}>近 30 天</option></select>`)
let feed=block('课堂反馈',feeds(),'', 'hotbox')
let projectsVisible=can(1),showUsage=projectsVisible&&can(0,'metrics'),showQueue=projectsVisible&&can(0,'queue'),showFeed=projectsVisible&&can(0,'feedback'),news=false,agentPanel=can(0,'agent')?cockpit():''
 const footer=`<div class="note">演示数据　${t.getFullYear()} 年 ${t.getMonth()+1} 月 ${t.getDate()} 日　仅保存在当前浏览器</div>`
 return studioDashboard({top,agentPanel,showUsage,showQueue,showFeed,news,topchart,latest,courses,hot,feed,footer})
}
function story(s,i){return `<button class="hot" onclick="showStory(${i})">${pill(s[0],['indigo','purple','green','orange'][i])}<div class="grow"><b>${s[1]}${state.fav.includes(i)?I('star',14):''}</b><small>${s[2]}　${['2 小时前','5 小时前','昨天','2 天前'][i]}</small></div>${I('chev',15)}</button>`}
function showStory(i){let s=stories[i];modal('行业新动态',`<div class="stack"><div class="row">${pill(s[0],'indigo')}<small>模拟${s[2]}，非实时抓取</small></div><h2>${s[1]}</h2><p>${s[3]}</p><div class="notice"><b>推荐教学任务</b><br>${s[4]}</div>${canAccessProject(proFirst())&&can('outline')?`<h3>可关联课程</h3><button class="option" onclick="openProject(0,${s[5]})">${cover(proFirst())}<span class="grow">${title}<small style="display:block">对应课程　${esc(proFirst().units[s[5]].title)}</small></span>${I('chev')}</button>`:''}</div>`,btn(state.fav.includes(i)?'取消收藏':'收藏动态',`toggleFav(${i})`,'star')+(canDevelop()?btn('据此制课',`start(${i})`,'plus','primary') :''))}
function proFirst(){return state.projs[0]}
function toggleFav(i){state.fav=state.fav.includes(i)?state.fav.filter(k=>k!==i):[...state.fav,i];save();showStory(i)}
function feeds(){return permittedProjects().flatMap(p=>p.fb.map((f,i)=>`<button class="hot" onclick="feedback(${p.id},${i})">${pill(f.done?'已处理':'待跟进',f.done?'green':'orange')}<span class="grow"><b>${esc(f.text)}</b><small>${esc(f.group)}　${esc(p.name)} ${v(f.ver)}　${f.when}</small></span>${I('chev',15)}</button>`)).reverse().join('')||empty('尚未收到反馈')}
function feedback(id,j){if(!canAccessProject(state.projs[id])||!can(0,'feedback'))return deny();let p=state.projs[id],f=p.fb[j];modal('课堂反馈',`<div class="meta mb">${esc(f.group)}　${esc(p.name)} ${v(f.ver)}　${esc(p.units[f.i].title)}</div><p>${esc(f.text)}</p>`+(f.done?`<div class="notice">已处理　${esc(f.result)}</div>`:can(0,'handle')?input('result','处理记录','',3):pill('等待课程组处理','orange')),btn('查看课程',`openProject(${id},${f.i})`)+(!f.done&&can(0,'handle')?btn('标为已处理',`resolveFeed(${id},${j})`,'check','primary'):''))}
function resolveFeed(id,j){if(!can(0,'handle')||!canAccessProject(state.projs[id]))return deny();if(!val('result'))return invalid('result');let f=state.projs[id].fb[j];f.done=true;f.result=val('result');note('已处理课堂反馈',state.projs[id]);closeModal();render()}
function unitUsage(p,h,id){return `<details class="mt"><summary><b>分课程使用明细</b>　${h.units.length} 门课程</summary><p class="note">按已发布版本统计，以下使用数据为演示样例。</p><div class="table"><table><thead><tr><th>课程</th><th>班级</th><th>学习人数</th><th>完成率</th></tr></thead><tbody>${h.units.map((u,i)=>{let ratio=(95-i*13%51)/100;return `<tr><td><button class="link" onclick="openProject(${id},${i})">${esc(u.title)}</button></td><td>${Math.round(p.classes*ratio)}</td><td>${Math.round(p.users*ratio)}</td><td>${p.users?(93-i*11%34)+'%':'—'}</td></tr>`}).join('')}</tbody></table></div><small>点课程名进入${role===2?'讲师备课版':'当前项目版本'}。</small></details>`}
function insights(id){if(!canAccessProject(state.projs[id])||!can(0,'metrics'))return deny();let p=state.projs[id],h=hist(p);modal('上线项目详情',`<div class="row mb">${cover(p)}<h3>${esc(p.name)}</h3>${pill(v(h.ver))}</div><div class="spread">${[['授课班级',p.classes],['在学人数',p.users],['授课讲师',p.teachers],['学员评分',p.rate||'—']].map(([n,t])=>`<div class="blank"><small>${n}</small><h2>${t}</h2></div>`).join('')}</div>${can(0,'feedback')?`<h3 class="mt">课堂反馈</h3>${p.fb.map((f,j)=>`<button class="hot" onclick="feedback(${id},${j})">${pill(f.done?'已处理':'待跟进')}<span>${esc(f.text)}</span></button>`).join('')||empty('暂无反馈')}`:''}${can('outline')?unitUsage(p,h,id):''}`,(can('outline')?btn('预览上线版',`preview(${id},true)`,'eye'):'')+(mayOpenProject()?btn(role==2?'讲师备课':'项目详情',`openProject(${id})`,'','primary') :''))}
function rechart(){requestAnimationFrame(()=>{if($('#chart'))chart()})}
window.addEventListener('resize',rechart)
function chart(){
let area=$('#chart'),W=area.clientWidth||610,H=area.clientHeight||190,left=38,len=days===7?7:10
let a=[[[1610,1960,1720,2310,2140,2610,2948],[41,53,47,65,62,72,82],[72,92,79,115,127,108,152]],[[2010,1862,2190,2110,2682,2541,2722,2870,2717,3286],[53,42,68,64,72,63,74,68,78,82],[41,70,61,72,87,121,110,138,109,152]]][days===7?0:1]
let fraction=permittedProjects().reduce((n,p)=>n+p.users,0)/(state.projs.reduce((n,p)=>n+p.users,0)||1);a=a.map(xs=>xs.map(x=>Math.round(x*fraction)));let arr=a[metric],max=[4000,100,200][metric],id='m'+metric
$('#metrics').innerHTML=['活跃学员','活跃班级','资源使用次数'].map((s,i)=>`<button class="metric ${metric===i?'on':''}" onclick="metric=${i};chart()"><span>${s}</span><div><strong>${a[i].at(-1).toLocaleString()}</strong><em>↑ ${[[12.9,13.9,40.7],[20.9,5.1,39.4]][days===7?0:1][i]}%</em></div></button>`).join('')
let xx=j=>left+(W-left-21)*j/(len-1),yy=q=>(H-37)*(1-q/max)+9,pts=arr.map((n,i)=>[xx(i),yy(n)]),path='M'+pts[0].join(' ');for(let i=1;i<len;i++){let [x,y]=pts[i-1],[u,v]=pts[i],dx=(u-x)*.43;path+=`C${x+dx} ${y} ${u-dx} ${v} ${u} ${v}`}
let labels=pts.map((_,i)=>date(-Math.round((len-1-i)*(days-1)/(len-1))))
area.innerHTML=`<svg width="100%" height="100%" role="img" aria-label="截至当日，指标与上一采样日对比"><defs><linearGradient id="${id}" x2="0%" y2="100%"><stop stop-color="#4266fa" stop-opacity=".23"/><stop offset="1" stop-color="#4266fa" stop-opacity=".018"/></linearGradient></defs>${Array.from({length:5},(_,i)=>`<text x="${left-10}" y="${yy(i*max/4)+4}" text-anchor="end">${i*max/4}</text><path d="M${left} ${yy(i*max/4)}H${W-12}" stroke="#e3e8f1" stroke-dasharray="4 4"/>`).join('')}<path d="${path}V${yy(0)}H${left}Z" fill="url(#${id})"/><path d="${path}" fill="none" stroke="#4463ed" stroke-width="2.7"/>${pts.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="3.6" fill="white" stroke="#4463ed" stroke-width="2"/>${W>515||i===len-1||i%((len-1)%2?3:2)===0?`<text x="${x}" y="${H-4}" text-anchor="middle">${labels[i]}</text>`:''}`).join('')}</svg><span hidden class="tip"></span>`
area.onmousemove=e=>{let i=Math.min(len-1,Math.max(0,Math.round((e.clientX-area.getBoundingClientRect().left-left)*(len-1)/(W-left-21)))),tip=$('.tip');tip.hidden=false;tip.style.left=Math.max(0,Math.min(W-109,xx(i)-50))+'px';tip.style.top=(yy(arr[i])-42)+'px';tip.textContent=labels[i]+'　'+arr[i]};area.onmouseleave=()=>{if($('.tip'))$('.tip').hidden=true}
}
function invalid(id){let el=$('#'+id);el.focus();el.setCustomValidity('请填写此项');el.reportValidity();el.oninput=()=>el.setCustomValidity('')}
function projects(){let a=permittedProjects().slice().sort((a,b)=>a.id>=4||b.id>=4?b.id-a.id:a.id-b.id)
return head('课程项目',role==0?canDevelop()?'在同一个项目内完成大纲、活动编排、教学资料与送审。':'仅展示当前角色可查看的项目。':role==1?'查看项目的送审版本、处理记录与发布状态。':'从已上线的基础版备课，个人修改不影响其他讲师。',canDevelop()?btn('开始制课','start()','plus','primary'):'')+`<div class="panel"><div class="ph inset"><div class="row">${['全部',...(role===2?['已备课','未备课']:['研发中','待评审','待修改','已上线'])].map(t=>btn(t,`view='${t}';render()`,'',view===t?'gentle compact':'compact')).join('')}</div></div><div class="table"><table><thead><tr><th>课程项目</th><th>内容规模</th><th>创建人</th><th>基础版</th><th>${role==2?'个人备课':'研发状态'}</th><th>操作</th></tr></thead><tbody>${a.filter(p=>view==='全部'||(role==2?(Object.keys(personalCopies(p)).length>0)===(view==='已备课'):view==='待评审'?locked(p):view==='已上线'?p.hist.length>0:view===p.status)).map(p=>`<tr ${mayOpenProject()?`class="click" onclick="openProject(${p.id})"`:''}><td><div class="row">${cover(p)}<div><h3>${esc(p.name)}</h3><small>项目 ${num(p.id+1)}　${v(role===2?hist(p).ver:p.ver)}</small></div></div></td><td>${MaterialStudio.pending(p)?'教学材料 · 待确认':CoursePlan.pending(p)?'课程大纲 · '+p.syllabus.chapters.length+' 章':p.gs.length+' 模块　'+p.units.length+' 课程'}</td><td>${staff[p.owner]?.[0]||'模拟成员'}<small>${staff[p.owner]?.[1]||'未分组'}</small></td><td>${p.hist.length?v(hist(p).ver):'未发布'}</td><td>${role===2?Object.keys(personalCopies(p)).length+' 门课程':status(p)}</td><td>${mayOpenProject()?btn(MaterialStudio.pending(p)?'继续准备':CoursePlan.pending(p)?(role===1&&locked(p)?'审核大纲':'打开大纲'):role===2?'进入备课':role===1&&locked(p)?'评审项目':'打开项目',`event.stopPropagation();openProject(${p.id})`,'','text'):'仅列表'}</td></tr>`).join('')||'<tr><td colspan="6"><div class="empty">暂无匹配项目</div></td></tr>'}</tbody></table></div></div>`}


function openProject(id,i=state.projs[id]?.last,s=0,teach=role===2){
 let p=state.projs[id];if(page===5&&!leavePermissions())return;if(MaterialStudio.pending(p))return MaterialStudio.open(id);if(CoursePlan.pending(p))return CoursePlan.open(p);if(!canAccessProject(p)||!mayOpenProject()||teach&&!can('teaching')){closeModal();return deny()}if(!teach&&!subPages.slice(0,4).some(k=>can(k)))teach=true;if(teach&&!p.hist.length)return toast('尚未发布基础版')
 pid=id;idx=i;personal=teach;page=6;step=allowedSteps().includes(s)?s:allowedSteps()[0];filter='';scrollY0=0;expanded=new Set([ref().g]);closeModal();render();window.scrollTo(0,0)
}
const ref=()=>pro().gs.flatMap(g=>g.list)[idx],group=()=>pro().gs[ref().g],who=()=>personalCopies(pro())[idx],getVersion=()=>personal?(who()?.ver||hist(pro()).ver):pro().ver,plans=()=>activities().map(a=>[a.name,a.duration,a.task]),assets=()=>unit().assets||slides.map((t,k)=>({k,name:unit().title+' · '+t,body:material(unit(),k)}))
function outlineHTML(){
 let p=pro(),q=filter.toLowerCase()
 return p.gs.map((g,gi)=>{let shown=g.list.filter(c=>!q||[g.title,(personal?get(p,c.id):p.units[c.id]).title,...(can('outline')?(personal?get(p,c.id):p.units[c.id]).pts:[])].join(' ').toLowerCase().includes(q));if(!shown.length)return ''
 let open=expanded.has(gi)||!!filter
 return `<div class="chapter"><button class="group ${gi===ref().g?'cur':''}" onclick="toggleGroup(${gi})"><span class="n">${num(gi+1)}</span><div class="grow"><b>${esc(g.title)}</b><small>${g.days} 天　${g.list.length} 门课程</small></div>${I(open?'down':'chev',15)}</button>${open?`<div class="units">${shown.map(c=>`<button class="unit ${c.id===idx?'active':''}" onclick="selectUnit(${c.id})">${I('file',15)}<span class="grow">${esc(personal?get(p,c.id).title:p.units[c.id].title)}</span>${c.option?pill(c.option===2?'二选一':'四选一','purple'):''}${personal&&personalCopies(p)[c.id]?I('check',16):!personal&&can('review')&&p.issues.some(a=>a.i===c.id&&!a.done)?'<i></i>':''}</button>`).join('')}</div>`:''}</div>`}).join('')||empty('没有匹配课程')
}
function toggleGroup(i){if(expanded.has(i))expanded.delete(i);else expanded.add(i);$('#tree').innerHTML=outlineHTML()}
function selectUnit(i){scrollY0=$('#tree').scrollTop;idx=i;expanded.add(ref().g);render();if(innerWidth<781)$('#unitPane').scrollIntoView({block:'start'})}
function tabs(i){if(!allowedSteps().includes(i))return deny();scrollY0=$('#tree')?.scrollTop||0;step=i;closeModal();render()}
function editor(){
let p=pro(),u=unit(),r=ref(),active=canedit('outline'),issues=can('review')?p.issues.filter(x=>!x.done):[],stage=personal?['备课内容','教学活动','教学素材','课堂反馈']:flow
let header=`<div class="between wrap pagehead"><div class="row">${cover(p)}<div class="grow"><div class="row wrap"><h1>${esc(p.name)}</h1>${pill(v(getVersion()))}${personal?pill(who()?'个人版':'基础版','indigo'):status(p)}</div><div class="inline meta mt5 wrap">${p.gs.length} 个模块　${p.gs.reduce((n,g)=>n+g.days,0)} 天　${p.units.length} 门课程　${can('outline')?btn(p.kit?'确认的大纲':p.syllabus?'已审大纲':'项目简报','brief()','file','text sm'):''}</div></div></div>
<div class="row wrap">${!personal&&CourseDesign.eligible(p)?btn('进入教学设计','CourseDesign.open(pro())','ppt','primary'):''}${p.kit&&!personal&&can('outline')&&can('activities')&&can('docs')?btn('教学材料包',`MaterialStudio.open(${p.id},${idx})`,'folder','gentle'):''}${projectControls(p)}</div></div>`
let side=`<div class="panel outline"><div class="between"><h2>${can('outline')?'课程大纲':'课程目录'}</h2>${ic('list','展开或收起全部',`expanded=expanded.size===pro().gs.length?new Set():new Set(pro().gs.map((g,i)=>i));$('#tree').innerHTML=outlineHTML()`)}</div><input type="search" aria-label="搜索章节" placeholder="${can('outline')?'搜索章节、知识点':'搜索课程名称'}" value="${esc(filter)}" oninput="filter=this.value;$('#tree').innerHTML=outlineHTML()"><div id="tree">${outlineHTML()}</div></div>`
let lead=`<div class="between wrap"><div class="grow"><div class="meta">第${CNS[r.g]}模块　/　${esc(group().title)}　/　${num(r.j+1)}</div><h2 class="lesson">${esc(u.title)}${u.title==='RAG'?' <span class="muted">检索增强生成</span>':''}</h2></div><div class="row wrap">${active?btn('编辑课程','editUnit()','pen','btn compact') :''}${['outline','activities','docs'].some(k=>canedit(k))?btn('AI 助手','agent()','spark','gentle compact'):''}</div></div>`
let tip=personal&&!can('teaching','prepare')?'':personal?`<div class="notice between wrap mb"><span>${!who()?'当前为基础版。创建个人版后可自由修改本课程。':who().ver!==hist(p).ver?'基础版已更新，请核对差异后同步。':'已保存个人版，修改仅对你可见。'}</span>${!who()?btn('创建个人版','createOwn()','plus','primary compact'):who().ver!==hist(p).ver?btn('对比更新','syncOwn()','swap','primary compact'):btn('备课笔记','editNotes()','pen','btn compact')}</div>`:issues.length&&step!==3?`<div class="notice between wrap mb"><span>${issues.length} 条评审意见待处理，涉及${[...new Set(issues.map(x=>p.units[x.i].title))].map(esc).join('、')}。</span>${btn('查看意见','tabs(3)','','text')}</div>`:''
let content=step===0?`<div class="between mt"><h3>课程简介</h3>${r.pg?btn('PDF 第 '+r.pg+(r.end?'–'+r.end:'')+' 页',`pdfPage(${r.pg})`,'file','text'):''}</div><p class="desc">${esc(u.desc)}</p>${u.title==='RAG'?diagram(material(u,5)):''}
<div class="between mt mb"><h3>核心知识点　${pill(u.pts.length+' 项')}</h3>${btn('查看模块目标','goals()','','text')}</div><div class="points">${u.pts.map((s,i)=>`<div><span>${num(i+1)}</span>${esc(s)}</div>`).join('')}</div>${personal&&unit().notes?`<h3 class="mt">备课笔记</h3><p class="pre">${esc(unit().notes)}</p>`:''}`:step==1?activityHTML():step==2?materialHub():personal?classFB():reviewHTML()
return header+`<div class="workspace">${side}<div id="unitPane" class="panel"><div class="tabs">${stage.map((s,i)=>!allowedSteps().includes(i)?'':`<button class="${step===i?'on':''}" onclick="tabs(${i})">${s}${i===3&&!personal&&issues.length?pill(issues.length,'orange'):''}</button>`).join('')}</div><div class="pad">${tip}${lead}${content}${allowedSteps().some(i=>i>step)?`<div class="end between wrap"><small>${personal?'个人备课空间':canedit()?'变更自动保存在本浏览器':'当前版本只读'}</small>${btn(stage[allowedSteps().find(i=>i>step)],`tabs(${allowedSteps().find(i=>i>step)})`,'','gentle')}</div>`:''}</div></div></div>`
}
function brief(){let p=pro(),s=stories[p.story];if(p.kit)return modal('确认的大纲',`<h2>${esc(p.name)}</h2><p class="pre mt">${esc(p.kit.raw)}</p>`);if(p.syllabus)return CoursePlan.open(p);if(p.sampleCourses)return modal('项目简报',`<h2>${esc(p.name)}</h2><h3 class="mt">学员</h3><p>${esc(p.audience)}</p><h3 class="mt">教学目标</h3><p>${esc(p.goal)}</p><div class="notice mt">这是独立的示例项目，包含三门可编辑的课程。</div>`);modal('项目简报',`<h2>${esc(p.name)}</h2><div class="meta mb">项目 ${num(p.id+1)}　课程负责人 ${staff[p.owner]?.[0]||'模拟成员'}</div><h3>学员</h3><p>${esc(p.audience)}</p><h3 class="mt">教学目标</h3><p>${esc(p.goal)}</p>${showBriefExtra(p)}<h3 class="mt">选题依据</h3><p>${p.id===0||p.id>3?esc(s[1]+'。'+s[3]):'根据内部学员反馈更新教学案例。'}</p><div class="notice mt">调研信息与人员为模拟数据。${p.id===0||p.id>3?'基础大纲取自 PDF V6.0。':'此演示课程选用了 PDF 中的部分课程。'}课堂活动、评审记录及素材为演示样例。</div>`,btn('原始大纲',`pdfPage(${p.gs[0].pg})`,'file'))}
function pdfPage(n){modal(`原始大纲　${n} / 46`, `<img style="display:block;width:100%" src="${pageURL(n)}" alt="PDF 第 ${n} 页">`,(n>4?btn('上一页',`pdfPage(${n-1})`):'')+(n<45?btn('下一页',`pdfPage(${n+1})`):'')+btn('返回','closeModal()','','primary'),840)}
function goals(){let g=group();modal(g.title,`<div class="meta mb">${g.days} 天　${ref().goal?esc(ref().title)+' 项目目标':'模块目标'}</div><p>${esc(g.desc)}</p><ol>${(ref().goal||g.goal).map(s=>`<li>${esc(s)}</li>`).join('')}</ol>`,g.pg?btn('查看原页',`pdfPage(${ref().goal?ref().pg:g.pg})`,'file'):'',700)}
function diagram(s){return `<div class="diagram">${s.split(' → ').map((x,i)=>`<div><span>${I(['file','layers','spark','search','message'][i],23)}</span>${esc(x)}</div>`).join('')}</div>`}
function editUnit(){let u=unit();modal('编辑课程',input('ttl','课程名称',u.title)+input('desc','课程简介',u.desc,4)+input('pts','知识点，每行一项',u.pts.join('\n'),7)+`<div class="note">变更仅作用于当前版本。已编辑的教学活动和素材保留，请核对关联内容。</div>`,confirmBtn('保存修改','saveUnit()'),640)}
function saveUnit(){if(!canedit('outline'))return deny();for(let k of ['ttl','desc','pts'])if(!val(k))return invalid(k);let u=unit();Object.assign(u,{title:val('ttl'),desc:val('desc'),pts:lines(val('pts'))});commit('更新课程内容')}
function commit(s){if(personal)who().date=time();else if(step!==3)StudioHome.edited(pro(),idx);note(actorName()+' · '+s+' · '+unit().title);closeModal();render();toast(s)}
function agent(defaultK=0){modal('AI 制课助手',`<div class="notice">根据「${esc(unit().title)}」和本节知识点生成示例，确认后再写入。当前为本地模拟。</div><label class="field">生成内容</label>${pick('kind',['课程导语','教学活动',...slides.slice(0,6)],defaultK)}<label class="field">课堂风格</label>${pick('style',['实战优先','基础讲解'])}<div id="draft"></div>`,btn('生成草稿','aiDraft()','spark','primary'),630);const kinds=[...$('#kind').options];for(let o of kinds)o.disabled=!canedit(subPages[Math.min(+o.value,2)]);if(kinds[defaultK].disabled)$('#kind').value=kinds.find(o=>!o.disabled)?.value}
function aiDraft(){
 let k=+val('kind'),f=val('style')==='0',u=unit(),a=plan(u,f),text=k===0?(f?`从一个问题开始：${material(u,1).split('\n')[0]}本节用对照实验拆解${u.pts.slice(0,4).join('、')}，最后提交一份可复现的操作记录。`:`先建立${u.title}的整体认识，再逐一掌握${u.pts.slice(0,5).join('、')}，通过一份课堂练习检查理解。`):k===1?a.map(x=>`${x[0]}　${x[1]} 分钟\n${x[2]}`).join('\n\n'):(f?'实战任务版\n':'基础讲解版\n')+material(u,k-2)
 $('#draft').innerHTML=k===1?`<div class="note">更新前四项的名称、时长和任务，保留已挂载的教学资料。少于四项时将重新生成活动，请注意备份。</div><div class="pre blank mt sm">${esc(text)}</div>`:input('preview','草稿预览',text,7)
 $('.dialogfoot').innerHTML=btn('重新选择','agent()')+btn(k===0?'替换简介':k===1?'应用前四项活动':'添加为新素材',`applyAI(${k},${f})`,'check','primary')
 $('#kind').disabled=$('#style').disabled=true
}
function applyAI(k,f){if(!canedit(subPages[Math.min(k,2)]))return deny();let u=unit();if(k!==1&&!val('preview'))return invalid('preview');if(k===0)u.desc=val('preview');else if(k===1)syncLesson(u,f);else aiResource(k-2);step=Math.min(2,k);commit('已采用 AI 草稿')}


function reviewHTML(){
 let p=pro(),open=locked(p)&&mayReview(),n=p.issues.filter(x=>!x.done).length
 return `<div class="between wrap mt"><h3>项目评审　${status(p)}</h3><div class="row wrap">${can('review','audit')?btn('Agent 预检','auditCourse()','spark','gentle'):''}${open?`<div class="row">${can('review','comment')?btn('添加意见','issueModal()','message'):''}${can('review','reject')||can('review','publish')?btn('评审结论','verdict()','shield','primary'):''}</div>`:''}</div></div><p class="note">评审覆盖整个项目。意见定位到所选课程，必须修改项由研究员回复后交质评老师确认。</p><div class="stack mt">${p.issues.map((x,i)=>`<div class="blank"><div class="between wrap"><button class="text link" onclick="inspectAt(${x.i},${x.where==='教学活动'?1:x.where==='素材'?2:0})">${esc(p.units[x.i].title)} / ${esc(x.where)}</button>${pill(x.done?'已解决':x.reply?'待确认':x.type,x.done?'green':x.reply?'indigo':'orange')}</div><p class="mt5">${esc(x.text)}</p><small>${esc(x.reviewer||'陈思雨')}　${x.when}　${v(x.ver)}</small>${x.reply?`<div class="notice mt">研究员回复　${esc(x.reply)}</div>`:''}${x.done?'':`<div class="mt row">${mayRespond()&&canedit('activities')&&canedit('docs')&&x.where==='教学活动'&&!x.fix?btn('生成整改建议',`proposeFix(${i})`,'spark','gentle'):''}${mayRespond()?btn(x.reply?'更新回复':'回复处理结果',`reply(${i})`):open&&can('review','comment')&&(!(!x.reply&&x.type==='必须修改'))?btn('确认解决',`settle(${i})`,'check','gentle'):''}</div>`}</div>`).join('')||empty('暂未添加评审意见')}</div><h3 class="mt">操作记录</h3>${activityLog(p)}`
}
function activityLog(p){return [...p.log].reverse().map(x=>`<div class="between line sm" style="padding:12px 0"><span>${esc(x.msg)}</span><small>${esc(x.when)}</small></div>`).join('')}
function issueModal(){modal('添加评审意见',`<div class="notice">定位至 ${esc(unit().title)}　${v(pro().ver)}</div><label class="field">评审对象</label>${pick('where',['章节内容','教学活动','素材'])}<label class="field">影响程度</label>${pick('type',['必须修改','优化建议'])}${input('op','问题、位置与预期修改','',4)}`,confirmBtn('记录意见','addIssue()'))}
function addIssue(){if(!can('review','comment')||!locked(pro()))return deny();if(!val('op'))return invalid('op');let p=pro();p.issues.unshift({i:idx,reviewer:actorName(),ver:p.ver,where:$('#where').selectedOptions[0].text,type:$('#type').selectedOptions[0].text,text:val('op'),done:false,when:time()});p.last=idx;commit('新增评审意见')}
function reply(j){let x=pro().issues[j];modal('回复评审意见',`<p>${esc(x.text)}</p>`+input('rep','实际改动或保留理由',x.reply||x.fix||'',4),confirmBtn('提交回复',`replyDone(${j})`))}
function replyDone(j){if(!mayRespond())return deny();if(!val('rep'))return invalid('rep');pro().issues[j].reply=val('rep');commit('已回复评审意见')}
function settle(i){if(!can('review','comment')||!locked(pro()))return deny();pro().issues[i].done=true;commit('已确认意见解决')}
function submitReview(){if(CoursePlan.pending(pro())||MaterialStudio.pending(pro()))return deny();if(!can('review','submit')||!canAccessProject(pro())||locked(pro())||pro().status==='已上线')return deny();let p=pro();if(p.issues.some(x=>!x.done&&x.type==='必须修改'&&!x.reply)){tabs(3);return toast('请先回复必须修改的评审意见')}
 modal('提交课程评审',`<div class="notice">${esc(p.name)}　${v(p.ver)}<br>提交后锁定此版本，质评老师可检查 ${p.units.length} 门课程的内容、活动和素材。</div>${input('msg','送审说明','已核对大纲和教学内容，请评审。',3)}`,confirmBtn('确认送审','sendReview()'))}
function sendReview(){if(CoursePlan.pending(pro())||MaterialStudio.pending(pro()))return deny();if(!can('review','submit')||!canAccessProject(pro())||locked(pro())||pro().status==='已上线')return deny();let p=pro();p.status=p.status==='待修改'?'复审中':'审核中';p.last=idx;note('研究员提交评审　'+val('msg'));tabs(3);modal('已送交陈思雨评审','可切换到课程质量评估身份，继续检查本次送审版本。',btn('留在项目','closeModal()')+(permissionUI.back?'':btn('切换至质评','switchForProject(1,idx,3,false)','swap','primary')))}
function verdict(){if(CoursePlan.pending(pro())||MaterialStudio.pending(pro()))return deny();
 let p=pro(),blocked=p.issues.some(x=>!x.done&&x.type==='必须修改')
 modal('课程评审结论',`<p>${esc(p.name)}　${v(p.ver)}</p>${blocked?'<div class="notice">仍有未解决的必须修改项。确认解决后可发布，或退回研究员修改。</div>':''}<div class="stack mt">${['知识内容与技术准确','学习目标与活动、测验一致','案例可复现，课时安排合理'].map((s,i)=>`<label class="row sm"><input type="checkbox" class="criteria">${s}</label>`).join('')}</div>`+input('review','结论说明','',3),(can('review','reject')?btn('退回修改','decide(false)','message'):'')+(!blocked&&can('review','publish')?btn('通过并发布','decide(true)','check','primary'):''))}
function decide(ok){if(CoursePlan.pending(pro())||MaterialStudio.pending(pro()))return deny();
 if(!can('review',ok?'publish':'reject')||!locked(pro())||!canAccessProject(pro()))return deny();let p=pro(),msg=val('review')
 if(!msg)return invalid('review')
 if(ok&&[...document.querySelectorAll('.criteria')].some(x=>!x.checked)){let e=document.querySelector('.criteria:not(:checked)');e.required=true;e.reportValidity();return}
 if(ok){p.hist.push({ver:p.ver,units:copy(p.units),when:time(),note:msg});p.status='已上线';p.issues.forEach(x=>x.done=true)}
 else {p.status='待修改';p.issues.filter(x=>!x.done).forEach(x=>{if(x.reply){x.text+='（上轮回复：'+x.reply+'）';x.reply=''}})
 if(!p.issues.some(x=>!x.done&&x.type==='必须修改'))p.issues.push({text:msg,i:idx,ver:p.ver,type:'必须修改',where:'章节内容',when:time(),done:false});p.last=p.issues.find(x=>!x.done).i}
 note(actorName()+(ok?'评审通过并发布':'退回修改')+' '+v(p.ver)+'　'+msg);tabs(3)
 modal(ok?'基础版已发布':'已退回研究员',ok?'授课讲师已可使用新版本备课，已有个人版将保留。':'研究员可以继续编辑并回复意见。',btn('关闭','closeModal()')+(permissionUI.back?'':btn(ok?'切换至讲师':'切换至研究员',ok?'switchForProject(2,idx,0,true)':'switchForProject(0,pro().last,3,false)','swap','primary')))
}
function revision(){if(!can(1,'revise')||!canAccessProject(pro())||pro().status!=='已上线')return deny();let p=pro();p.ver++;p.status='研发中';note('创建修订草稿 '+v(p.ver));render();toast('已创建新草稿，原基础版保留')}
function versions(){
 if(!can(1,'versions')||!canAccessProject(pro()))return deny();let p=pro();modal('版本记录',`<h3>${esc(p.name)}</h3><p class="note mb">只读快照保留发布当时的内容，修订不会覆盖旧版。</p>${personal&&who()?`<div class="notice mb">个人版基于 ${v(who().ver)}　${esc(who().date)}</div>`:''}${!personal&&p.status!=='已上线'?`<div class="hot">当前草稿　${v(p.ver)} ${status(p)}</div>`:''}${p.hist.map((h,j)=>`<div class="hot"><div class="grow"><b>基础版 ${v(h.ver)}</b><small>${esc(h.note)}　${esc(h.when)}</small></div>${can('outline')?btn('查看',`preview(pid,true,${j})`,'','text'):''}${can('outline')&&can('activities')&&can('docs')&&((!personal&&h.ver!==p.ver)||personal&&who())?btn('比较',`compareVer(${j})`,'','text'):''}</div>`).reverse().join('')}${can('review')?`<h3 class="mt">项目动态</h3>${activityLog(p)}`:''}`,'',640)}
function diff(a,b){return ['title','desc','pts','activities','notes'].filter(k=>JSON.stringify(a[k])!==JSON.stringify(b[k]))}
const propLabels={title:'标题',desc:'内容简介',pts:'知识点',activities:'课堂活动及资料',notes:'笔记'}
function pretty(x){return esc(typeof x==='string'?x:x?.map(a=>Array.isArray(a)?a.join(' '):typeof a==='object'?a.name+' '+a.task+' '+a.sco.map(s=>s.name+' '+(s.body||'')+s.parts.map(p=>p.body).join(' ')).join(' '):a).join('\n')||'使用默认模板')}
function compareVer(j){let p=pro(),h=p.hist[j];modal(`对比基础版 ${v(h.ver)} 与${personal?'个人版':v(p.ver)}`,h.units.map((a,i)=>{if(personal&&i!==idx)return '';let b=personal?unit():p.units[i],d=diff(a,b);return !d.length?'':`<h3 class="mt">${esc(b.title)}</h3>${d.map(k=>`<details class="blank mt5" open><summary>${propLabels[k]}</summary><div class="spread sm mt"><div class="pre">${pretty(a[k])}</div><div class="pre blue">${pretty(b[k])}</div></div></details>`).join('')}`}).join('')||empty('内容一致'),btn('返回版本记录','versions()'),850)}
function preview(id,release=false,j=-1){if(!canAccessProject(state.projs[id])||!can('outline'))return deny();let p=state.projs[id],h=release?(j<0?hist(p):p.hist[j]):p;modal(p.name+'　'+v(h.ver),p.gs.map((g,k)=>`<h3 class="mt">第${CNS[k]}模块　${esc(g.title)}　${g.days} 天</h3>${g.list.map(c=>{let u=h.units[c.id];return `<details class="blank mt5"><summary>${esc(u.title)}　${c.option?pill(c.option===2?'二选一':'四选一','purple'):''}</summary><p class="desc">${esc(u.desc)}</p><ol>${u.pts.map(t=>`<li>${esc(t)}</li>`).join('')}</ol>${can('activities')?`<h3>教学活动</h3>${activities(u).map(a=>`<p class="sm">${esc([a.type,a.name,a.duration+'分钟',a.task].join('　'))}</p>`).join('')}`:''}</details>`}).join('')}`).join(''),btn('关闭','closeModal()'),780)}
function createOwn(){if(!personal||!can('teaching','prepare')||who())return deny();personalCopies(pro())[idx]={ver:hist(pro()).ver,u:copy(hist(pro()).units[idx]),date:time()};save();render();toast('已创建个人备课副本')}
function editNotes(){modal('我的备课笔记',input('notes','授课提醒与个人调整',unit().notes||'',7),confirmBtn('保存笔记',`unit().notes=val('notes');commit('保存个人笔记')`))}
function syncOwn(){let p=pro(),a=who().u,b=hist(p).units[idx];modal('同步基础版 '+v(hist(p).ver),`<div class="notice">勾选需要采用的新版字段，未勾选的沿用个人修改。备课笔记始终保留。</div>`+diff(a,b).filter(k=>k!=='notes').map(k=>`<div class="blank mt"><label><input type="checkbox" class="sync" value="${k}"> 采用新版${propLabels[k]}</label><div class="spread sm mt"><div class="pre">个人版\n${pretty(a[k])}</div><div class="pre blue">新基础版\n${pretty(b[k])}</div></div></div>`).join(''),confirmBtn('确认同步','doSync()'),800)}
function doSync(){let w=who(),h=hist(pro());document.querySelectorAll('.sync:checked').forEach(e=>{let k=e.value;w.u[k]=copy(h.units[idx][k])});w.ver=h.ver;commit('已同步并保留个人选择')}
function present(i=0){if(!can('teaching','present')||!can('activities')||!can('docs'))return deny();let u=unit(),arr=lessonSlide(u);modal(`${u.title}　${i+1} / ${arr.length}`,typeof arr[i]==='object'?`<h2>${esc(arr[i].name)}</h2>`+leafHTML(arr[i]):`<div class="slide">${art(pid)}<h2>${esc(arr[i].split('\n')[0])}</h2><p class="pre">${esc(arr[i].split('\n').slice(1).join('\n'))}</p></div>`,(i>0?btn('上一页',`present(${i-1})`):'')+(i<arr.length-1?btn('下一页',`present(${i+1})`,'','primary'):can('teaching','post')?btn('填写课堂反馈','tabs(3)','','primary'):btn('结束授课','closeModal()')),950)}
function classFB(){return `<p class="note">反馈会关联到本节课及使用的基础版本 ${v(getVersion())}。</p>${can('teaching','post')?`${input('group','授课班级','AI 开发 27 期')}${input('feed','课堂问题或学生建议','',4)}<div class="mt">${btn('提交反馈','fileFB()','send','primary')}</div>`:''}${pro().fb.filter(f=>f.i===idx).map(f=>`<div class="blank mt">${pill(f.done?'已处理':'待跟进')}　${esc(f.group)}<p class="sm">${esc(f.text)}</p><small>${esc(f.result)}</small></div>`).join('')}`}
function fileFB(){if(!can('teaching','post'))return deny();if(!val('group')||!val('feed'))return invalid(val('group')?'feed':'group');pro().fb.unshift({i:idx,ver:getVersion(),when:time(),text:val('feed'),group:val('group'),done:false});note(actorName()+'提交课堂反馈');render();toast('课堂反馈已提交')}


function searchAll(){modal('搜索课程与资源','<input id="query" type="search" placeholder="输入课程名、技术点、素材名" aria-label="全局搜索" oninput="findResults()"><div id="results"></div>','',650);$('#query').focus();findResults()}
function findResults(){let q=val('query').toLowerCase();let rows=[];permittedProjects().forEach(p=>{if(!mayOpenProject())return;if(p.name.toLowerCase().includes(q))rows.push([p.name,'课程项目',`openProject(${p.id})`]);if(q&&can('outline'))(role===2?hist(p).units:p.units).forEach((u,i)=>{if((u.title+' '+u.pts.join(' ')).toLowerCase().includes(q))rows.push([u.title,p.name,`openProject(${p.id},${i})`])})});if(q)state.lib.forEach((a,i)=>{if(permittedAsset(a)&&(a.name+a.body).toLowerCase().includes(q))rows.push([a.name,slides[a.kind],`go(${a.kind===6?8:2+Math.min(2,a.kind)});resource(${i},true)`])});$('#results').innerHTML=rows.map(([name,desc,fn])=>`<button class="hot" onclick="${fn}"><div class="grow">${esc(name)}<small>${esc(desc)}</small></div>${I('chev')}</button>`).join('')||empty('没有匹配项')}
document.addEventListener('keydown',e=>{if(page!==14&&page!==15&&page!==16&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!$('#modal').open){e.preventDefault();searchAll()}})


function cockpit(){
let hint=['输入想教的内容，或试试「帮我访谈专家，做一门 RAG 实战课」','检查评审材料，或定位待复核课程','查找上课用的课件、试卷或课程'][role]
let quick=canDevelop()?[['访谈萃取','start(1,1)','message'],['从资料制课','start(0,3)','file'],...(canMakePaper()?[['智能组卷','compose(6)','layers']]:[])]:can('review','audit')?[['Agent 预检','chooseAudit()','spark'],['待审项目','go(1)','shield']]:can('teaching')?[['个人备课','go(1)','book']]:[];if(!canDevelop()&&role===0)hint='查找获授权的课程或资源'
return `<section class="cockpit"><div class="row">${bot}<div class="grow"><div class="between"><h3>星知 Agent</h3><small>模拟模式</small></div><input id="request" aria-label="告诉星知 Agent 你的任务" placeholder="${hint}" onkeydown="if(event.key==='Enter')dispatchTask()"></div><button class="primary" onclick="dispatchTask()">${I('send')}发起任务</button></div><div class="row wrap shortcuts">${quick.map(a=>btn(...a,'mini')).join('')}${myWizard()&&canDevelop()?btn('继续上次制课','resumeDraft()','clock','mini'):''}</div></section>`
}
function dispatchTask(){let t=val('request')
 if(can('review','audit')&&/预检|检查|核查|风险|对比/.test(t))return chooseAudit()
 if(!t){if(canDevelop())return start();return can(1)?go(1):searchAll()}if(/组卷|出题|考卷/.test(t)&&canMakePaper())return compose(6,-1,t)
 if(!canDevelop()||/查找|搜/.test(t)){if(/待审|评审|复核|备课/.test(t))return go(1);searchAll();$('#query').value=t.replace(/查找|搜索|课程|资料|课件|试卷|请|帮我/g,'').trim();findResults();return}
 if(/组卷|试卷|出题|考卷/.test(t)&&canMakePaper())return compose(6,-1,t)
 start(/RAG|检索/i.test(t)?1:/养老/.test(t)?2:0,/访谈|采访|萃取/.test(t)?1:/模板/.test(t)?2:/文档|资料|课件|PPT/i.test(t)?3:0,t)
}
const ways=[['spark','从选题生成','根据目标生成项目大纲'],['message','访谈式萃取','从真实经验生成案例'],['quiz','结构化问答','提取步骤和验收标准'],['file','用现有资料','导入讲义或复用课件']]
let draft,interviewAt=0
function myWizard(){return accountId===0?state.wizard:state.wizards?.[accountId]}function storeWizard(d){if(accountId===0)state.wizard=d;else{state.wizards??={};state.wizards[accountId]=d}}function keep(){storeWizard(copy(draft));save()}
function resumeDraft(){draft=copy(myWizard());interviewAt=draft.answers.length;go(7)}
function start(i=0,way=0,ask='',extra={}){if(!canDevelop())return deny()
 draft={i,way,target:stories[i][5],title,ask:ask||stories[i][4],audience:'大学生与转岗开发者',goal:'独立交付一个可运行的 AI 应用，说明技术选型并完成答辩。',evidence:'',answers:[],step:way===1?1:0,...extra}
 interviewAt=0;keep();go(7)
}
function dfield(key,label,rows=0){return input('w'+key,label,draft[key],rows).replace('id="w'+key+'"',`id="w${key}" oninput="draft.${key}=this.value;keep()"`)}
const prompts=['希望学员在什么场景下独立完成哪项任务？','回忆一次实际操作。哪里出了问题，最初看到什么现象？','你是按怎样的顺序定位和解决问题的？','哪一步最容易误判？你用什么证据决定下一步？','换一份材料或换一个业务场景，如何检验学员真的学会了？']
const stageNames=['明确任务','还原案例','提炼步骤','识别例外','迁移考核']
const demoAnswers=['基于企业知识库搭建客服问答，回答必须提供制度出处。','售后政策已经入库，询问退货时限却引用了旧条款。','核对文档版本，检查切分边界，再比对前三条召回结果。','如果召回包含正确条文却答错，优先检查上下文组织和提示词。','改用考勤制度，让学员提交召回证据、错误归因和修订后的回答。']
function wizard(){
 let d=draft,n=d.step,way=d.way,i=interviewAt
 let steps=['明确选题',ways[way][1],'确认方案']
 let bar=`<div class="wizardbar">${steps.map((x,j)=>`<button ${j>n?'disabled':''} class="${j===n?'now':''}" onclick="wstep(${j})"><b>${j<n?I('check',15):j+1}</b>${x}</button>`).join('')}</div>`
 let body='',side='',a=stories[d.i]
 if(n===0){
 body=`<h2>这次要解决什么教学问题？</h2>${dfield('title','项目名称')}${dfield('ask','需求与选题依据',3)}<div class="between">${btn('Agent 优化选题','refine()','spark','text')}<small>保留项目名，聚焦实战任务</small></div>${dfield('audience','学习对象')}${dfield('goal','可验收的学习目标',2)}<h3 class="mt mb">选择制课方式</h3><div class="spread">${ways.map(([icon,t,s],k)=>`<button class="method ${k===way?'selected':''}" onclick="draft.way=${k};keep();render()">${I(icon,22)}<span><b>${t}</b><small>${s}</small></span></button>`).join('')}</div>`
 side=`<h3>选题参考</h3>${stories.map((s,j)=>`<button class="hot" onclick="draft.i=${j};delete draft.homeTarget;draft.target=stories[${j}][5];draft.ask=stories[${j}][4];keep();render()">${pill(s[0],d.i===j?'indigo':'')}<span class="grow">${esc(s[1])}</span>${d.i===j?I('check'):''}</button>`).join('')}<div class="notice mt">${esc(a[3])}</div><p class="note">模拟行业信号。选择后将替换需求描述。</p>`
 }else if(n===1&&way===1){
 let end=i>=5
 body=`<div class="between wrap mb"><h2>专家访谈</h2>${pill(Math.min(i,5)+' / 5 已提取','indigo')}</div><div class="progress"><i style="width:${i*20}%"></i></div>
 ${d.answers.slice(0,i).map((s,j)=>`<details class="answer"><summary>${stageNames[j]}　${esc(s.slice(0,28))}</summary><p>${esc(s)}</p>${btn('修改回答',`interviewAt=${j};render()`,'pen','text')}</details>`).join('')}
 ${end?'<div class="notice mt">已提取五项经验。确认后将写入对应课程的案例、实操活动和迁移练习。</div>':`<div class="agentline">${bot}<div><small>星知 Agent　${stageNames[i]}</small><p>${i?`你刚才提到「${esc(d.answers[i-1].slice(0,28))}」。`:''}${prompts[i]}</p></div></div><textarea id="answer" placeholder="用自己的话回答，或填入一条案例试试" rows="5">${esc(d.answers[i]||'')}</textarea><div class="between wrap mt5">${btn('使用示例回答',`$('#answer').value=demoAnswers[${i}]`,'spark','text')}${btn('发送回答','answerIt()','send','primary')}</div>`}`
 side=`<h3>经验笔记</h3><p class="note">${esc(d.title)}　/　${esc(d.audience)}</p>`+stageNames.map((s,j)=>`<div class="excerpt"><b>${s}</b><p>${esc(d.answers[j]||'等待访谈')}</p></div>`).join('')
 }else if(n===1){
 body=way===2?`<h2>用三个问题提炼实操方法</h2>${dfield('task','具体的业务任务',2)}${dfield('how','操作步骤与关键判断',4)}${dfield('judge','学员应提交什么结果',2)}`:way===3?`<h2>选择参考材料</h2><p class="note">内置 PDF 提供基础大纲。可选一份课件，或导入本机 TXT / Markdown 讲义作为案例。</p>${can(2)?`<label class="field">复用课件</label>${pick('deck',['选择课件',...assetList().filter(a=>a.kind===0).map(a=>a.name)],0,"if(+this.value){draft.evidence=assetList().filter(a=>a.kind===0)[+this.value-1].body;keep();render()}")}`:''}<label class="field">导入文字讲义</label><input type="file" accept=".md,.txt" onchange="importTxt(this)">${dfield('evidence','本节补充材料',7)}`:`<h2>Agent 拟定的研发任务</h2><p class="desc">围绕「${esc(d.ask)}」，先复用 PDF 中的课程结构，再为重点课程编排实战任务和评分标准。</p>${dfield('goal','预期成果',3)}${dfield('focus','课堂实践任务',3)}`
 side=`<h3>大纲依据</h3><div class="agentline">${cover(proFirst())}<div><b>${title}</b><small>V6.0　内置 PDF</small></div></div><p class="desc">保留 8 个模块、23 门课程和分组选修关系。补充内容只写入指定课程的活动与教学资料。</p>${btn('查看原始大纲','pdfPage(4)','file','text')}`
 }else{
 body=`<h2>确认写入项目的内容</h2><p class="desc">${esc(d.title)}　${pill('新建草稿','indigo')}</p><div class="notice mt mb">保留 PDF 的 8 个模块、23 门课程。重点课将增加 1 场实践活动、1 份案例讲义和 1 份考核卷。原项目不受影响。</div>`+outline.map((g,j)=>`<details class="answer" ${j===outline.flatMap(g=>g.list)[d.target].g?'open':''}><summary>模块 ${num(j+1)}　${esc(g.title)}　${g.days} 天</summary>${g.list.map(c=>`<p class="sm mt5">${esc(c.title)} ${c.id===d.target?pill('重点课','indigo'):''}${c.option?pill(c.option===4?'四选一':'二选一'):''}</p>`).join('')}</details>`).join('')
 side=`<h3>应用到哪门课？</h3><label class="field">目标课程</label>${pick('tgt',outline.flatMap(g=>g.list.map(c=>c.title)),d.target,"draft.target=+this.value;keep();render()")}<div class="excerpt"><b>案例与任务</b><p class="pre">${esc(outcome())}</p></div><div class="excerpt"><b>考核要求</b><p>${esc(standard())}</p></div>`
 }
 side=agentTaskPicker(d)+side
 return head('Agent 制课','模拟生成，已保存至本地草稿。',btn('暂存并退出','go(0)','clock'))+bar+`<div class="wizard"><section class="panel pad">${body}<div class="end between wrap">${n>0?btn('上一步',`wstep(${n-1})`):'<small>按选题调整学习目标</small>'}${n===1&&way===1&&i<5?'':btn(['继续制课','预览生成方案','生成课程项目'][n],n===2?'createFromPlan()':'nextWizard()','spark','primary')}</div></section><section class="panel pad">${side}</section></div>`
}
function outcome(){let d=draft;return [d.focus||d.ask,d.way===1?d.answers.slice(0,4).join('\n'):d.way===3?d.evidence:d.way===2?[d.task,d.how].join('\n'):d.goal,agentTaskContext(d)].filter(Boolean).join('\n')}
function standard(){return draft.way===1?draft.answers[4]:draft.way===2?draft.judge:draft.goal}
async function importTxt(e){let f=e.files[0];if(f){draft.evidence=(await f.text()).slice(0,12000);keep();render()}}
function answerIt(){if(!val('answer'))return invalid('answer');draft.answers[interviewAt++]=val('answer');keep();render();$('#answer')?.focus()}
function wstep(n){draft.step=n;keep();render();window.scrollTo(0,0)}
function refine(){
 let s=stories[draft.i]
 modal('优化选题',`<p class="sm">从学员、场景、动作和证据四方面细化目标。可以先修改再采纳。</p>`+input('topic','调整后的实践任务',draft.ask+' 在真实业务样例中，比较成功与失败两种结果。',3)+input('criteria','考核方式',draft.audience+'应能独立完成「'+s[1]+'」对应的实操，提交可运行案例、测试记录及一份失败原因分析。',4),confirmBtn('采纳方案',`draft.ask=val('topic');draft.goal=val('criteria');keep();closeModal();render()`))
}
function nextWizard(){
 let d=draft
 if(!d.step){for(let k of ['title','ask','audience','goal'])if(!d[k].trim())return invalid('w'+k);d.focus=d.ask;d.target=d.homeTarget??stories[d.i][5]}
 if(d.step===1){
 for(let k of d.way===2?['task','how','judge']:d.way===3?['evidence']:d.way===0?['goal','focus']:[])if(!d[k]?.trim())return invalid('w'+k)
 if(d.way===1&&d.answers.length<5)return
 }
 wstep(d.step+1)
}
function createFromPlan(){
 if(!canDevelop())return deny();let d=draft,p=fresh().projs[0],target=d.target,u=p.units[target]
 Object.assign(p,{owner:accountId,name:d.title,goal:d.goal,audience:d.audience,story:d.i,id:state.projs.length,users:0,classes:0,rate:null,teachers:0,status:'研发中',hist:[],last:target,fb:[],issues:[],log:[],brief:copy(d)})
 let a=activities(u),s=outcome()
 a.splice(3,0,{name:'业务案例复现',type:'实战演练',duration:20,must:true,task:s,sco:[{name:'案例讲义',kind:7,parts:[{kind:2,name:'专家实践记录',body:s}]},{name:'迁移考核',kind:6,parts:[{kind:1,name:'独立实践',body:standard()+'\n\n参考答案\n以完整步骤、结果与证据评分。',score:100}]}]});u.activities=a
 state.projs.push(p);includeCreated(1,p.id);StudioHome.edited(p,target);storeWizard(null);note(actorName()+'通过'+ways[d.way][1]+'创建项目',p);openProject(p.id,target);toast('已生成 8 个模块，重点课已加入实战演练')
}


const types=['直播课程','视频','实战演练','练习','考试','讨论','作业','面授'],iconTypes=['ppt','play','target','pen','quiz','message','file','users']
function question(name,body,kind='简答题',diff='中',bank='智能体开发'){return {name,body,kind:1,qt:kind,diff,bank,src:'教研组',score:10}}
function seedData(){
 const questions=[
 question('向量检索的核心作用是什么？','A. 渲染页面　B. 召回语义相关片段　C. 训练大模型\n\n参考答案\nB。向量距离可用于寻找语义相关文本。','单选题','易'),
 question('切分越短效果一定越好。','判断对错，并说明原因。\n\n参考答案\n错。切分过短可能丢失上下文。','判断题','易'),
 question('如何区分召回错误与生成错误？','给出一组对照测试。\n\n参考答案\n先检查 Top K 中有无正确证据，再把标准证据直接给模型复测。','简答题','难'),
 question('LangGraph 中的边用来描述什么？','A. 模型成本　B. 节点的流转关系　C. 文档长度\n\n参考答案\nB','单选题','中'),
 question('Python 字典中的键可以重复吗？','同一字典中存在两个相等的键。判断正误。\n\n参考答案\n错。新的同键赋值会更新旧值。','判断题','易','Python 基础')]
 for(let a of state.lib)if(a.kind===1)Object.assign(a,{qt:'简答题',bank:a.name.includes('容器')?'Python 基础':'智能体开发',diff:'中',score:10})
 state.lib.push(...questions,{kind:8,name:'云岚到家 · 技术架构与功能结构',body:'对照功能域，找出网关和服务之间的调用关系。',src:'详细版大纲第 27 页'})
 state.lib.forEach((a,i)=>a.id='R'+(101+i))
 let parts=state.lib.filter(x=>x.kind>=2&&x.kind<=5)
 state.lib.filter(a=>a.kind===0).forEach((a,i)=>{a.parts=[copy(parts[0]),copy(parts.at(-1))];if(i)a.parts=[{kind:2,name:a.name+'讲义',body:a.body}]})
 state.lib.push({kind:6,name:'RAG 知识库实战测验',body:'检索与评估',parts:questions.slice(0,3),src:'教研组'},{kind:6,name:'Python 基础随堂考',body:'Python 语法',parts:state.lib.filter(a=>a.bank==='Python 基础'),src:'教研组'})
 state.lib.forEach((a,i)=>{ a.id??='R'+(101+i); if(a.parts)a.parts=copy(a.parts) })
}
function activities(u=unit()){
 if(u.activities)return u.activities
 const base=plan(u),parts=[{kind:2,name:u.title+'讲义',body:material(u,2)},{kind:5,name:'知识点路径图',body:material(u,5)}]
 return base.map(([name,duration,task],i)=>({name,type:['视频','直播课程','实战演练','练习'][i],duration,task,must:i!==0,sco:[[
 {kind:7,name:'引入视频脚本',parts:[{kind:4,name:'口播稿',body:material(u,4)}]},
 {kind:0,name:u.title+' 教学课件',body:material(u,0),parts},
 {kind:7,name:'实操任务单',parts:[{kind:2,name:'课堂指导',body:task}]},
 {kind:6,name:u.title+' 随堂练习卷',parts:[question(material(u,1).split('\n')[0],material(u,1).split('\n').slice(1).join('\n'))]}
 ][i]]}))
}
const scoType=k=>k===6?'试卷':k===0?'课件':'讲义',isBank=(a,k)=>k===4?[2,3,4,5,8,9].includes(a.kind):a.kind===({2:0,3:1,8:6}[k]),countScore=a=>a.parts.reduce((n,x)=>n+Number(x.score||10),0)
function changeA(i,fn,msg){if(!canedit('activities')&&!canedit('docs'))return deny();let u=unit(),a=activities(u);fn(a,a[i]);u.activities=a;commit(msg)}
function activityHTML(){let a=activities(),editable=canedit()
 return `<div class="between mt wrap"><h3>课堂活动　${pill(a.length+' 项 · '+a.reduce((n,x)=>n+x.duration,0)+' 分钟')}</h3>${editable?`<div class="row wrap">${btn('Agent 编排','agent(1)','spark','text')}${btn('添加活动','editAct(-1)','plus','btn compact')}</div>`:''}</div><div class="stack mt">${a.map((x,i)=>`<div class="blank"><div class="between wrap"><div class="row wrap"><span class="icon indigo">${I(iconTypes[types.indexOf(x.type)])}</span><h3>${num(i+1)}　${esc(x.name)}</h3>${pill(x.type,'indigo')}${pill(x.must?'必修':'选修')}<small>${x.duration} 分钟</small></div>${editable?`<div class="row">${i>0?btn('上移',`moveA(${i},-1)`,'','text compact'):''}${i<a.length-1?btn('下移',`moveA(${i},1)`,'','text compact'):''}${ic('pen','编辑活动',`editAct(${i})`)}</div>`:''}</div><p class="desc pre">${esc(x.task)}</p>${can('docs')?`<div class="between mt"><small>教学资料 SCO　${x.sco.length}</small>${canedit('docs')?btn('挂载资料',`mountSCO(${i})`,'plus','text'):''}</div>${x.sco.map((s,j)=>`<div class="between line"><button class="hot" onclick="showSCO(${i},${j})">${pill(scoType(s.kind),s.kind===6?'purple':'orange')}<span class="grow">${esc(s.name)}</span><small>${s.parts.length} ${s.kind===6?'题':'份素材'}</small>${I('chev',14)}</button>${canedit('docs')?ic('x','解除挂载',`changeA(${i},(a,x)=>x.sco.splice(${j},1),'已解除挂载')`):''}</div>`).join('')}`:''}</div>`).join('')}</div>`
}
function editAct(i){let x=activities()[i]||{name:'',task:'',duration:10,type:types[0],must:true};modal('设计课堂活动',input('at','活动名称',x.name)+`<div class="spread"><div><label class="field">活动形式</label>${pick('ak',types,types.indexOf(x.type))}</div><div>${input('ad','时长（分钟）',x.duration)}</div></div><label class="field">学习要求</label>${pick('am',['必修','选修'],x.must?0:1)}`+input('ac','活动任务',x.task,4),((i>=0&&activities().length>1)?btn('删除活动',`removeAct(${i})`,'trash'):'')+confirmBtn('保存',`storeAct(${i})`))}
function storeAct(i){for(let k of ['at','ad','ac'])if(!val(k))return invalid(k);if(!/^[1-9]\d{0,2}$/.test(val('ad')))return invalid('ad')
changeA(i,(a,x)=>{let d={name:val('at'),type:types[val('ak')],duration:+val('ad'),must:val('am')==='0',task:val('ac'),sco:x?.sco||[]};if(i<0)a.push(d);else a[i]=d},'已保存活动')}
function removeAct(i){modal('删除课堂活动？','该活动及其资料副本将从当前版本移除，不影响资源中心。',confirmBtn('确认删除',`changeA(${i},a=>a.splice(${i},1),'移除活动')`))}
function moveA(i,d){changeA(i,a=>{[a[i],a[i+d]]=[a[i+d],a[i]]},'顺序已调整')}
function scoDetail(s){
return `<div class="between mb">${pill(scoType(s.kind),'indigo')}<small>${s.kind===6?s.parts.length+' 题　'+countScore(s)+' 分':s.parts.length+' 份教学素材'}</small></div>${s.body?`<div class="pre mb">${esc(s.body)}</div>`:''}${s.parts.map((t,i)=>`<details class="blank mt5"><summary>${i+1}. ${esc(t.name)}　${t.kind===1?pill((t.score||10)+' 分','purple'):pill(slides[t.kind])}</summary>${leafHTML(t)}</details>`).join('')}`}
function leafHTML(t){if(t.kind>=8)return displayMedia(t)+`<p class="pre">${esc(t.body)}</p>`;return t.kind===5&&t.body.includes(' → ')?diagram(t.body):`<p class="pre sm mt">${esc(t.body)}</p>`}
function showSCO(i,j){if(!can('docs'))return deny();let s=activities()[i].sco[j];modal(s.name,scoDetail(s),btn('关闭','closeModal()')+(can(resourcePage(s),'create')&&s.kind!==7?btn('存入公共库',`useSCO(${i},${j})`):'')+(canedit('docs')?btn('编辑资料副本',`compose(${s.kind},-1,'',${i},${j})`,'pen','primary'):''),670)}
function mountSCO(i){if(!canedit('docs'))return deny()
 modal('挂载教学资料',`<p class="note">目标活动　${esc(activities()[i].name)}。复制当前版本，资源库之后的改动不影响备课。</p><div class="row mt">${can(4)?btn('新建课件',`compose(0,-1,'',${i})`,'plus'):''}${can(3)?btn('智能组卷',`compose(6,-1,'',${i})`,'spark','gentle'):''}${can(4)?btn('组合讲义',`compose(7,-1,'',${i})`,'file'):''}</div>`+state.lib.map((x,j)=>permittedAsset(x)&&[0,6].includes(x.kind)?`<button class="hot" onclick="mountFrom(${i},${j})">${pill(scoType(x.kind),'indigo')}<span class="grow">${esc(x.name)}</span>${I('plus')}</button>`:'').join('')+(!can(3)&&!can(4)&&!assetList().some(x=>[0,6].includes(x.kind))?empty('当前角色没有可挂载的公共资料，请联系管理员。'):''),'',640)}
function mountFrom(i,j){if(!canedit('docs')||!permittedAsset(state.lib[j]))return deny();changeA(i,(a,x)=>x.sco.push(copy(state.lib[j])),'资料已挂载')}
let comp,bankFilter='全部',tier='全部',resSearch=''
function compose(k,j=-1,prompt='',ai=-1,si=-1){if(ai>=0?!canedit('docs'):!canWriteAsset(k===6?8:2,j))return deny()
 let s=si>=0?activities()[ai].sco[si]:j>=0?state.lib[j]:null
 comp={k,j,ai,si,selection:copy(s?.parts||[]),name:s?.name||(ai>=0?unit().title+' ':'')+scoType(k),body:s?.body||'',request:prompt}
 if(prompt)autoPick();else drawCompose()
}
function drawCompose(){
 let c=comp,exam=c.k===6,choices=assetList().filter(x=>exam?x.kind===1:[2,3,4,5,8,9].includes(x.kind))
 modal((c.j>=0||c.si>=0?'编辑':'新建')+scoType(c.k),`<input aria-label="资料名称" id="compName" value="${esc(c.name)}" oninput="comp.name=this.value"><label class="field">${exam?'组卷要求，可输入考点、难度、题量':'教学目标或关键词'}</label><div class="row"><input aria-label="AI 组卷要求" id="demand" value="${esc(c.request)}" oninput="comp.request=this.value" placeholder="${exam?'例如 RAG 检索，3 道题':'例如 RAG 检索'}">${btn(exam?'Agent 组卷':'Agent 配素材','autoPick()','spark','gentle')}</div>${c.reason?`<div class="note">${esc(c.reason)}</div>`:''}<div class="spread mt"><div><h3>${exam?'题库':'素材库'}</h3><div class="basket">${!choices.length?empty('暂无可用'+(exam?'试题':'素材')+'，请检查数据范围或联系管理员。'):choices.map(t=>`<button class="hot" onclick="addPiece('${t.id}')"><span class="grow">${esc(t.name)}<small>${esc(exam?t.qt+'　'+t.diff+'　'+t.bank:slides[t.kind])}</small></span>${I(c.selection.some(x=>x.id===t.id)?'check':'plus',15)}</button>`).join('')}</div></div><div><h3>已选 ${c.selection.length} 项 ${exam?'　'+countScore({parts:c.selection})+' 分':''}</h3><div class="basket">${c.selection.map((x,i)=>`<div class="line"><div class="between mt5"><button class="link" onclick="showPart(${i})">${i+1}. ${esc(x.name)}</button>${ic('x','移除',`comp.selection.splice(${i},1);drawCompose()`)}</div><div class="row sm">${i?btn('上移',`pieceUp(${i})`,'','text'):''}${exam?`<button class="text" onclick="scorePart(${i})">${x.score||10} 分 ${I('pen',13)}</button>`:''}</div></div>`).join('')||empty(exam?'选择试题或让 Agent 组卷':'选择要引用的素材')}</div></div></div>${input('compBody',exam?'试卷说明':'讲授内容（空行分隔课件页）',c.body,3).replace('id="compBody"','id="compBody" oninput="comp.body=this.value"')}`,confirmBtn(c.ai>=0?'保存并挂载':'保存到资源中心','saveComp()'),805)
}
function showPart(i){let x=comp.selection[i];modal(x.name,leafHTML(x),btn('返回编排','drawCompose()'))}
function pieceUp(i){let a=comp.selection;a.splice(i-1,0,a.splice(i,1)[0]);drawCompose()}
function scorePart(i){modal('设置分值',input('num','分数（1–100）',comp.selection[i].score||10),btn('取消','drawCompose()')+btn('确定',`if(/^[1-9][0-9]?$|^100$/.test(val('num'))){comp.selection[${i}].score=+val('num');drawCompose()}else invalid('num')`,'','primary'))}
function addPiece(id){if(!assetList().some(t=>t.id===id))return deny();let c=comp,j=c.selection.findIndex(x=>x.id===id);if(j>=0)c.selection.splice(j,1);else c.selection.push(copy(assetList().find(x=>x.id===id)));drawCompose()}
function autoPick(){let c=comp,req=c.request||c.name,n=+req.match(/(\d+)\s*(?:道|题|个|份)/)?.[1]||3,key=req.match(/Python|RAG|Coze|LangGraph|检索|切分|智能体|向量/i)?.[0]?.toLowerCase(),d=req.includes('简单')?'易':req.includes('困难')?'难':req.includes('中等')?'中':'',pool=assetList().filter(x=>c.k===6?x.kind===1&&(!d||x.diff===d):[2,3,4,5,8,9].includes(x.kind))
 let hits=pool.filter(t=>!key||(t.name+t.body).toLowerCase().includes(key)||key==='rag'&&/检索|向量|切分/.test(t.name));c.selection=copy(hits.slice(0,n));c.reason=`按${key||'当前资源'}${d?' · 难度'+d:''}匹配，建议 ${c.selection.length} 项。${hits.length<n?'匹配不足，请手动补充。':''}确认后才写入。`
 if(!c.name||['试卷','课件'].includes(c.name))c.name=(key||'课堂')+' · '+scoType(c.k)
 drawCompose()}
function newId(){return 'R'+Date.now().toString(36)}
function saveComp(){
 let c=comp;if(c.ai>=0?!canedit('docs'):!canWriteAsset(c.k===6?8:2,c.j))return deny();if(!c.name.trim())return invalid('compName')
 if(!c.selection.length){c.reason='请选择至少一份素材或试题。';return drawCompose()}
 let s={id:c.j<0?newId():state.lib[c.j].id,kind:c.k,name:c.name,body:c.body,parts:c.selection,src:actorName(),owner:c.j<0?accountId:state.lib[c.j].owner}
 if(c.ai>=0)return changeA(c.ai,(a,x)=>{if(c.si>=0)x.sco[c.si]=s;else x.sco.push(s)},'已保存教学资料')
 if(c.j<0){state.lib.unshift(s);includeCreated(resourcePage(s),s.id)}else state.lib[c.j]=s
 save();go(c.k===6?8:2);toast('保存成功')
}


function library(){
 let t=page===8?'试卷':labs[page-2],bank=page===3
 return head(menus[page],bank?'管理可复用的试题。选择考点后可以组合为试卷。':page===8?'从题库选题、配置分值，将试卷挂载到练习或考试活动。':page===2?'使用图片、视频、文字和脚本制作课件，课堂活动引用独立副本。':'可复用于多份课件和讲义的原始教学素材。',(bank&&canMakePaper()?btn('智能组卷','compose(6)','spark','gentle'):'')+(can(page,'create')?btn('新建'+t,'resource(-1)','plus','primary'):''))+`<section class="panel"><div class="row wrap inset mb"><input type="search" style="max-width:300px" aria-label="查找资源" placeholder="搜索${t}" oninput="filter=this.value;$('#library').innerHTML=resources()">${bank?`<select id="bank" aria-label="分类" onchange="$('#library').innerHTML=resources()"><option value="">全部题库</option>${[...new Set(assetList().filter(a=>a.kind===1).map(a=>a.bank))].map(x=>`<option>${esc(x)}</option>`).join('')}</select><select id="tier" aria-label="难度" onchange="$('#library').innerHTML=resources()"><option value="">全部难度</option><option>易</option><option>中</option><option>难</option></select>`:''}<small>点击名称预览内容</small></div><div id="library" class="table">${resources()}</div></section>`}
function resources(){
 let t=page===3,has=page===8||page===2
 return `<table><thead><tr><th>名称</th><th>${t?'题库':'分类'}</th>${t?'<th>题型</th><th>难度</th>':''}${has?'<th>组成</th>':''}<th>来源</th><th>操作</th></tr></thead><tbody>`+(state.lib.map((a,i)=>isBank(a,page)&&permittedAsset(a)&&(a.name+a.body+(a.bank||'')).toLowerCase().includes(filter.toLowerCase())&&(!t||(!$('#bank')?.value||a.bank===$('#bank').value)&&(!$('#tier')?.value||a.diff===$('#tier').value))?`<tr class="click" onclick="resource(${i},true)"><td><button class="link"><b>${esc(a.name)}</b></button></td><td>${pill(t?esc(a.bank):slides[a.kind],'indigo')}</td>${t?`<td>${esc(a.qt)}</td><td>${a.diff}</td>`:''}${has?`<td>${page===8?a.parts.length+' 题 · '+countScore(a)+' 分':a.parts.length+' 份素材'}</td>`:''}<td>${esc(a.src)}</td><td>${can(page,'edit')?btn('编辑',`event.stopPropagation();resource(${i})`,'pen','text'):btn('预览',`event.stopPropagation();resource(${i},true)`,'eye','text')}</td></tr>`:'').join('')||'<tr><td colspan="6"><div class="empty">没有匹配的内容</div></td></tr>')+'</tbody></table>'
}
const qTypes=['单选题','多选题','判断题','简答题','填空题']
function resource(i,read=false){if(!resourcePages.includes(page)||!can(page)||(i<0?!can(page,'create'):!permittedAsset(state.lib[i])||resourcePage(state.lib[i])!==page))return deny()
 let a=i>=0?state.lib[i]:{name:'',body:'',kind:page===8?6:page-2,bank:'智能体开发',qt:'简答题',diff:'中'},k=a.kind
 if(i>=0&&(read||!can(page,'edit')))return modal(a.name,[0,6].includes(k)?scoDetail(a):leafHTML(a),btn('关闭','closeModal()')+(can(page,'edit')?btn('编辑',`resource(${i})`,'pen','primary'):''),660)
 if([0,6].includes(k))return compose(k,i)

 modal(k===1?(i<0?'新建试题':'编辑试题'):i<0?'新建素材':'编辑素材',input('name',k===1?'试题名称或题干':'名称',a.name)+(k===1?input('qb','题库名称（输入新名称即可分类）',a.bank)+`<div class="spread"><div><label class="field">题型</label>${pick('qt',qTypes,qTypes.indexOf(a.qt))}</div><div><label class="field">难度</label>${pick('qd',['易','中','难'],['易','中','难'].indexOf(a.diff))}</div></div>`:`<label class="field">素材类型</label>${pick('subkind',mediaTypes.map(k=>slides[k]),mediaTypes.indexOf(k),'mediaToggle()')}<div id="mediaFile" hidden><label class="field">选择文件${k>=8?'（留空保留原文件）':''}</label><input type="file" id="fileIn" onchange="this.setCustomValidity('');if(this.files[0]&&!val('name'))$('#name').value=this.files[0].name"><small>文件仅保存在本机浏览器，支持 JPG、PNG、WebP、GIF 或 MP4、WebM。</small></div>`)+input('body',a.kind===1?'选项、参考答案与解析':'正文或分镜脚本',a.body,6).replace('for="body"','id="descLabel" for="body"'),confirmBtn('保存到资源中心',`saveRes(${i})`),620)
 if(k!==1)mediaToggle()
}

const mediaTypes=[2,3,4,5,8,9]
function mediaToggle(){
 let k=mediaTypes[val('subkind')],file=$('#fileIn')
 file.accept=k===8?'image/png,image/jpeg,image/webp,image/gif':'video/mp4,video/webm'
 file.value='';$('#mediaFile').hidden=k<8
 $('#descLabel').textContent=k>7?'图片或视频说明（选填）':'正文或分镜脚本'
}
function mediaStore(action,key,data){return new Promise((resolve,reject)=>{
 let r=indexedDB.open('yanke-studio-itcast-media',1)
 r.onupgradeneeded=()=>r.result.createObjectStore('media')
 r.onerror=()=>reject(r.error)
 r.onsuccess=()=>{
 let db=r.result,t=db.transaction('media',action==='get'?'readonly':'readwrite'),s=t.objectStore('media')
 let req=action==='put'?s.put(data,key):action==='get'?s.get(key):s.clear()
 t.onerror=()=>reject(t.error);t.onabort=()=>reject(t.error)
 t.oncomplete=()=>{db.close();resolve(req.result)}
 }
})}
let mediaUrls=[]
function clearMedia(){mediaUrls.forEach(v=>URL.revokeObjectURL(v));mediaUrls=[]}
function displayMedia(a){
 let tag=a.kind===8?'img':'video'
 return `<${tag} ${tag==='video'?'controls playsinline preload="metadata"':`alt="${esc(a.name)}"`} ${a.file?`data-file="${esc(a.file)}"`:`src="${pageURL(27)}"`} style="display:block;max-width:100%;width:auto;max-height:55vh;margin:14px auto;border-radius:8px">${tag==='video'?'</video>':''}`
}
function connectMedia(){
 document.querySelectorAll('#modal [data-file]').forEach(async el=>{
 try{let f=await mediaStore('get',el.dataset.file);if(!el.isConnected||!$('#modal').open)return
 let url=URL.createObjectURL(f);mediaUrls.push(url);el.src=url
 }catch{el.replaceWith('未找到本地文件，请重新选择素材。')}
 })
}
async function saveRes(i){if(![3,4].includes(page)||!canWriteAsset(page,i))return deny()
 let k=page===4?mediaTypes[val('subkind')]:1
 for(let key of k===1?['name','qb','body']:k>=8?['name']:['name','body'])if(!val(key))return invalid(key)
 let a={name:val('name'),body:val('body'),src:actorName(),owner:i<0?accountId:state.lib[i].owner,id:i>=0?state.lib[i].id:newId(),kind:k}
 if(k===1)Object.assign(a,{bank:val('qb'),qt:qTypes[val('qt')],diff:['易','中','难'][val('qd')],score:10})
 if(k>=8){
 let old=state.lib[i],input=$('#fileIn'),f=input.files[0]
 if(!f){
 if(!old||old.kind!==k){input.required=true;input.reportValidity();return}
 a.file=old.file
 }else{
 if(!(k===8?/^image\/(png|jpeg|webp|gif)$/:/^video\/(mp4|webm)$/).test(f.type)){input.setCustomValidity('请选择当前类型支持的文件');input.reportValidity();return}
 a.file=newId()
 try{await mediaStore('put',a.file,f)}catch{input.setCustomValidity('本地文件未存入浏览器，请检查存储权限或剩余空间');input.reportValidity();return}
 if(!input.isConnected||!$('#modal').open)return
 }
 }
 if(i<0){state.lib.unshift(a);includeCreated(page,a.id)}else state.lib[i]=a;save();go(page);toast('资源已保存')
}
function makeLesson(u,practical){let a=activities(u),p=plan(u,practical)
 return p.map(([name,duration,task],i)=>({...a[i],name,duration,task})).concat(a.slice(4))}
function syncLesson(u,f){let base=activities(u);u.activities=base.length>=4?makeLesson(u,f):activities({...u,activities:undefined});if(base.length<4)u.activities=makeLesson(u,f)}
function aiResource(k){let a=activities(),s={kind:k===1?6:k===0?0:7,name:unit().title+' · '+slides[k],body:k===0?val('preview'):'',parts:[k===1?question(unit().title+' 随堂测验',val('preview')):{name:slides[k],kind:k===0?2:k,body:val('preview')}]}
 let j=a.findIndex(x=>k===1?['考试','练习'].includes(x.type):x.type==='直播课程');a[Math.max(0,j)].sco.push(s);unit().activities=a}
function materialHub(){let a=activities()
 return CourseDesign.materials()+`<div class="notice mt">每项课堂活动挂载教学资料（SCO）。试卷由试题组成，课件和讲义由文字、图片、视频等素材组成。编辑副本不会改动公共库。</div>`+a.map((x,i)=>`<div class="between mt mb"><h3>${num(i+1)}　${esc(x.name)}　${pill(x.type)}</h3>${canedit()?btn('组装资料',`mountSCO(${i})`,'plus','text'):''}</div><div class="spread">`+x.sco.map((s,j)=>`<button class="blank asset" onclick="showSCO(${i},${j})">${badge(s.kind===6?1:s.kind===0?0:2)}<span class="grow">${esc(s.name)}<small>${scoType(s.kind)}　${s.parts.length} ${s.kind===6?'题':'份素材'}</small></span>${I('chev',14)}</button>`).join('')+'</div>').join('')}
function addToLibrary(s){let a=copy(s);a.id=newId();a.src=actorName();a.owner=accountId;includeCreated(resourcePage(a),a.id);state.lib.unshift(a)}
function useSCO(i,j){if(!can('docs')||!can(resourcePage(activities()[i].sco[j]),'create'))return deny();addToLibrary(activities()[i].sco[j]);save();closeModal();toast('已存入公共库')}
function lessonSlide(u){
 let out=[]
 for(let a of activities(u)){
 out.push(a.type+' · '+a.name+'\n'+a.task)
 for(let s of a.sco){
 if(s.kind===0&&s.body)out.push(...s.body.split(/\n\n+/))
 for(let x of s.parts){if(x.kind>=8){out.push(x);continue}out.push(x.name+'\n'+x.body.split('参考答案')[0]);if(x.kind===1&&x.body.includes('参考答案'))out.push('参考答案\n'+x.body.split('参考答案').at(-1))}
 }
 }
 return out
}
function showBriefExtra(p){return p.brief?`<h3 class="mt">制课方式　${ways[p.brief.way][1]}</h3><div class="pre sm">${esc(p.brief.ask)}\n${esc(p.brief.answers.join('\n')||p.brief.evidence||p.brief.how)}</div>`:''}

initPermissions()
if(new URLSearchParams(location.search).get('demo')==='new'&&roleById(0)?.members.includes(4))setRole(0,4)
function routeDraft(){
  if(CourseDesign.route()||IntroStudio.route()||SlideStudio.route())return true
  if(page===15||page===16)go(0)
  return false
}
if(location.hash==='#permissions'&&can(5))page=5
if(!routeDraft())render()
window.addEventListener('popstate',routeDraft)
window.addEventListener('hashchange',()=>{if(location.hash==='#permissions'&&can(5))go(5)})




function chooseAudit(){
 let projects=permittedProjects().filter(p=>locked(p)&&!CoursePlan.pending(p))
 modal('Agent 预检',projects.map(p=>`<button class="hot" onclick="openProject(${p.id},${p.last},3,false);auditCourse()">${cover(p)}<span class="grow">${esc(p.name)}<small>${v(p.ver)} · ${p.units.length} 门课程</small></span>${status(p)}${I('chev')}</button>`).join('')||empty('暂无待评审项目'))
}
function auditCourse(){if(CoursePlan.pending(pro())||MaterialStudio.pending(pro()))return deny();if(!can('review','audit')||!canAccessProject(pro()))return deny()
 let p=pro(),flags=[],acts=0,sco=0,questions=0
 p.units.forEach((u,i)=>{
 let a=activities(u),t=a.reduce((n,x)=>n+x.duration,0)
 acts+=a.length
 if(t>90)flags.push([i,1,`活动时长合计 ${t} 分钟，建议确认是否拆分授课。`])
 if(!a.some(x=>['练习','考试','实战演练'].includes(x.type)))flags.push([i,1,'未找到练习、考试或实战演练，需确认如何验收学习结果。'])
 a.forEach(x=>{
 let label=x.name+' · '
 sco+=x.sco.length
 if(!x.sco.length)flags.push([i,2,label+'没有挂载教学资料。'])
 else if(['练习','考试'].includes(x.type)&&!x.sco.some(s=>s.kind===6))flags.push([i,2,label+'未挂载试卷，请核对活动形式。'])
 x.sco.filter(s=>s.kind===6).forEach(s=>{
 questions+=s.parts.length
 if(s.parts.some(t=>!t.body.includes('参考答案')))flags.push([i,2,label+s.name+' 有题目未标注「参考答案」，请核对解析或评分标准。'])
 })
 })
 })
 p.issues.forEach(x=>{if(!x.done)flags.push([x.i,3,(x.reply?'待确认回复 · ':'未解决 · ')+x.text])})
 let h=hist(p)
 let delta=h?p.units.flatMap((u,i)=>{let ds=diff(h.units[i],u);return ds.length?[`<button class="hot" onclick="inspectAt(${i},${ds.includes('activities')?1:0})"><span class="grow">${esc(u.title)}<small>${ds.map(k=>propLabels[k]).join('、')}</small></span>${I('chev')}</button>`]:[]}):[]
 modal('Agent 预检报告',`<h3>${esc(p.name)}　${v(p.ver)}</h3><div class="notice mt">${p.units.length} 门课程　${acts} 项课堂活动　${sco} 份教学资料　${questions} 道试题</div><h3 class="mt">需人工确认　${flags.length} 项</h3>${flags.map(([i,j,text])=>`<button class="hot" onclick="inspectAt(${i},${j})"><span class="grow">${esc(p.units[i].title)}<small>${esc(text)}</small></span>${I('chev')}</button>`).join('')||'<p class="note">未发现资料缺失、测评配置或时长方面的明显问题。</p>'}${h?`<h3 class="mt">与基础版 ${v(h.ver)} 相比　${delta.length} 门课程有变化</h3>${delta.join('')}`:''}<p class="note">演示规则检查活动时长、资料挂载、测评和未解决意见。技术准确性、案例可复现性与是否发布由质评老师判断。</p>`,btn('返回项目','closeModal()')+(h&&can(1,'versions')&&can('activities')&&can('docs')&&can('outline')?btn('对比上版',`compareVer(${p.hist.length-1})`,'swap','primary'):''),670)
}
function inspectAt(i,k){closeModal();if(!allowedSteps().includes(k))return deny();step=k;selectUnit(i);document.querySelector('.unit.active')?.scrollIntoView({block:'nearest'})}
function proposeFix(j){
 let x=pro().issues[j],u=pro().units[x.i],a=activities(u),rag=u.title==='RAG'&&/检索|召回/.test(x.text)
 let task=rag?'固定同一个问题，对比两组文档切分长度，记录两次 Top 3 召回片段和应当命中的原文。判断问题出在切分、索引还是生成，并提交证据和一次修复后的复测结果。':`针对评审意见「${x.text}」，完成一轮 ${u.title} 对照练习。使用${u.pts.slice(0,2).join('和')}，对照预期输出检查结果，提交操作记录与改进建议。`
 modal('Agent 整改建议',`<div class="notice">${esc(u.title)}　·　${esc(x.text)}</div><p class="note">建议在课程末尾追加一项 10 分钟实战和一份任务单。采纳后仍需回复评审意见。</p>`+input('fixName','实战名称',rag?'RAG 检索失败排查':'对照验证练习')+input('fixTask','任务与提交要求',task,5),confirmBtn('采纳并查看活动',`applyFix(${j})`))
}
function applyFix(j){if(!mayRespond()||!canedit('activities')||!canedit('docs'))return deny()
 let x=pro().issues[j],u=pro().units[x.i],a=activities(u)
 if(!val('fixName')||!val('fixTask'))return invalid(val('fixName')?'fixTask':'fixName')
 let name=val('fixName'),task=val('fixTask')
 a.push({name,duration:10,type:'实战演练',must:true,task,sco:[{kind:7,name:name+'任务单',parts:[{kind:2,name:'任务与验收要求',body:task}]}]})
 u.activities=a;x.fix='已新增「'+name+'」实战与任务单。'+task;idx=x.i;expanded.add(ref().g);step=1;commit('采纳整改建议')
 document.querySelector('#unitPane .stack')?.lastElementChild?.scrollIntoView({block:'center'})
}


function pageURL(n){return 'resources/pages/p-'+num(n)+'.jpg'}


