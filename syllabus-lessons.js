// The outline is saved before any lesson is designed. Each completed lesson is
// independently resumable. Point indices are local to the parent chapter.
const OutlineLessons=(()=>{
  const engine=OutlineEngine
  const modes=['概念讲解','示范与实操','综合实训','成果讲评']
  const total=list=>list.reduce((n,x)=>n+x.mins,0)
  const entries=s=>s.chapters.flatMap((c,i)=>c.lessons.map((l,j)=>({c,i,l,j})))
  const next=s=>entries(s).find(x=>!x.l.design)
  const ready=c=>c.lessons?.length>0&&c.lessons.every(l=>l.design)
  const points=(c,l)=>l.ids.map(id=>c.points[id])
  const all=c=>c.points.map((_,i)=>i)
  const trim=str=>str.replace(/[，。；\s]+$/,'')
  function seed(c){
    if(c.lessons?.length)return
    if(!c.points.length)c.points=[
      {name:c.title+'的关键概念',kind:'知识',difficulty:1,target:1,score:0,probe:'举例说明「'+c.title+'」的关键概念。'},
      {name:'完成'+c.title+'任务',kind:'技能',difficulty:1,target:1,score:0,probe:c.goal}
    ]
    const ids=all(c),skill=c.points.find(p=>p.kind==='技能')
    let list=ids.map(i=>{
      const p=c.points[i],practice=p.kind==='技能'
      return {title:p.name,ids:[i],mode:practice?1:0,weight:(practice?3:2)+(p.difficulty??1)}
    })
    if(c.mins<40||c.mins<list.length)list=[{title:skill?.name||c.title,ids,mode:skill?1:0}]
    if(c.mins>=180&&skill)list.push({title:trim(c.goal),ids,mode:2,weight:4})
    if(c.mins>=270&&skill)list.push({title:c.title+'案例讲评',ids,mode:3,weight:2})
    engine.allocate(list,c.mins)
    c.lessons=list
  }
  function distribute(s,minutes){
    const lessons=entries(s)
    if(lessons.length>minutes)return false
    engine.weigh(s.chapters)
    for(const c of s.chapters){
      const weights=c.lessons.map(l=>[2,3,4,2][l.mode]+Math.max(0,...points(c,l).map(p=>p.difficulty??1)))
      const sum=weights.reduce((n,w)=>n+w,0)
      c.lessons.forEach((l,i)=>{l.weight=c.weight*weights[i]/sum})
    }
    engine.allocate(lessons.map(x=>x.l),minutes)
    for(const c of s.chapters)c.mins=total(c.lessons)
    return true
  }
  function reset(s){
    for(const c of s.chapters){
      seed(c)
      for(const l of c.lessons){delete l.design;delete l.edited}
    }
    s.designMode=false;s.selected=null;s.confirmed=false
  }
  function removeLesson(c,j){
    const [removed]=c.lessons.splice(j,1)
    // Keep every agreed teaching point represented after a lesson is removed.
    for(const id of removed.ids)if(!c.lessons.some(l=>l.ids.includes(id)))
      c.lessons[Math.min(j,c.lessons.length-1)].ids.push(id)
    c.mins=total(c.lessons)
  }
  function overview(c){
    const k=c.points.find(p=>p.kind==='知识'),skill=c.points.find(p=>p.kind==='技能')
    const challenge=c.points.find(p=>p.difficulty===2)
    const summary=k&&skill?'本章把「'+k.name+'」用到「'+skill.name+'」中，帮助学员把概念和实际操作联系起来。':'本章围绕「'+c.title+'」展开。'
    return summary+(challenge?'「'+challenge.name+'」难度较高，建议把关键判断拆开示范，留出纠错时间。':'')
  }
  function compose(c,l){
    const list=points(c,l),k=list.find(p=>p.kind==='知识'),skill=list.find(p=>p.kind==='技能')
    const lead=(l.mode===0?k:skill)||list[0]
    const task=trim(skill?.probe||c.goal)
    const probe=lead.probe||(lead.kind==='技能'?c.goal:'请举例解释「'+lead.name+'」。')
    const test={label:'测',title:'起点检查',task:lead.kind==='技能'?'请学员先试一次，记录在哪一步需要提示。'+probe:probe,
      why:'先看学员能独立完成哪一步，再决定示范的详略。',weight:1}
    const learn={label:'学',title:lead.kind==='技能'?'操作示范':'概念辨析',task:lead.teach,
      why:lead.difficulty===2?'把容易出错的判断单独示范，减少同时处理的信息。':'用可观察的例子说明关键条件，为后续应用做准备。',weight:3}
    if(lead.kind==='技能'&&k)learn.task='结合「'+k.name+'」说明操作依据。'+learn.task
    if(lead.name==='发送查询请求'){
      test.task='给出一个订单编号，请学员选出查询方法，写下预期返回的字段。'
      test.why='先分辨学员是不了解请求格式，还是不会使用调试工具。'
      learn.why='把输入的订单编号和输出的记录对照起来，方便学员排查参数错误。'
    }
    if(lead.name==='HTTP 方法与状态码')learn.why='保持请求方法不变，只换订单编号，让学员区分请求动作与响应结果。'
    const practice={label:'练',title:lead.kind==='技能'?'动手操作':'案例辨析',task:lead.train,
      why:lead.kind==='技能'?'通过操作记录和实际输出判断学员能否完成任务。':'换一个例子，检查学员能否辨别适用条件。',weight:lead.kind==='技能'?5:3}
    const assess={label:'评',title:'达标检查',task:lead.check,
      why:'按本节的结课要求检查结果，给出一条可执行的改进意见。',weight:2}
    if(lead.name==='发送查询请求'){
      practice.why='同时跑通成功和失败两条路径，检验学员能否依据返回内容判断查询结果。'
      assess.why='用新的订单编号检查学员能否独立复现，并说清两次结果的差异。'
    }
    let blocks
    if(l.mode===0){
      blocks=!lead.score?[learn,practice,assess]:[test,learn,assess]
    }else if(l.mode===1){
      blocks=lead.score===2?[practice,assess]:[test,learn,practice,assess]
    }else if(l.mode===2){
      blocks=[
        {label:'练',title:'独立实训',task:'完成「'+l.title+'」。'+(task===l.title?'':'任务要求是'+task+'。')+'保留输入、操作记录和实际结果。',why:'让学员独立串联本章要点，暴露单项练习中不易发现的问题。',weight:6},
        {label:'练',title:'变式挑战',task:'更换一个输入条件或加入异常情况，先预测结果，再实际验证。'+(k?'用「'+k.name+'」解释差异。':''),why:'检验学员能否把原有做法迁移到新情境。',weight:3},
        {...assess,title:'提交与验收'}]
    }else{
      blocks=[
        {label:'评',title:'对照作品',task:'展示两份「'+lead.name+'」的操作记录，依据以下标准标出差异。'+lead.check,why:'让学员从真实成果中识别质量差异。',weight:3},
        {label:'学',title:'复盘关键判断',task:'从结果倒推第一个出现偏差的位置。'+(k?k.teach:lead.teach),why:'把反馈落到具体判断和操作上。',weight:3},
        {label:'练',title:'修正与复验',task:'根据反馈修正一处问题，再次完成「'+task+'」，对比两次结果。',why:'用第二次输出确认问题已经解决。',weight:4}]
    }
    if(l.mins<blocks.length)blocks=l.mins===1?[l.mode===0?learn:practice]:[l.mode===0?learn:practice,assess]
    engine.allocate(blocks,l.mins)
    return blocks
  }
  function design(c,l,f){
    for(const id of l.ids){
      const p=c.points[id]
      if(!p.teach)c.points[id]=engine.plannedPoint(p,f)
    }
    l.design=compose(c,l)
  }
  function valid(s){
    return s.chapters.length>0&&s.chapters.every(c=>ready(c)&&total(c.lessons)===c.mins&&
      c.lessons.every(l=>l.ids.length&&l.design.length&&total(l.design)===l.mins&&l.ids.every(id=>c.points[id]?.teach)))
  }
  const text=l=>l.design.map(x=>x.label+' · '+x.title+'（'+x.mins+' 分钟）　'+x.task+'\n设计思路　'+x.why).join('\n')
  return {modes,total,entries,next,ready,points,all,seed,distribute,reset,removeLesson,overview,design,valid,text}
})()
