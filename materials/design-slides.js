// Native text, editable examples and speaker cues. Gallery, previews and PPTX use the same geometry.
const DesignSlides=(()=>{
  const themes=[
    ['蓝白课堂','F5F8FF','122A58','2C57E8','DFE9FF','254AD9','FFFFFF'],
    ['深色终端','101B30','F5FAFF','5FE4D2','20324D','0B1529','A7F7E6'],
    ['暖纸印刷','FAF4E8','35291F','BE4228','F3E5CF','AF361F','FFF9E9'],
    ['松绿研习','F1F7F0','193D36','006A58','D7E9DD','105447','F1FCE5'],
    ...TemplateLibrary.entries.slice(4).map(TemplateArt.palette)
  ]
  function layout(file,i,sizeFor){
    const {theme:t,blocks}=file
    const [,bg,ink,a,tint,strong,white]=themes[t]
    const [title,body,phase,example,,response]=blocks[i]
    const items=[]
    function box(x,y,w,h,color,shape='rect'){items.push({shape,x,y,w,h,color})}
    function text(value,x,y,w,h,max,color=ink,bold=false,field=-1,mono=false,center=false){
      items.push({value,x,y,w,h,size:sizeFor(value,w,h,max),max,color,bold,field,center,mono})
    }
    const code=/GET |<\w|color:/.test(example)
    box(0,0,1280,720,bg)
    if(t>=4&&TemplateArt.draw(file,i,items,box,text))return items
    const folio=file.preview?num(i+1):num(i+1)+'   /   '+num(blocks.length)
    if(!i){
      const cover=(x,y,w,fg=ink)=>{
        text(phase,x,y,w,48,28,fg===ink?a:fg,true)
        text(title,x,y+88,w,202,title.length<20?54:65,fg,true,0)
        text(body,x,y+322,w,124,32,fg,false,1)
      }
      if(t===0){
        box(850,0,430,720,a)
        box(738,180,436,328,'A6BFFF','roundRect')
        box(760,202,436,328,ink,'roundRect')
        for(let j=0;j<3;j++)box(789+j*30,230,15,15,['FF897A','FFD58D','62DDC7'][j],'ellipse')
        text('</>',785,283,382,145,96,'A9D4FF',true,-1,true,true)
        box(800,447,176,10,'6C92FA')
        box(800,472,296,10,'526CA6')
        cover(68,144,640)
      }else if(t===1){
        box(0,0,1280,56,tint)
        for(let j=0;j<3;j++)box(34+j*32,20,16,16,['FF937F','FED384',a][j],'ellipse')
        text('>_',72,113,300,119,70,a,true,-1,true)
        text(phase,249,150,760,48,26,a,true)
        text(title,76,265,1130,220,78,ink,true,0)
        text(body,80,517,1100,115,36,a,false,1)
      }else if(t===2){
        box(70,68,1140,5,ink)
        box(70,650,1140,2,ink)
        text(phase,70,100,680,60,32,a,true)
        text(title,70,206,735,249,76,ink,true,0)
        text(body,74,500,720,118,32,ink,false,1)
        text(file.lessonNumber?num(file.lessonNumber):file.section===1?'00':'01',808,151,405,430,290,a,true,-1,false,true)
      }else{
        box(0,0,1280,525,strong)
        text(phase,78,73,1020,60,32,'BCE5CC',true)
        text(title,76,195,1110,255,84,white,true,0)
        text(body,78,569,1110,114,36,ink,false,1)
        box(1092,58,98,14,'BCE5CC')
        box(1125,86,65,14,'BCE5CC')
      }
      return items
    }
    text(phase,68,44,800,45,24,a,true)
    text(folio,1055,44,175,45,22,a,true,-1,false,true)
    if(t===2)box(68,98,1144,3,a)
    if(t===0)box(0,0,16,720,a)
    if(t===3)box(67,104,84,8,a)
    // Outline-based material packs contain a title and body, without a separate example.
    if(example==null){
      text(title,68,132,1144,110,54,ink,true,0)
      box(68,268,1144,372,t===3?strong:tint)
      box(68,268,8,372,a)
      text(body,114,318,1052,284,38,t===3?white:ink,false,1)
      return items
    }
    // Pair the example with the result it actually describes. After a free-form
    // edit, use a text slide if the example no longer has a supported structure.
    const notice=example.match(/^<h1>([^<]+)<\/h1>\n<time datetime="[^"]+">([^<]+)<\/time>\n<p>([^<]+)<\/p>$/)
    const color=example.match(/^h1 \{ color: #([0-9a-f]{6}); font-size: 32px; \}$/i)
    if(response!=null){
      text(title,68,113,1150,103,54,ink,true,0)
      text(body,70,235,1140,107,33,ink,false,1)
      box(68,363,1144,264,tint)
      text('请求',108,393,350,48,24,a,true)
      text('响应',702,393,350,48,24,a,true)
      text(example,108,467,462,135,36,ink,true,3,true)
      text('→\n→',593,467,79,135,36,a,true)
      text(response,702,467,476,135,36,ink,true,5,true)
      return items
    }
    if(notice||color){
      text(title,68,130,1140,104,55,ink,true,0)
      text(body,70,243,1140,110,33,ink,false,1)
      box(68,376,675,252,t===1?tint:'122A49')
      text('HTML' +(color?' + CSS':''),96,395,374,48,24,'9CDFF1',true)
      text(example,96,463,623,145,notice?20:23,'F3F6FF',false,3,true)
      box(768,376,444,252,'FFFFFF')
      box(768,376,444,47,tint)
      text('notice.html',790,383,359,41,20,ink,true)
      text(notice?.[1]||'实训室开放通知',792,450,398,57,34,color?.[1]||'1C2435',true)
      text(notice?.[2]||'4 月 8 日',792,512,398,43,24,'667389')
      text(notice?.[3]||'请提前预约座位。',792,561,398,50,26,'182642')
      return items
    }
    const split=t===3||t===2&&i%2===0
    if(split){
      text(title,66,145,516,220,54,ink,true,0)
      text(body,68,373,508,262,32,ink,false,1)
      box(628,143,583,490,t===3?strong:tint)
      text(example,668,207,505,360,code?29:36,t===3?white:ink,!!(t===2),3,code)
    }else{
      text(title,68,122,1144,127,54,ink,true,0)
      text(body,70,270,1132,142,33,ink,false,1)
      box(68,431,1144,209,code&&t===0?ink:tint)
      box(68,431,7,209,a)
      text(example,103,461,1074,158,code?31:34,code&&t===0?white:ink,false,3,code)
    }
    return items
  }
  function art(file,i=0,edit=false){
    const items=SlideLayout.layout(file,i)
    return `<div class="ds-art">${items.map(o=>{
      const pos=`left:${o.x/12.8}%;top:${o.y/7.2}%;width:${o.w/12.8}%;height:${o.h/7.2}%;`
      if(o.shape){
        const path={diamond:'50% 0,100% 50%,50% 100%,0 50%',triangle:'50% 0,100% 100%,0 100%'}[o.shape]
        return `<span style="${pos}background:#${o.color};border-radius:${o.shape==='ellipse'?'50%':o.shape==='roundRect'?'1.25cqw':0};${path?'clip-path:polygon('+path+');':''}${o.rotate?'transform:rotate('+o.rotate+'deg)':''}"></span>`
      }
      const family=o.mono?'Consolas,Menlo,monospace':o.font==='serif'?'Songti SC,SimSun,serif':o.font==='hand'?'Kaiti SC,KaiTi,serif':''
      const style=pos+`color:#${o.color};font-size:${o.size/12.8}cqw;font-weight:${o.bold?700:400};text-align:${o.center?'center':'left'};${family?'font-family:'+family:''}`
      const label=['标题','正文','','示例','','响应'][o.field]
      if(edit&&label)return `<textarea spellcheck="false" aria-label="第 ${i+1} 页${label}" maxlength="${o.field?220:70}" style="${style}" data-field="${o.field}" oninput="CourseDesign.edit(${o.field},this)" ${o.field===3?'onchange="CourseDesign.syncArt()"':''}>${esc(o.value)}</textarea>`
      return `<span style="${style}">${esc(o.value)}</span>`
    }).join('')}</div>`
  }
  function options(selected,fileFor,action,entries){
    return `<div class="cd-options" role="group" aria-label="课程模板">${entries.map(({name,id:i})=>
      `<button aria-label="${name}" aria-pressed="${selected===i}" data-theme="${i}" onclick="${action}(${i})">
        ${art(fileFor(i))}<span>${name}</span>${selected===i?`<i>${I('check',14)}</i>`:''}</button>`).join('')}</div>`
  }
  return {themes,layout,art,options}
})()
