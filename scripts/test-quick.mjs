// Offline coverage for the researcher's single composer, without browser state.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'

const source=['plan','lesson','quick','intro-plan'].map(file=>readFileSync(new URL('../materials/'+file+'.js',import.meta.url),'utf8')).join('\n')
const [{examples,infer,build},guide]=runInNewContext(source+'\n;[QuickPlan,IntroPlan]')
const one=(text,key,docs=[])=>{
  const task=infer(text,docs)
  assert.equal(task.route,key==='intro'?'intro':'quick',text)
  assert.ok(!task.question,task.question)
  const pack=task.route==='intro'?guide.pack(guide.init(task,docs)):build(task,docs)
  assert.equal(pack.files.length,1,text)
  assert.equal(pack.files[0].key,key,text)
  return pack.files[0].blocks
}
for(const [i,key] of ['ppt','handout','intro','exercise','script'].entries())one(examples[i],key)
assert.equal(infer(examples.at(-1)).route,'outline')
assert.match(one(examples[0],'ppt')[0][1],/names\[0\]/)
assert.equal(one('不需要大纲，做一页 Python 变量的 PPT','ppt').length,1)
assert.equal(one('用三张幻灯片讲 RAG，不要大纲和作业','ppt').length,3)
for(let count=1;count<=12;count++){
  for(const topic of ['Python 列表','AI 智能体导学课']){
    const slides=one('给新生做'+count+'页'+topic+'PPT','ppt')
    assert.equal(slides.length,count)
    assert.ok(slides.every(([title,body,phase])=>title&&body&&phase))
  }
}
for(const phrase of ['来一份讲义','做一个PPT','Python 变量','做18页RAG课件'])assert.ok(infer(phrase).question,phrase)
assert.equal(one('做18页RAG课件，先做8页','ppt').length,8)
assert.equal(infer('给我做一个ppt，Python 列表').topic,'Python 列表')
assert.equal(infer('RAG，写成一份讲义').topic,'RAG')
assert.equal(infer('不用大纲，单独做个课件').question.includes('主题'),true)
assert.equal(infer('AI 智能体的 PPT 和讲义').kinds.join(','),'ppt,handout')
for(const raw of ['我要制作一个课程的导学课','我要给这门课做个导学课','帮我做一节5分钟的先导课','课程导学','我要做导学课，面向零基础大学生']){
  const task=infer(raw)
  assert.equal(task.route,'intro',raw)
  assert.equal(task.question,undefined)
  const guideDraft=guide.init(task,[])
  assert.equal(guideDraft.name,'')
  assert.equal(guideDraft.request,raw)
  assert.equal(guideDraft.script.length,0)
}
const outline=[{name:'课程大纲.txt',body:'课程名称：数据处理\n第一节 读取表格\n第二节 过滤重复行\n第三节 导出结果'}]
const guideDraft=guide.init(infer('按照这份大纲做导学课',outline),outline)
assert.equal(guideDraft.name,'数据处理')
assert.match(guideDraft.script[2],/读取表格.*过滤重复行.*导出结果/)
assert.equal(guide.time(300,4),'4:30 – 5:00')
assert.equal(guide.init(infer('给《Python 入门》制作一节8分钟的导学课，面向大一学生'),[]).audience,'大一学生')
assert.equal(infer('第一节 导学课\n第二节 索引构建').route,'kit')
assert.equal(infer('给我出一门系列课，包括导学课和正课').route,'outline')
assert.equal(infer('先导课，时长改成三分钟').seconds,180)
for(const term of ['先导课','导学课','课程导学']){
  const intro=one('给新生做一节八分钟的 RAG '+term,'intro')
  assert.match(intro[0][0],/^0:00/)
  assert.match(intro.at(-1)[0],/8:00/)
  assert.match(intro[1][1],/有出处的回答/)
  assert.match(intro[3][1],/签收后 7 天/)
}
assert.match(one('一分钟的 Python 变量视频脚本','script').at(-1)[0],/1:00/)
assert.match(one('出一道 Python 循环的上机练习','exercise')[1][1],/运行/)
assert.match(one('写一段 Python 循环示例代码','code')[0][1],/for price/)
assert.equal(one('写一句 RAG 的开场白','hook').length,1)
one('帮我做一张 RAG 流程图','diagram')
one('不要讲义，只出一份机器学习试卷','exam')
const docs=[{name:'我的课件.pptx',body:'RAG 检索中对比不同的 Top K，记录证据命中率。'}]
assert.match(JSON.stringify(one('根据这份 PPT 写一份 RAG 讲义','handout',docs)),/记录证据命中率/)
one('用这份讲义制作5页PPT','ppt',docs)
one('根据课件设计一道实操题','exercise',docs)
one('按照大纲，只要一份 Python 讲义','handout',docs)
assert.equal(infer('',docs).route,'kit')
for(const text of ['第一节 检索\n第二节 练习','按大纲生成材料','根据这份大纲，生成PPT和讲义以及实操作业'])assert.equal(infer(text).route,'kit',text)
assert.equal(infer('为有编程基础的学员生成一份 PPT 制作课程大纲').route,'outline')
assert.equal(infer('为零基础学员设计一节45分钟的 RAG 检索实操课').route,'design')
console.log('Quick drafts, clarification, source references, lesson timing and course routing passed.')

const layout=runInNewContext(readFileSync(new URL('../materials/slide-layout.js',import.meta.url),'utf8')+'\n;SlideLayout')
for(let pages=1;pages<=12;pages++){
  for(const topic of ['Python 列表下标','Python 循环','RAG','AI 智能体导学课','风筝']){
    const pack=build(infer('做'+pages+'页'+topic+'PPT'),[])
    const file=pack.files[0]
    layout.prepare(file,pack.sample)
    file.theme=pages%layout.themes.length
    assert.equal(file.blocks.length,pages)
    for(const [i,b] of file.blocks.entries()){
      const frames=layout.layout(file,i),out=[]
      assert.ok(frames.some(t=>t.field===0&&t.value===b[0]))
      assert.ok(frames.some(t=>t.field===1&&t.value===b[1]))
      if(b[3])assert.ok(frames.some(t=>t.field===3&&t.value===b[3]))
      if(pages===1&&topic==='Python 列表下标'){
        assert.deepEqual(Array.from(layout.diagramFor(b[3])),['小林','小周','小雨'])
        assert.ok(frames.some(t=>t.value==='负下标 -1'))
        b[3]=b[3].replaceAll('小林','小明')
        assert.ok(layout.layout(file,i).some(t=>t.value==='小明'))
        b[3]=pack.sample.demo
      }
      layout.paint({addText:(value,options)=>out.push([value,options]),addShape:(shape,options)=>out.push([shape,options])},file,i)
      assert.equal(out.length,frames.length)
      frames.forEach((t,j)=>{
        assert.ok(t.x>=0&&t.y>=0&&t.w>0&&t.h>0&&t.x+t.w<=1280&&t.y+t.h<=720)
        assert.equal(out[j][0],t.shape||t.value)
        assert.equal(out[j][1].x,t.x/96)
        assert.equal(out[j][1].y,t.y/96)
      })
    }
  }
}
console.log('Slide canvas, worked examples and editable PPTX elements passed.')
