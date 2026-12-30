// The sample is private to the demo link. Actual projects always read their approved outline.
const DesignPlan=(()=>{
  function sample(){
    const name='JavaWeb + AI 全栈开发'
    const chapters=[
      ['Web 前端基础','用 HTML 和 CSS 搭建管理页面，再用 JavaScript 请求数据。',['用 HTML 和 CSS 制作通知页','用 Vue 和 Ajax 更新列表']],
      ['Web 后端基础','用 Java 编写接口，将数据存入数据库。',['搭建 Java 工程','理解 HTTP 请求和响应','设计数据表','连接数据库']],
      ['Web 后端实战','完成部门、员工、统计和登录接口。',['部门管理','员工查询','员工新增','员工修改','数据统计','登录认证','日志记录','工程拆分']],
      ['Web 前端实战','在浏览器里联调登录和员工管理功能。',['创建 Vue 工程','部门管理页面','员工列表','员工信息维护']],
      ['项目部署','在 Linux 上运行服务，用容器部署后复测。',['Linux 部署','Docker 部署']]
    ].map(([title,goal,names])=>({title,goal,lessons:names.map(title=>({title,ids:[]})),points:[]}))
    const c=chapters[0],l=c.lessons[0]
    c.points=[{name:'HTML 语义标签',kind:'知识'},{name:'用 CSS 设置标题样式',kind:'技能'}]
    Object.assign(l,{ids:[0,1],mins:45,design:[
      {label:'学',title:'观察通知页',mins:10,task:'区分标题、日期和正文，给三种内容选择标签。'},
      {label:'学',title:'编写页面',mins:12,task:'写出 HTML 结构，演示如何用 CSS 修改标题。'},
      {label:'练',title:'修改通知',mins:18,task:'独立替换通知内容，只改变标题的颜色。'},
      {label:'评',title:'同伴验收',mins:5,task:'检查标签语义和样式作用范围，互换页面复测。'}
    ]})
    return {name,profile:{audience:'学过 Java、第一次做 Web 项目的同学',goal:'独立完成一套员工管理系统，从需求分析、建表、接口开发到前后端联调和部署。'},chapters}
  }
  function read(s,name){
    const {profile:f,chapters}=s
    const c=chapters[0],l=c.lessons?.[0]||{title:c.title,mins:c.mins,ids:OutlineLessons.all(c)}
    const names=OutlineLessons.points(c,l).filter(Boolean)
    const topic=[l.title,...names.map(p=>p.name)].join(' ')
    const type=/HTTP|订单查询|请求与响应|发送查询请求/i.test(topic)?'http':/HTML|CSS/i.test(topic)?'html':'other'
    const focus=names.map(p=>p.name).join('、')||l.title
    const goal=f.goal||chapters.at(-1).goal||focus
    const audience=f.audience||'本课程的学员'
    const roadmap=chapters.map((x,i)=>num(i+1)+'  '+x.title+'　'+(x.goal||'')).join('\n')
    const plan=l.design?.length?l.design.map(x=>[x.label,x.title,x.task,x.mins]):
      names.flatMap(p=>[['学',p.name,p.teach],['练','动手试一试',p.train],['评','验收',p.check]]).filter(x=>x[2])
    return {name,goal,audience,chapters,c,l,plan,focus,type,roadmap,
      short:name.replace(/^一份覆盖\s*/,'').replace(/的完整课程规划.*$/,'').trim()||name}
  }
  const intro=model=>{
    const {short,audience,goal,type,focus,roadmap}=model
    const lead=type==='html'?'登录员工管理系统，你会看到通知、搜索框和员工列表。这些内容如何排到页面上？点一次查询，数据库里的记录又是怎样出现在表格里的？':
      type==='http'?'顾客输入订单号，页面却显示“找不到订单”。是页面没有发出查询，还是服务端没找到记录？我们从一次查询开始，沿着请求追到数据。':
      '从「'+focus+'」出发，跟着案例做一次，再换一组条件独立完成。'
    const feature=type==='html'?'同一个员工管理项目贯穿全课。先用 HTML 和 CSS 做出页面，再用 Spring Boot 实现接口，最后在 Vue 页面上核对真实数据。':
      type==='http'?'每次只改一个条件。先对照两次查询，再把判断写成接口测试，最后用新订单复测。':
      '第一节先做「'+model.l.title+'」。'+(model.c.goal||'')
    const ai=/AI|人工智能|大模型/i.test(short)?'\n用 AI 帮你列出可能遗漏的测试场景。你要逐条运行，标出预测和实际结果不一致的地方。':''
    return [['课程概述',lead],['适合谁学',audience],['能力目标',goal],['课程特色与亮点',feature+ai],['课程安排',roadmap]]
  }
  function guide(m,overview){
    const {l,type,short,chapters}=m
    const [open,who,goal,feature]=overview.map(x=>x[1])
    const html=type==='html',http=type==='http'
    const example=html?'一条通知怎样变成一张网页？':http?'同一个查询按钮，为什么会有两种结果？':'你会从哪一步开始？'
    const tryIt=html?'请在通知中圈出标题、日期和正文。想一想，标题变蓝时，正文应该一起变吗？':http?'订单 101 存在，订单 999 不存在。先预测两次查询的结果，再说说要查看哪条记录。':m.plan[0]?.[2]||m.focus
    const route=overview[4][1]===m.roadmap?chapters.map(x=>x.title).join('  →  '):overview[4][1]
    return [
      [short,'从「'+l.title+'」开始','课程导学','', m.type==='other'?'请学员回想一次用到这项技能的经历。':'请同学说一个最近用过的网页功能，带着这个问题看接下来的案例。'],
      [example,open,'问题引入',html?'通知标题　　实训室开放通知\n发布日期　　4 月 8 日\n通知正文　　请提前预约座位。':http?'GET /orders/101       ?\nGET /orders/999       ?':'本节主题　'+m.focus,'先听两位同学的猜想，暂时保留分歧。'],
      ['学完后，你能独立完成什么？',goal,'学习目标','适合对象　'+who,'让学员用自己的话重述最终要交付的成果。'],
      ['从第一节走到项目验收',route,'学习路线',feature,'用第一章的任务举例，再说明最后如何检查成果。'],
      ['先试一试',tryIt,'体验任务',html?'如果去掉所有颜色和字号，读者还能认出标题吗？':http?'请分别写下请求动作和你预测的返回结果。':'先写下预期，再核对实际结果。','请学员独立思考半分钟，再两人交换理由。'],
      ['第一节 · '+l.title,html?'准备一个文本编辑器和浏览器。新建 notice.html，确认能用浏览器打开。':http?'准备两条订单查询记录。先找出方法和路径，再看响应的第一行。':m.c.goal||m.focus,'课前准备','第一章　'+m.c.title+'\n'+m.focus,'请学员保留刚才的预测，第一节结束时再检查一次。']
    ]
  }
  const htmlCode='<h1>实训室开放通知</h1>\n<time datetime="2026-04-08">4 月 8 日</time>\n<p>请提前预约座位。</p>'
  const css='h1 { color: #2457cc; font-size: 32px; }'
  const requests='GET /orders/101\nGET /orders/999'
  function lesson(m){
    const {type,l,c,plan,focus}=m
    const slides=[[l.title,c.title+'   /   '+(l.mins?l.mins+' 分钟':'第一节'),'第一章 · 第一节','','请学员回想导学课里的预测，再展示任务。']]
    const add=(...args)=>slides.push(args)
    if(type==='html'){
      add('先看一条通知','如果整页只有一行字，读者会先看到什么？','观察','实训室开放通知　4 月 8 日　请提前预约座位。','请学员分别指出主题、时间和具体要求。')
      add('三个标签，各有分工','h1 标记主标题，time 表示时间，p 包住一段正文。','页面结构',htmlCode,'在编辑器里逐行输入，每写完一行就保存并刷新页面。')
      add('只把标题改成蓝色','把这条规则放进 style 标签。h1 选中主标题，花括号里写颜色和字号。','样式演示',css,'请学员预测把 h1 换成 p 后哪段文字会改变，再现场验证。')
      add('换一条通知，保留页面结构','把主题改成“周末机房安排”，日期改成 4 月 12 日，正文写明开放时间。','独立实操','只修改标题颜色，保持日期和正文的样式不变。','提醒同步修改 datetime 的值，检查浏览器里打开的是哪个文件。')
      add('如何证明改对了？','交换文件，用浏览器打开。检查标题、日期和正文，临时关掉 CSS 再看一次。','作品验收','结构正确　关掉样式仍能读懂通知\n范围正确　恢复样式后只有标题变色','追问为什么只把字号放大不能代替 h1。')
    }else if(type==='http'){
      add('查不到订单，请求发出去了吗？','客服查 101 能看到订单，换成 999 就找不到了。先猜一猜，哪一步发生了变化？','问题引入','已知订单　101 存在，999 不存在\n接口约定　按编号查询单笔订单','让学员写下猜想。先不显示答案，追问哪一行数据可以证明。')
      add('请求说要做什么，响应说明结果','GET 表示读取资源。路径中的 101 指定订单。状态码出现在服务端返回的响应里。','读懂记录','GET /orders/101 HTTP/1.1\nHTTP/1.1 200 OK','分开标出两行的方向。先读方法，再读路径，最后读响应状态。')
      add('只换订单号，观察状态码','这个接口约定，查到订单返回 200，找不到对应订单返回 404。两次都收到了响应。','对照演示',requests,'404 也可能是路径写错。先确认接口路径和约定，再判断订单是否存在。','200 OK\n404 Not Found')
      add('让同伴复现两次查询','按讲义启动本地示例。分别输入 101 和 999，记录方法、路径、状态码和返回内容。','动手操作','把 /orders/101 改成 /order/101，会发生什么？','演示在浏览器开发者工具的网络面板中查看请求。不要只看网页文字。')
      add('同样是 404，原因一样吗？','把第三条记录和前两条并排看。先检查路径，再看编号。给出你的结论和证据。','课堂验收','GET /orders/999\nGET /order/101','前者路径正确但没有这笔订单，后者路径缺少 s。请另一位学员复述定位步骤。','404  Order missing\n404  Route missing')
    }else{
      add('今天要解决的问题',c.goal||focus,'学习目标',focus,'请学员先说出判断任务完成的依据。')
      for(const [label,title,task,mins] of plan)add(title,task,label+(mins?' · '+mins+' 分钟':''),focus,'请结合本节目标解释这一步的结果。')
    }
    // Retain the teacher's signed-off activities even when the chosen case has a custom example.
    if(type!=='other')plan.forEach(([phase,title,task,mins],i)=>{
      const slide=slides[phase==='评'?slides.length-1:phase==='练'?slides.length-2:Math.min(i+1,3)]
      slide[4]+='\n'+phase+' · '+title+(mins?'（'+mins+' 分钟）':'')+'　'+task
    })
    return slides
  }
  function handout(m){
    const blocks=reading(m)
    if(m.l.edited&&m.type!=='other'){
      const tasks=m.plan.map(([phase,title,task,mins])=>phase+' · '+title+(mins?'（'+mins+' 分钟）':'')+'\n'+task)
      if(tasks.length)blocks.splice(1,0,['本节课堂安排',tasks.join('\n\n')])
    }
    return blocks
  }
  function reading(m){
    const {type,l,focus,plan,c}=m
    if(type==='html')return [
      ['从一条通知开始','学校要把实训室开放时间发给同学。我们先做一个能在浏览器里打开的页面，再让标题醒目一些。做完后，你能解释哪些代码决定内容，哪些代码决定外观。'],
      ['1. 初识 Web 前端','浏览器读取 HTML，把标签解释成页面元素。CSS 再指定这些元素的显示方式。想想看，通知换了，配色一定要跟着换吗？'],
      ['1.1 拆解页面','先给每段内容分配一个角色，再选标签。','table','页面内容 | HTML 标签 | 作用\n实训室开放通知 | <h1> | 标记本页主标题\n4 月 8 日 | <time> | 标记日期\n请提前预约座位。 | <p> | 标记一段正文'],
      ['2. 动手写第一个页面','新建 notice.html，选择 UTF-8 编码。输入下面的代码，保存后用浏览器打开。在标签栏找到“校园通知”，正文里应该能读到开放通知。','html','<!doctype html>\n<html lang="zh-CN">\n<head>\n  <meta charset="UTF-8">\n  <title>校园通知</title>\n</head>\n<body>\n'+htmlCode.replace(/^/gm,'  ')+'\n</body>\n</html>'],
      ['2.1 用 CSS 改变标题','在 </head> 前插入下面这行，保存并刷新。标题会变蓝，正文仍然保持原来的颜色。试着将 h1 换成 p，比较两次结果。','css','<style>'+css+'</style>'],
      ['2.2 如果样式没有变化','检查文件名是否误存成了 notice.html.txt。再看选择器和标签名是否一致，最后确认浏览器打开的文件就是你刚才保存的那份。','tip'],
      ['3. 独立练习','把通知改成“周末机房安排”，日期改为 4 月 12 日，同步更新 datetime，并写明开放时间。只把标题改成绿色。提交 HTML 文件和浏览器截图。'],
      ['3.1 验收与总结','请同伴打开你的文件，核对标题、日期和正文。删除 style 后文字应完整，恢复后只有标题变绿。能说清标签与选择器各自负责什么，就完成了本节任务。']
    ]
    if(type==='http')return [
      ['为什么找不到订单？','小林查订单 101，页面显示已发货。查 999，页面却提示没有找到。只看这句提示，能断定网络断了吗？这节课我们用三条记录找答案。'],
      ['1. 先分清请求和响应','浏览器发出请求，服务端返回响应。第一行的 GET 是方法，表示读取资源。/orders/101 指定要读哪笔订单。第二行的 200 是响应状态码。','http','GET /orders/101 HTTP/1.1\nHTTP/1.1 200 OK'],
      ['1.1 对照两次查询','这里约定，单笔订单存在时返回 200，不存在时返回 404。保留方法和路径格式，只替换编号。','table','方法 | 路径 | 状态码 | 结果\nGET | /orders/101 | 200 | 找到订单\nGET | /orders/999 | 404 | 没有这笔订单'],
      ['2. 在本机复现','使用 JDK 17，在空目录里新建 Orders.java，复制以下代码。在同一目录执行 java Orders.java。服务只监听本机，窗口请保持打开。','java','import com.sun.net.httpserver.HttpServer;\nimport java.net.InetSocketAddress;\n\nclass Orders {\n    public static void main(String[] args) throws Exception {\n        var address = new InetSocketAddress("127.0.0.1", 8100);\n        var server = HttpServer.create(address, 0);\n        server.createContext("/", req -> {\n            String path = req.getRequestURI().getPath();\n            boolean found = path.equals("/orders/101");\n            String result = found ? "Shipped" :\n                path.startsWith("/orders/") ? "Order missing" : "Route missing";\n            byte[] data = result.getBytes();\n            req.getResponseHeaders().set("Content-Type", "text/plain");\n            req.sendResponseHeaders(found ? 200 : 404, data.length);\n            try (var out = req.getResponseBody()) { out.write(data); }\n        });\n        server.start();\n    }\n}'],
      ['2.1 观察请求记录','打开浏览器开发者工具，选择“网络”。逐个访问下方地址。点开请求记录，在标头中找到方法和状态码，再到响应中核对内容。结束后在终端按 Ctrl+C 停止服务。','text','http://127.0.0.1:8100/orders/101\nhttp://127.0.0.1:8100/orders/999\nhttp://127.0.0.1:8100/order/101'],
      ['2.2 常见误区','404 说明收到了 HTTP 响应。第三个地址把 orders 写成了 order，服务返回 Route missing。这和正确路径下返回 Order missing 的原因不同。','tip'],
      ['3. 换一个编号验证','先预测 /orders/102 的结果。再把 Java 代码中的 101 改成 102，重启服务并刷新。提交前后两条记录，圈出发生变化的字段，解释哪一行代码决定了返回值。'],
      ['3.1 验收与总结','第一次应收到 404，第二次应收到 200。能区分方法和状态码，能根据路径、编号和响应内容解释一次失败，再让同伴独立复现，就达到了本节目标。']
    ]
    return [['1. '+l.title,c.goal||focus],['1.1 学习要点',focus],...plan.map(([kind,title,task,mins],i)=>[(i+2)+'. '+title+(mins?'（'+mins+' 分钟）':''),task]),['小结','用自己的话说说「'+focus+'」在任务中的作用，再选一组新条件检验结果。']]
  }
  return {sample,read,intro,guide,lesson,handout}
})()
