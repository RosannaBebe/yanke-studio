// Offline coverage for the researcher's single composer, without browser state.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'

const source=['plan','lesson','quick'].map(file=>readFileSync(new URL('../materials/'+file+'.js',import.meta.url),'utf8')).join('\n')
const {examples,infer,build}=runInNewContext(source+'\n;QuickPlan')
const one=(text,key,docs=[])=>{
  const task=infer(text,docs)
  assert.equal(task.route,'quick',text)
  assert.ok(!task.question,task.question)
  const pack=build(task,docs)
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
for(const phrase of ['来一份讲义','做一个PPT','帮我做一节5分钟的先导课','Python 变量','做18页RAG课件'])assert.ok(infer(phrase).question,phrase)
assert.equal(one('做18页RAG课件，先做8页','ppt').length,8)
assert.equal(infer('给我做一个ppt，Python 列表').topic,'Python 列表')
assert.equal(infer('RAG，写成一份讲义').topic,'RAG')
assert.equal(infer('不用大纲，单独做个课件').question.includes('主题'),true)
assert.equal(infer('AI 智能体的 PPT 和讲义').kinds.join(','),'ppt,handout')
for(const term of ['先导课','导学课','课程导学']){
  const intro=one('给新生做一节八分钟的 RAG '+term,'intro')
  assert.match(intro[0][0],/^0:00/)
  assert.match(intro.at(-1)[0],/8:00/)
  assert.match(intro[1][1],/引用证据/)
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
