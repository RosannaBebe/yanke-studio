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
      const chapters=e.generate(profile,e.diagnose(profile,''),'')
      if(duration<90)assert.ok(chapters.length<=2)
      assert.equal(chapters.reduce((n,c)=>n+c.mins,0),duration)
      for(const c of chapters){
        assert.ok(c.mins>0&&Number.isInteger(c.mins))
        for(const kind of ['知识','技能'])assert.ok(c.points.some(p=>p.kind===kind))
        for(const p of c.points){
          for(const key of ['name','teach','train','material','check','prep','reason'])assert.ok(p[key])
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
console.log('Outline checks passed for 280 combinations, prerequisite overrides and novelty flags.')
