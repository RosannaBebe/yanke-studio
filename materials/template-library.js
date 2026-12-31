// Stable theme indices are stored in course drafts. Append new entries, never reorder.
// 0–3 are the original Studio themes. The following 33 use the Weave library's
// public theme names, scene groups, style cues and colors. Subject tags are local.
const TemplateLibrary=(()=>{
  const subjects=["AI大模型开发","AI应用与智能体开发","AI具身智能机器人开发","AI嵌入式+机器人开发","AI测试","AI智能运维","AI视觉设计","AI视频与短剧创作","跨境电商运营","AI鸿蒙开发"]
  const scenes=["技术分享","产品发布","数据汇报","课堂教学","学习手帐","创意设计","少儿启蒙","人文阅读"]
  const palettes={
    "indigo-tech":"6366F1 22D3EE F472B6 0C0B26 181532 F8FAFC 94A3B8",
    "academy-blue":"2563EB 06B6D4 F59E0B E6F0FF FFFFFF 0F172A 64748B",
    "terminal-green":"22C55E A3E635 FACC15 06140F 0F1F18 ECFDF5 86A394",
    "architecture-purple":"8B5CF6 38BDF8 FB7185 190A2F 241339 F5F3FF A9A2C4",
    "warm-orange":"EA580C F59E0B 0EA5E9 FFE9D2 FFFFFF 1C1917 78716C",
    "minimal-white":"111827 6366F1 EF4444 F4F4F6 FFFFFF 111827 6B7280",
    "ocean-cyan":"0891B2 2DD4BF FBBF24 03202B 0B2530 ECFEFF 83B6C4",
    "rose-lab":"E11D48 A855F7 38BDF8 FFE1EC FFFFFF 23101A 8D6B7A",
    "graphite":"475569 F59E0B DC2626 15181D 1F2937 F8FAFC 9CA3AF",
    "lime-code":"65A30D 14B8A6 F97316 EAFBD0 FFFFFF 1A2E05 657B4A",
    "amber-welcome":"D97706 FBBF24 7C3AED FFF0B8 FFFFFF 431407 92610F",
    "steel-cert":"52667A 94A3B8 F43F5E DDE6EF FFFFFF 1E293B 64748B",
    "midnight-arch":"1E40AF 60A5FA FACC15 050B1F 101A35 EFF6FF 8FA3C8",
    "sepia-journal":"8B5E34 D6A96B 0F766E F1E0BF FFFFFF 3F2D1C 8C7257",
    "mint-diary":"059669 5EEAD4 F472B6 D2F4E8 FFFFFF 064E3B 4D8F80",
    "magenta-collage":"C026D3 FB7185 FACC15 F6D9FB FFFFFF 4A044E 92508F",
    "sky-toy":"0284C7 7DD3FC FB923C D8EDFF FFFFFF 0C4A6E 5B8BA8",
    "lemon-candy":"CA8A04 FDE047 EC4899 FFF4A3 FFFFFF 422006 8A7426",
    "iris-notes":"6D28D9 C4B5FD F59E0B EADCFF FFFFFF 2E1065 7C62A8",
    "clay-kraft":"9A3412 FB923C 166534 F7D9BF FFFFFF 431407 8F6349"
  }
  const entries=[
    ["xz-blue","蓝白课堂","课堂教学",[0,1,2,3,4,5,9],"蓝白 × 代码窗口","",""],
    ["xz-dark","深色终端","技术分享",[0,1,3,4,5,9],"藏蓝 × 终端命令","",""],
    ["xz-print","暖纸印刷","人文阅读",[4,6,7,8],"暖白 × 印刷留白","",""],
    ["xz-green","松绿研习","课堂教学",[0,1,2,3,4,5,6,7,8,9],"松绿 × 简约色块","",""],
    ["tech-share","深空蓝图","技术分享",[0,1,2,3,4,5,9],"深空蓝 × 蓝图网格","deep-sea","indigo-tech"],
    ["arch-design","极光架构","技术分享",[0,1,2,3,5,9],"星云紫 × 极光流光","aurora","architecture-purple"],
    ["code-live","极客终端","技术分享",[0,1,3,4,5,9],"终端绿 × 字符网格","terminal","terminal-green"],
    ["security-lab","石墨图纸","技术分享",[2,3,4,5,9],"石墨灰 × 工程蓝图","blueprint","graphite"],
    ["data-viz","深海数据","技术分享",[0,1,4,5,8],"深海青 × 网格纪要","grid-memo","ocean-cyan"],
    ["ai-lab","玫瑰积木","技术分享",[0,1,2,6,7,9],"玫瑰粉 × 等距积木","iso-block","rose-lab"],
    ["enterprise-arch","午夜蓝图","技术分享",[0,1,2,3,5,9],"午夜蓝 × 蓝图线框","deep-sea","midnight-arch"],
    ["holo-launch","全息玫瑰","产品发布",[0,1,6,7,8,9],"玫瑰粉 × 全息玻璃","holo-glass","rose-lab"],
    ["neon-launch","午夜霓虹","产品发布",[0,1,2,6,7,9],"午夜蓝 × 霓虹光环","neon-lab","midnight-arch"],
    ["iso-arch","等距积木","产品发布",[1,2,3,6,8,9],"学院蓝 × 等距积木","iso-block","academy-blue"],
    ["data-report","深海流光","数据汇报",[0,1,4,5,6,8],"深海青 × 极光流光","aurora","ocean-cyan"],
    ["board-review","石墨纪要","数据汇报",[0,1,2,3,4,5,8],"石墨灰 × 方格纪要","grid-memo","graphite"],
    ["bootcamp","学院点阵","课堂教学",[0,1,2,3,4,5,9],"学院蓝 × 点阵便笺","notebook","academy-blue"],
    ["biz-training","暖阳课堂","课堂教学",[1,2,6,7,8,9],"暖阳橙 × 圆角贴纸","sunlit","warm-orange"],
    ["onboarding","晨光入门","课堂教学",[0,1,4,5,6,8,9],"晨光金 × 干净留白","classic","amber-welcome"],
    ["cert-sprint","冷钢札记","课堂教学",[2,3,4,5,9],"冷钢灰 × 高对比细线","ink-grid","steel-cert"],
    ["interview","极简黑白","课堂教学",[0,1,4,5,6,9],"极简白 × 黑白画报","ink-grid","minimal-white"],
    ["study-journal","牛皮手帐","学习手帐",[2,3,4,5,8],"牛皮棕 × 网格手帐","journal","sepia-journal"],
    ["diary-log","薄荷日记","学习手帐",[1,4,6,7,8],"薄荷绿 × 横线日记","diary","mint-diary"],
    ["dotted-notes","鸢尾笔记","学习手帐",[0,1,4,6,7,9],"鸢尾紫 × 点阵便笺","notebook","iris-notes"],
    ["kraft-longform","陶土便签","学习手帐",[1,2,3,5,7,8],"陶土棕 × 牛皮便签","kraft-note","clay-kraft"],
    ["mint-review","薄荷便签","学习手帐",[0,1,4,6,8,9],"薄荷绿 × 点阵便签","mint-note","mint-diary"],
    ["lecture-ink","白纸水墨","人文阅读",[6,7,8],"素白 × 水墨横线","ink-wash","minimal-white"],
    ["bamboo-note","青柠竹简","人文阅读",[6,7,8],"青柠绿 × 横线竹纸","bamboo-note","lime-code"],
    ["classic-read","陶土旧书","人文阅读",[6,7,8],"陶土棕 × 旧书纸纹","sepia-book","clay-kraft"],
    ["collage-board","品红剪报","创意设计",[1,6,7,8],"品红底 × 撕纸剪报","collage","magenta-collage"],
    ["paper-cut-lab","陶土纸艺","创意设计",[2,6,7,8,9],"陶土棕 × 撕边纸片","paper-cut","clay-kraft"],
    ["editorial-mag","冷钢杂志","创意设计",[1,6,7,8,9],"冷钢灰 × 杂志衬线","editorial","steel-cert"],
    ["mono-poster","石墨画报","创意设计",[0,4,5,6,7,8],"石墨灰 × 黑白画报","mono-editorial","graphite"],
    ["toy-factory","晴空玩具厂","少儿启蒙",[1,2,3,6,7,9],"晴空蓝 × 几何积木","toy","sky-toy"],
    ["candy-notes","柠檬糖果","少儿启蒙",[1,2,6,7,8],"柠檬黄 × 圆角糖果","candy","lemon-candy"],
    ["clay-kids","蜜桃黏土","少儿启蒙",[2,6,7,8,9],"蜜桃粉 × 圆润黏土","clay-soft","rose-lab"],
    ["coral-class","晴空珊瑚","少儿启蒙",[1,2,3,6,7,8,9],"晴空蓝 × 珊瑚圆角","coral-class","sky-toy"]
  ].map(([key,name,scene,ids,mood,style,palette],id)=>({
    id,key,name,scene,mood,style,subjects:ids.map(i=>subjects[i]),
    colors:palette?palettes[palette].split(' '):null
  }))
  // Put the newly added styles first without changing stored selections.
  const gallery=[...entries.slice(4),...entries.slice(0,4)]
  function filter({subject='',scene='',query=''}={}){
    const words=query.trim().toLowerCase().split(/\s+/)
    return gallery.filter(t=>(!subject||t.subjects.includes(subject))&&(!scene||t.scene===scene)&&
      words.every(w=>[t.name,t.scene,t.mood,...t.subjects].join(' ').toLowerCase().includes(w)))
  }
  return {subjects,scenes,entries,filter}
})()
