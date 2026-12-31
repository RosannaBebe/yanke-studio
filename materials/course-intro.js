// Course-level material stays separate from numbered lessons. The local agent uses
// the confirmed outline and the same opening/experience tasks as the intro editor.
const CourseIntroAgent=(()=>{
  const {clip}=MaterialPlan
  const short=t=>clip(t.replace(/\s+/g,' ').trim(),42)
  const clean=t=>t?.replace(/^(?:首课|第一节课)?(?:学习|教学)?目标[：:]\s*/,'').trim()
  function route(s){
    const groups=[]
    for(const lesson of s.lessons){
      const chapter=lesson.chapter||''
      if(!chapter||groups.at(-1)?.chapter!==chapter)groups.push({chapter,lessons:[]})
      groups.at(-1).lessons.push(lesson)
    }
    const topics=groups.map(g=>g.chapter?g.chapter.replace(/^第\s*[\d一二三四五六七八九十百]+\s*章\s*/,''):g.lessons[0].title)
    const roadmap=groups.map(({chapter,lessons},i)=>{
      const list=lessons.map(l=>l.title+(l.minutes?'（'+l.minutes+' 分钟）':'')).join('、')
      return chapter?chapter+'\n'+list:num(i+1)+'　'+list
    }).join('\n')
    return {topics,roadmap}
  }
  // The gallery can display the prospective cover before anything is created.
  function opening(s){
    const first=short(s.lessons[0].title),end=short(s.lessons.at(-1).title)
    const subject=clip(s.title,70)
    const preface=s.raw?.split(/^\s*第[\s一二三四五六七八九十百\d]+[章节讲课]/m,1)[0]
    const goal=s.courseGoal||s.docs[s.primary]?.courseGoal||preface?.match(/^\s*(?:课程目标|课程总目标|总体目标|教学总目标|课程学习目标|教学目标|学习目标|目标)[：:][ \t]*(.+)$/m)?.[1]
    const outcome=goal||s.lessons.at(-1).goal||(s.lessons.length===1&&clean(s.facts.detail))||
      (s.lessons.length===1?'独立完成「'+first+'」的练习，并向同伴演示关键步骤。':
        '从「'+first+'」出发，完成「'+end+'」的实践任务，并解释每一步的结果。')
    return [[subject,subject===first?'学习路线与课前准备':'从「'+first+'」开始','课程导学'],
      ['学完这门课，你能做什么？',outcome,'学习目标']]
  }
  function create(s){
    const [cover,target]=opening(s)
    const {topics,roadmap}=route(s)
    const first=short(s.lessons[0].title),goal=target[1]
    const {audience,base,environment,detail}=s.facts
    const who=[...new Set([audience,base].filter(Boolean))].join(' · ')||'希望从「'+first+'」开始学习的同学'
    const {question,script}=IntroPlan.compose({name:s.title,request:s.request||'',seconds:300,topics,goal,audience})
    const http=/请求与响应|HTTP|订单查询/i.test(first)
    const html=/HTML|CSS/i.test(first)
    const hook=http?'你查了一笔订单，页面显示“找不到订单”。请求发出去了吗？服务端又返回了什么？':
      html?'要把一条通知发布到网页上，怎样让读者一眼看出标题、日期和正文？':question
    const challenge=http?'订单 101 存在，订单 999 不存在。画出两次查询经过的步骤，预测两次响应会有什么差别。':
      html?'把一条通知拆成标题、日期和正文。去掉字号和颜色后，同伴还能认出每一部分吗？试着为它们分别选择 HTML 标签。':script[3]
    const milestones=topics.length>5?[...topics.slice(0,2),'…',...topics.slice(-2)]:topics
    const path=milestones.map(x=>clip(x,24)).join('  →  ') // Overview retains the complete outline.
    const firstGoal=s.lessons[0].detail?.match(/^(?:学习|教学)?目标[：:]\s*(.+)$/m)?.[1]
    const start=clean(s.answers?.detail||s.lessons[0].goal||firstGoal||detail||s.lessons[0].detail?.split('\n')[0])||'用一个具体例子说明「'+first+'」能解决什么问题。'
    const prep=(environment?'上课环境为'+environment.replace(/[。！]$/,'')+'。':'')+
      (http?'准备两条订单查询记录，找到每条记录中的请求方法、路径和状态码。':'提前写下一个关于「'+first+'」的问题，带着自己的猜想来上课。')
    const introduction=http?'我们会跟踪一笔订单查询，从浏览器发出的请求一路看到服务端的响应。再换一个订单号，找出两次结果不同的原因。':
      html?'先拆解一条通知的内容，再动手把它写成网页。把页面交给同伴试读，根据反馈调整信息的层次。':
      '我们会从「'+first+'」入手，'+(topics.length>1?'逐步学到「'+short(topics.at(-1))+'」，':'')+'用一次动手练习来验证最初的猜想。'
    const overview=[
      ['课程简介',hook+'\n'+introduction],
      ['适合谁学',who],['学习目标',goal],['学习路线',roadmap],['课前准备',prep]
    ]
    const slides=[
      [...cover,'','先让大家说说为什么选择这门课，再介绍今天的学习路线。'],
      ['带着一个问题开始',hook,'开场提问','先写下自己的猜想，再和同伴比较。','请两位同学分享不同的猜想，先不公布答案。'],
      [target[0],clip(goal,180),target[2],'适合对象　'+clip(who,96),'请学员用自己的话复述结课时要完成的任务。'],
      ['这门课怎么学？',path,'学习路线','第一节　'+first+'\n'+clip(start,90),script[2]],
      ['先动手试一试',clip(challenge,180),'体验任务',http?'GET /orders/101\nGET /orders/999':'记录你做了什么、预期结果和判断依据。','给学员一分钟尝试，再请同伴说出判断的依据。'],
      ['第一节 · '+first,clip(prep,180),'课前准备','本节目标　'+clip(start,94),script[4]]
    ]
    return {overview,slides,chat:[]}
  }
  function deck(blocks,theme){
    return {title:'导学课',kind:0,design:true,studio:true,section:1,theme,blocks}
  }
  function pack(s){
    const {overview,slides}=s.intro
    return {name:s.title,objective:overview[2][1],refs:[],files:[
      deck(slides,s.theme),{title:'课程概述',kind:7,design:true,blocks:overview}
    ]}
  }
  // Keep shared fields consistent when teachers correct either document.
  function revise(intro,tab,index,field,value){
    const {overview,slides}=intro
    const block=(tab?overview:slides)[index]
    if(!block||!value.trim()||!(tab?field===1:[0,1,3,4].includes(field)))return false
    if(!tab&&index===1&&field===1&&overview[0][1].startsWith(block[1])){
      overview[0][1]=value+overview[0][1].slice(block[1].length)
    }
    block[field]=value
    if(field===1){
      if(tab&&index===1)slides[2][3]='适合对象　'+clip(value,96)
      if(tab&&index===2)slides[2][1]=clip(value,180)
      if(tab&&index===4)slides[5][1]=clip(value,180)
      if(!tab&&index===2)overview[2][1]=value
      if(!tab&&index===5)overview[4][1]=value
    }
    return true
  }
  return {create,opening,deck,pack,revise}
})()
