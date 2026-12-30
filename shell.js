// Avoid replacing records under an open editor: the form may refer to an array position.
let pendingStudioState=false
function refreshStudioState(){
  if(!pendingStudioState||$('#modal').open||[5,6,7,12,13,14,15,16].includes(page))return
  const saved=localStorage.getItem(storeKey)
  if(!saved)return
  const value=JSON.parse(saved)
  if(!value?.roles||!value?.lib||!value?.projs)return
  state=value
  StudioHome.initCourses()
  pendingStudioState=false
  if(!activeRole())setRole(0)
}
window.addEventListener('storage',ev=>{
  if(ev.storageArea!==localStorage||!ev.key?.startsWith('yanke-studio-'))return
  if(ev.key===storeKey&&ev.newValue)pendingStudioState=true
  if($('#modal').open||[5,6,7,12,13,14,15,16].includes(page)){
    if(pendingStudioState)toast('另一标签页已修改数据，请返回工作台同步后再编辑')
    return
  }
  refreshStudioState()
  if(document.activeElement?.matches('textarea,input,select'))return
  render()
})

