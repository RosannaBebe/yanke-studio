
function layoutPicker(){
  return `<div class="layout-choice" role="group" aria-label="工作台布局">${[['B','选题优先'],['C','三栏并排']].map(([key,title])=>
    `<button onclick="selectStudioLayout('${key}')" aria-label="方案 ${key} · ${title}" title="方案 ${key} · ${title}" aria-pressed="${studioLayout()===key}">${key}<span>${title}</span></button>`).join('')}</div>`
}
function selectStudioLayout(key){
  if(page!==0||key===studioLayout())return
  const url=new URL(location.href)
  url.searchParams.set('layout',key)
  url.hash=''
  try{history.replaceState(null,'',url)}
  catch{location.assign(url);return}
  const prompt=document.getElementById('request')?.value
  render()
  if(prompt&&document.getElementById('request'))document.getElementById('request').value=prompt
  document.querySelector(`.layout-choice [aria-pressed="true"]`)?.focus({preventScroll:true})
}
// Avoid replacing records under an open editor: the form may refer to an array position.
let pendingStudioState=false
function refreshStudioState(){
  if(!pendingStudioState||$('#modal').open||[5,6,7].includes(page))return
  const saved=localStorage.getItem(storeKey)
  if(!saved)return
  const value=JSON.parse(saved)
  if(!value?.roles||!value?.lib||!value?.projs)return
  state=value
  pendingStudioState=false
  if(!activeRole())setRole(0)
}
window.addEventListener('storage',ev=>{
  if(ev.storageArea!==localStorage||!ev.key?.startsWith('yanke-studio-'))return
  if(ev.key===storeKey&&ev.newValue)pendingStudioState=true
  if($('#modal').open||[5,6,7].includes(page)){
    if(pendingStudioState)toast('另一标签页已修改数据，请返回工作台同步后再编辑')
    return
  }
  refreshStudioState()
  if(document.activeElement?.matches('textarea,input,select'))return
  render()
})

