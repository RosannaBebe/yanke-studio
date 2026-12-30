// Run with node scripts/test-syllabus.mjs. No browser or model credentials needed.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'

const source=readFileSync(new URL('../syllabus-engine.js',import.meta.url),'utf8')
const e=runInNewContext(source+'\nOutlineEngine')
const f=e.parse('面向大学生，设计一门 6 小时的《RAG 知识库》课程。')
assert.equal(f.topic,'RAG 知识库')
assert.equal(f.audience,'大学生')
assert.equal(e.minutes(f),360)
assert.equal(e.minutes(e.parse('JavaWeb 基础，3 课时')),135)
assert.equal(e.parse('Python 应用开发入门').topic,'Python 应用开发入门')

for(const topic of ['Python 入门','RAG 混合检索','MCP 工具接入','LangGraph','JavaWeb + AI','大模型基础','无人机摄影']){
  for(const duration of [1,15,45,91,136,180,239,300,480,3000]){
    for(const level of [0,1,2,3]){
      const profile={...f,topic,level,exp:level,duration,unit:1}
      const plan=e.diagnose(profile,'')
      const chapters=e.generate(profile,plan,'')
      assert.deepEqual(chapters.flatMap(c=>c.points.map(p=>[p.name,p.score,p.difficulty,p.target])),
        plan.map(p=>[p.name,p.score,p.difficulty,p.target]))
      if(duration<90)assert.ok(chapters.length<=2)
      assert.equal(chapters.reduce((n,c)=>n+c.mins,0),duration)
      for(const c of chapters){
        assert.ok(c.mins>0&&Number.isInteger(c.mins))
        for(const kind of ['知识','技能'])assert.ok(c.points.some(p=>p.kind===kind))
        for(const p of c.points){
          for(const key of ['name','teach','train','material','check','prep','reason'])assert.ok(p[key])
          assert.ok(e.targets[p.kind][p.target]&&e.difficulties[p.difficulty])
          assert.equal(p.check,e.criterion(p))
          assert.equal(p.readiness,p.trend===1?(p.kind==='知识'?1:2):0)
        }
      }
    }
  }
}
const needs=e.diagnose({...f,level:0,exp:0},'')
const baseline=e.generate(f,needs,'')
assert.ok(baseline[0].title==='认识检索')
assert.ok(baseline.some(c=>c.points.some(p=>p.trend===1&&p.kind==='技能')))
assert.ok(baseline.some(c=>c.points.some(p=>p.trend===1&&p.kind==='知识')))
const corrected=e.generate(f,needs.map(d=>({...d,score:2})),'')
assert.equal(corrected[0].title,'文档入库')
assert.notEqual(corrected[0].mins,baseline[1].mins)
assert.equal(e.diagnose({...f,level:3,detail:'没接触切片边界'},'')[2].score,0)
assert.deepEqual(e.diagnose({...f,age:0},''),e.diagnose({...f,age:3},''))
assert.match(e.generate({...f,age:0},needs,'')[0].points.at(-1).train,/短轮次/)
assert.equal(e.allocate(baseline,1),false)
const survey=runInNewContext(readFileSync(new URL('../syllabus-survey.js',import.meta.url),'utf8')+'\nOutlineSurvey')
const web={...f,topic:'JavaWeb + AI',level:0,exp:0,goal:'独立开发应用',duration:30,unit:60}
const points=e.diagnose(web,'')
const {found,conflicts}=survey.parse('要点名称,掌握率\nHTTP 方法与状态码,85%\n发送查询请求,0.4\n路由与参数绑定,10%\n路由与参数绑定,80%\n编写订单查询接口,121%\n无关,80%',points)
assert.equal(conflicts,1)
assert.equal(found.size,2)
assert.equal(found.get(0).score,2)
assert.equal(found.get(1).score,1)
const match=text=>survey.parse(text,points).found.get(1)?.score
assert.equal(match('发送查询请求　79.9%'),1)
assert.equal(match('发送查询请求，８０％'),2)
assert.equal(match('发送查询请求，35%'),0)
assert.equal(match('发送查询请求，未掌握'),0)
assert.equal(match('发送查询请求，需引导'),1)
assert.equal(match('已掌握发送查询请求'),2)
for(const line of ['尚未调研','80% 不会','10% 至 85%','不了解','错误率 80%','路由与参数绑定 80%'])assert.equal(match('发送查询请求 '+line),undefined)
const auto=e.generate(web,points,'')
const first=points[0],second=points[1]
const known=e.analyze({...second,survey:{score:2}},web)
assert.ok(known.difficulty<second.difficulty)
Object.assign(first,{target:2,difficulty:2,manual:{target:true,difficulty:true},survey:found.get(0)})
e.analyze(first,web)
assert.deepEqual([first.score,first.difficulty,first.target],[2,2,2])
const revised=e.generate(web,points,'')
assert.ok(revised[0].mins>auto[0].mins)
assert.notEqual(auto[0].points[0].check,revised[0].points[0].check)
const edited=auto[0].points[0]
edited.teach='教师的自定义教法'
e.updatePoint(edited,first,web)
assert.equal(edited.teach,'教师的自定义教法')
assert.equal(edited.check,revised[0].points[0].check)
assert.equal(edited.train,revised[0].points[0].train)
const legacy=e.diagnose(web,'',[{kind:'知识',name:first.name,score:1}])
assert.equal(legacy[0].score,1)
assert.ok(legacy.every(d=>Number.isInteger(d.target)&&Number.isInteger(d.difficulty)))
console.log('Passed 280 outlines, survey matching, editable levels, custom methods and legacy drafts.')
