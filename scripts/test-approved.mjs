// node scripts/test-approved.mjs
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'

const src=['syllabus-engine','syllabus-lessons','materials/plan','materials/lesson','materials/quick','materials/intro-plan',
  'materials/course-intro','materials/intro-review','materials/studio']
  .map(file=>readFileSync(new URL('../'+file+'.js',import.meta.url),'utf8')).join('\n')
const noop=()=>{},yes=()=>true
const state={projs:[]}
const ctx={state,num:i=>String(i).padStart(2,"0"),accountId:0,pid:0,page:12,idx:0,pendingStudioState:false,can:yes,canDevelop:yes,canAccessProject:yes,
  locked:()=>false,deny:noop,includeCreated:noop,note:noop,actorName:noop,time:noop,StudioHome:{edited:noop},
  DesignSlides:{themes:['blue','green']},save:noop,render:noop,closeModal:noop,window:{scrollTo:noop},$:noop,
  pro:()=>state.projs[ctx.pid],go:n=>ctx.page=n}
const [engine,model,studio]=runInNewContext(src+'\n;[OutlineEngine,OutlineLessons,MaterialStudio]',ctx)
const profile={...engine.parse('JavaWeb + AI'),duration:48,unit:60,level:0,exp:0,age:3,
  audience:'转岗学员',goal:'独立发布一个订单查询系统'}
for(const legacy of [false,true]){
  const chapters=engine.generate(profile,engine.diagnose(profile,''),'')
  if(!legacy){
    model.reset({chapters})
    for(const {c,l} of model.entries({chapters}))model.design(c,l,profile)
    chapters[0].lessons[0].title='1.2 请求，响应与状态码'
  }
  const snapshot=structuredClone({profile,chapters})
  const syllabus={phase:'review',chapters,profile,rounds:[{snapshot}]}
  const source={id:state.projs.length,name:profile.topic,syllabus,units:[{design:{theme:3}}]}
  state.projs.push(source)
  ctx.pid=source.id;ctx.page=12
  const count=state.projs.length
  for(const phase of ['review','draft','returned']){
    syllabus.phase=phase
    studio.fromOutline()
    assert.equal(state.projs.length,count)
  }
  syllabus.phase=legacy?'production':'approved'
  ctx.can=(key,act)=>act!=='edit'
  studio.fromOutline()
  assert.equal(state.projs.length,count)
  ctx.can=yes
  assert.equal(chapters.flatMap(c=>c.points).filter(p=>[1,2].includes(p.readiness)).length,4)
  const before=JSON.stringify(source)
  studio.fromOutline()
  assert.equal(ctx.page,13)
  const {kit}=ctx.pro()
  const expected=chapters.flatMap(c=>c.lessons||[c])
  assert.deepEqual(Array.from(kit.lessons,l=>l.title),Array.from(expected,l=>l.title))
  assert.equal(kit.facts.audience,profile.audience)
  assert.equal(kit.phase,'template')
  studio.apply()
  assert.equal(kit.created,0)
  studio.choose(1)
  assert.equal(kit.created,0)
  studio.apply()
  assert.equal(kit.phase,'intro')
  assert.equal(kit.created,0)
  assert.equal(kit.intro.overview[2][1],profile.goal)
  assert.equal(kit.intro.slides[2][1],profile.goal)
  assert.ok(kit.intro.overview[3][1].includes(expected.at(-1).title))
  studio.nextLesson()
  assert.equal(kit.created,0)
  ctx.page=12;ctx.pid=source.id
  studio.fromOutline()
  assert.equal(ctx.pro().kit,kit)
  assert.equal(kit.phase,'intro')
  studio.finishIntro()
  studio.finishIntro()
  assert.equal(kit.created,1)
  studio.nextLesson()
  assert.equal(kit.packs[0].minutes,expected[0].mins)
  assert.equal(kit.packs[1].minutes,expected[1].mins)
  assert.equal(JSON.stringify(source),before)
  ctx.pid=source.id;ctx.page=12;syllabus.phase='production'
  studio.fromOutline()
  assert.equal(state.projs.length,count+1)
  assert.equal(ctx.pro().kit,kit)
  assert.equal(kit.active,1)
  assert.equal(kit.theme,1)
}
console.log('Approved outlines, permissions, pending teacher study, template gate and material resume passed.')
