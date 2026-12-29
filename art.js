
const paths={
memory:'M3 6a9 3 0 1 0 18 0 9 3 0 1 0-18 0v12a9 3 0 0 0 18 0V6M3 12a9 3 0 0 0 18 0',
catalogue:'M3 4h4v16H3zM10 4h4v16h-4zM16 5l4-1 3 15-4 1z',
home:'M3 4h7v7H3zM14 4h7v7h-7zM3 15h7v6H3zM14 15h7v6h-7z',
book:'M12 6Q8 3 2 5v15q6-2 10 0 4-2 10 0V5q-6-2-10 1v14',
folder:'M2 19V5q0-1 2-1h6l2 3h8q2 0 2 2v10q0 1-2 1H4q-2 0-2-1M2 10h20',
ppt:'M3 4h18v13H3zM1 4h22M12 17v5m-5 0 5-4 5 4M7 13l3-3 3 2 4-5',
quiz:'M5 3h14q1 0 1 2v15q0 1-2 1H6q-2 0-2-2V5q0-2 1-2M8 8h8M8 12h4M8 16h2m3 0 1.5 1.5 3-3',
img:'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2M3 17l5-5 3 3 5-6 5 5M9 8a1.4 1.4 0 1 0-2.8 0a1.4 1.4 0 1 0 2.8 0',
users:'M15 21v-2q0-5-6-5t-6 5v2M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M16 4q6 3 0 7m2 4q4 1 3 6',
shield:'M12 2 3 6l1 8q1 5 8 8 7-3 8-8l1-8zM8 12l3 3 5-6',
plus:'M5 12h14M12 5v14',x:'M6 6l12 12m0-12L6 18',chev:'M9 6l6 6-6 6',down:'M6 9l6 6 6-6',check:'M4 12l5 5 11-11',
search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6',
foldNav:'M11 5h10M11 12h10M11 19h10M6.5 8.5 3 12l3.5 3.5',
hamburger:'M3 5h18M3 12h18M3 19h18',
bell:'M4 17c4-4-2-13 8-13s4 9 8 13H4M10 20q2 3 4 0M12 2v2',
reset:'M4 3v6h6M4 9a9 9 0 1 1 0 7',
help:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M9 9a3 3 0 1 1 4 3q-1 .5-1 2m0 3v.2',
file:'M5 2h9l5 5v15H5zM14 2v6h5M9 12h6M9 16h4',
eye:'M2 12q10-16 20 0-10 16-20 0M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
pen:'M4 20l1-5L17 3q1-1 2 0l2 2q1 1 0 2L9 19zM15 5l4 4M13 20h8',
clock:'M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0M12 6v6l4 2',
spark:'M10 4q.5 8 8 9-7 1-8 9-1-8-8-9 7.5-1 8-9M19 2v6m-3-3h6',
layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
send:'M2 11 22 2l-8 20-3-8zM11 14 22 2',
download:'M12 3v12m-5-5 5 5 5-5M3 16v5h18v-5',play:'M6 3l14 9-14 9z',
message:'M5 4h14q2 0 2 2v11q0 2-2 2H9l-6 3V6q0-2 2-2M8 9h8m-8 5h5',
pulse:'M2 12h5l3-8 4 16 3-8h5',calendar:'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16',
star:'M12 2l3 7 7 .6-5.5 5 1.5 7-6-4-6 4 1.5-7-5.5-5L9 9z',
bars:'M4 20v-6m7 6V4m7 16V9',trash:'M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3M10 10v7m4-7v7',
cap:'M2 9l10-5 10 5-10 5zM6 11v6q6 5 12 0v-6M22 9v7',
swap:'M3 7h17l-4-4M21 17H4l4 4',
target:'M21 12a9 9 0 1 1-9-9M17 12a5 5 0 1 1-5-5M12 12 21 3M17 3v4h4',
list:'M8 5h13M8 12h13M8 19h13M3 5h.5M3 12h.5M3 19h.5'
}
function I(name,size=18){return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="${paths[name]}"/></svg>`}
const logo=`<svg width="35" height="36" viewBox="0 0 38 38" fill="none"><path d="M2 10 18 2l17 8-16 8Z" fill="#5976ff"/><path d="M2 10v17l15 8V18Z" fill="#2942d6"/><path d="m21 20 15-8v8l-15 8Z" fill="#3961ff"/><path d="m21 30 15-8v5l-15 8Z" fill="#789afa"/><path d="m10 6 16 8 4-2L14 4Z" fill="#91beff"/></svg>`
let artNum=0
function art(n=0){
let k='a'+artNum++,[a,b,c]=[['#263abb','#778bff','#96efff'],['#047877','#36c3af','#baffd5'],['#6839bf','#b486ff','#ffe0ff'],['#b24619','#ff9c54','#ffed83']][n%4]
let scene=[
`<g stroke="#fff" stroke-opacity=".84" stroke-width=".6"><path fill="url(#${k}w)" d="M19 22 36 13 53 22 36 31Z"/><path fill="${c}" fill-opacity=".66" d="M19 22 36 31v19l-17-9Z"/><path fill="${a}" fill-opacity=".35" d="M53 22 36 31v19l17-9Z"/><path fill="#fff" opacity=".7" d="M27 28 36 23 45 28 36 33Z"/><path fill="${b}" d="M27 28v10l9 5V33Z"/><path fill="${c}" d="M45 28v10l-9 5V33Z"/></g><ellipse cx="36" cy="32" rx="30" ry="9" transform="rotate(-28 36 32)" stroke="#fff" stroke-opacity=".7" fill="none"/><circle cx="57" cy="17" fill="white" r="2"/>`,
`<g transform="rotate(-10 36 32)"><rect x="14" y="14" rx="3" width="42" height="34" fill="url(#${k}w)"/><path stroke="${a}" stroke-width="4" d="M23 41v-9m9 9V27m9 14V20" opacity=".68"/><path d="m18 35 10-9 6 4 18-16" fill="none" stroke="white" stroke-width="2.6"/></g><circle cx="51" cy="39" r="10" fill="${c}" opacity=".7"/>`,
`<g stroke="#fff" stroke-opacity=".7">${[39,31,23].map((y,i)=>`<path fill="url(#${k}w)" opacity="${.55+i*.2}" d="M12 ${y}l24-12 24 12-24 12Z"/>`).join('')}</g><path d="M36 14q0 9 9 9-9 0-9 9 0-9-9-9 9 0 9-9" fill="${a}"/>`,
`<circle cx="36" cy="31" r="18" fill="url(#${k}w)"/><path d="M31 22 46 31 31 40Z" fill="${b}"/>`
][n%4]
return `<svg class="cover" viewBox="0 0 72 60" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="${k}" x2="1" y2=".8"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient><linearGradient id="${k}w" x2="1" y2=".7"><stop stop-color="#fff"/><stop offset="1" stop-color="${c}"/></linearGradient></defs><rect width="72" height="60" fill="url(#${k})"/><g stroke="#fff" stroke-opacity=".12" fill="none"><path d="m-5 45 80-40m-80 50 80-40M0 0l80 40M0 10l80 40M0 20l80 40"/><circle cx="63" cy="56" r="33"/></g>${scene}<path d="M11 9v6m-3-3h6m46 32v4m-2-2h4" stroke="white" opacity=".8"/></svg>`
}

