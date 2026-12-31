// Draw the imported themes with native shapes so the browser and PPTX share the same artwork.
// All coordinates refer to the same 1280 × 720 slide as DesignSlides.
const TemplateArt=(()=>{
  const mix=(a,b,p)=>[0,2,4].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-p)+
    parseInt(b.slice(i,i+2),16)*p).toString(16).padStart(2,'0')).join('').toUpperCase()
  function palette(t){
    const [primary,secondary,,bg,surface,ink]=t.colors
    const dark=surface!=='FFFFFF'
    return [t.name,bg,ink,dark?secondary:mix(primary,ink,.24),mix(surface,primary,dark?.21:.08),primary,surface]
  }
  function draw(file,i,items,box,text){
    const t=TemplateLibrary.entries[file.theme],style=t.style
    const [p,s,a,bg,paper,ink,muted]=t.colors
    const accent=palette(t)[3]
    const [h,b,phase,example]=file.blocks[i]
    const font=/ink|editorial|book|bamboo|kraft/.test(style)?'serif':/journal|diary|cut|collage/.test(style)?'hand':''
    const shape=(x,y,w,h,color,type='rect',rotate=0)=>items.push({shape:type,x,y,w,h,color,rotate})
    const disk=(x,y,r,color)=>shape(x-r,y-r,2*r,2*r,color,'ellipse')
    const ring=(x,y,r,width,outer,inner=bg)=>{disk(x,y,r,outer);disk(x,y,r-width,inner)}
    const streak=(x,y,w,h,color,rotate=0)=>shape(x,y,w,h,color,'rect',rotate)
    const title=(x,y,w,height,max,color=ink)=>{
      text(h,x,y,w,height,max,color,true,0)
      items.at(-1).font=font
    }
    const grid=(color,step=64)=>{
      for(let x=step;x<1280;x+=step)box(x,0,1,720,color)
      for(let y=step;y<720;y+=step)box(0,y,1280,1,color)
    }
    const dotGrid=(x,y,color)=>{
      for(let u=0;u<6;u++)for(let v=0;v<4;v++)disk(x+u*28,y+v*28,3,color)
    }
    const confetti=()=>{
      disk(874,120,13,a);disk(1167,552,11,p)
      streak(765,546,54,13,s,-38);streak(1103,109,48,14,p,38)
    }
    const folio=num(file.lessonNumber||(file.section===1?0:1))
    if(i){
      // Worked code, responses and editable examples use the shared multi-field layouts.
      if(/journal|diary|notebook|note|book/.test(style))box(32,0,3,720,mix(p,bg,.65))
      if(/sea|grid|blueprint|terminal/.test(style))dotGrid(848,34,mix(bg,accent,.44))
      if(/aurora|neon|holo/.test(style))for(let n=0;n<10;n++)box(n*128,0,128,10,mix(p,s,n/9))
      if(/clay|toy|candy|sunlit|coral|iso/.test(style))for(const [k,c] of [p,s,a].entries())disk(920+k*34,63,10,c)
      if(font==='serif')box(68,102,1144,2,ink)
      if(example!=null)return false
      text(phase,68,44,750,48,26,accent,true)
      text(file.preview?num(i+1):num(i+1)+'   /   '+num(file.blocks.length),1055,44,175,45,22,accent,true,-1,true)
      const soft=/clay|toy|candy|sunlit|coral|iso|note|classic|holo/.test(style)
      const panel=mix(paper,p,paper==='FFFFFF'?.02:.18)
      title(68,130,1144,110,56)
      box(68,269,1144,366,panel,soft?'roundRect':'rect')
      if(/journal|diary|kraft|cut|collage/.test(style)){
        streak(1020,255,132,38,mix(bg,s,.7),6)
        disk(116,304,10,p)
      }else if(soft){
        disk(116,311,13,p);disk(155,311,13,s);disk(194,311,13,a)
      }else box(68,269,8,366,accent)
      text(b,115,soft?351:317,1040,soft?250:285,38,ink,false,1)
      return true
    }
    const cover=(x=74,y=137,w=608)=>{
      text(phase,x,y,w,52,30,accent,true)
      title(x,y+89,w,230,78)
      text(b,x,y+346,w,126,34,ink,false,1)
    }
    const circleGradient=(x,y,r,c1,c2)=>{
      for(let n=0;n<=14;n++)disk(x,y,Math.round(r*(1-n/16)),mix(c1,c2,n/14))
    }
    switch(style){
      case 'deep-sea':
      case 'blueprint': {
        grid(mix(bg,s,.15))
        const dark=t.key==='enterprise-arch'
        for(const r of [236,189,137])ring(953,359,r,3,mix(bg,s,.62),mix(bg,p,.14))
        for(const offset of [0,90])streak(677,358,550,2,s,offset)
        const layer=(y,c)=>shape(824,y,258,138,c,'diamond')
        for(let n=2;n>=0;n--){
          const y=219+n*65
          layer(y,s);shape(832,y+5,242,128,mix(p,bg,.14+n*.27),'diamond')
        }
        if(!dark)disk(953,287,17,a)
        for(const [x,y] of [[953,123],[1142,359],[764,359],[953,595]])disk(x,y,8,s)
        box(74,89,64,7,s)
        cover()
        break
      }
      case 'aurora':
      case 'holo-glass':
      case 'neon-lab': {
        const neon=style==='neon-lab',glass=style==='holo-glass'
        circleGradient(934,350,321,bg,mix(p,s,.45))
        if(neon){
          ring(938,348,215,12,s,bg)
          ring(938,348,175,5,a,bg)
          ring(938,348,124,20,p,bg)
          disk(938,348,70,s)
        }else{
          circleGradient(947,343,199,glass?'FFFFFF':s,p)
          for(let n=0;n<8;n++)streak(698,378+n*17,532,5,mix(p,glass?'FFFFFF':s,n/8),-29)
          disk(1105,167,36,a);disk(758,504,22,s)
        }
        cover()
        break
      }
      case 'terminal':
        grid(mix(bg,p,.11))
        box(742,172,465,350,p,'roundRect')
        box(746,176,457,342,paper,'roundRect')
        box(746,242,457,3,p)
        for(let j=0;j<3;j++)disk(781+j*32,210,9,[p,s,a][j])
        text('>_',788,258,369,184,128,p,true,-1,true)
        box(792,446,265,12,p);box(792,474,153,10,s)
        cover()
        break
      case 'grid-memo':
        grid(mix(bg,ink,.09))
        for(let n=0;n<6;n++){
          const height=[112,198,157,264,347,415][n]
          box(713+81*n,556-height,57,height,n===5?s:mix(bg,s,.22+n*.1))
        }
        box(698,572,500,3,muted)
        cover()
        break
      case 'iso-block': {
        dotGrid(1034,63,muted)
        for(const [cx,cy,c] of [[872,406,p],[1073,406,s],[973,230,a]]){
          for(const dir of [-1,1])shape(cx+(dir===1?0:-90),cy-10,90,122,mix(c,ink,dir===1?.22:.07))
          shape(cx-90,cy+61,180,101,mix(c,ink,.15),'diamond')
          shape(cx-90,cy-62,180,103,mix(c,paper,.32),'diamond')
        }
        cover()
        break
      }
      case 'journal': case 'diary': case 'notebook': case 'kraft-note': case 'mint-note': case 'sepia-book': {
        const book=style==='sepia-book'
        if(style==='journal')grid(mix(p,bg,.85),80)
        if(style==='notebook'||style==='mint-note'){dotGrid(75,554,mix(p,bg,.32));dotGrid(1028,74,p)}
        box(111,95,1098,571,mix(p,bg,.68),'roundRect')
        box(91,73,1098,571,mix(paper,bg,book?.6:.18),book?'rect':'roundRect')
        if(book){
          box(113,74,15,570,p);box(143,74,4,570,p)
          box(914,73,93,254,p);box(192,525,546,4,p)
        }else{
          for(let n=0;n<8;n++){disk(130,135+n*60,10,bg);box(75,130+n*60,55,8,muted,'roundRect')}
          streak(852,63,215,46,mix(s,paper,.25),8)
          if(style==='diary')for(let n=0;n<8;n++)box(177,182+54*n,948,2,mix(s,paper,.62))
          disk(1058,455,71,mix(bg,s,.54))
          text(folio,992,412,132,96,65,ink,true,-1,false,true)
        }
        cover(198,135,685)
        break
      }
      case 'ink-wash': case 'bamboo-note': {
        disk(977,220,86,style==='ink-wash'?'C84938':s)
        for(const [x,y,w] of [[685,294,430],[907,329,346],[747,412,343]]){
          shape(x,y,w,613-y,mix(bg,ink,(y-213)/260),'triangle')
        }
        for(let n=0;n<4;n++)box(746+n*38,620+n*16,462-n*90,3,muted)
        if(style==='bamboo-note')for(let n=0;n<4;n++)box(1144,43+n*95,17,90,p)
        cover()
        break
      }
      case 'ink-grid': case 'editorial': case 'mono-editorial':
        if(style==='ink-grid')grid(mix(bg,ink,.07),80)
        box(68,75,1144,6,ink);box(68,645,1144,3,ink)
        if(style==='editorial')box(782,103,428,517,a)
        text(folio,775,132,438,435,302,style==='editorial'?paper:ink,true,-1,false,true)
        items.at(-1).font='serif'
        box(803,567,362,9,style==='editorial'?paper:ink)
        cover()
        break
      case 'collage': case 'paper-cut':
        streak(761,120,376,469,p,-7);streak(794,142,366,449,paper,8)
        disk(978,339,146,style==='paper-cut'?s:a)
        shape(794,328,327,193,ink,'triangle',-8)
        streak(845,101,194,54,mix(bg,s,.66),-10)
        for(let n=0;n<9;n++)disk(792+n*42,550+n*6,12,bg)
        cover()
        break
      case 'sunlit': case 'classic':
        disk(969,338,193,mix(bg,s,.72));disk(969,338,139,s)
        for(let n=0;n<4;n++)box(727+n*21,365+n*44,482-n*42,30+n*3,mix(bg,p,n/4))
        if(style==='sunlit')confetti()
        cover()
        break
      case 'toy': case 'coral-class': case 'clay-soft': case 'candy': {
        confetti()
        const coral=style==='coral-class'
        if(style==='candy'){
          streak(958,338,34,271,ink,12)
          for(let n=0;n<5;n++)disk(987,297,175-n*33,[a,paper,s,paper,p][n])
        }else if(style==='clay-soft'){
          circleGradient(985,294,148,p,bg)
          shape(846,408,315,112,s,'roundRect',-14)
          circleGradient(799,395,66,a,paper)
        }else{
          shape(795,207,176,176,coral?'FF766B':p,'roundRect',-10)
          disk(1070,297,90,coral?s:a)
          shape(795,404,364,115,coral?ink:s,'roundRect')
          disk(872,292,19,paper);disk(1067,292,19,paper)
        }
        cover()
        break
      }
      default:cover()
    }
    return true
  }
  return {palette,draw}
})()
