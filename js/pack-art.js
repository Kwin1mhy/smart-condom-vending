// drawing: one box and one sachet, light from upper left
let uid=0;
function pack(p){const u='g'+(uid++),[a,b]=p.c;return `
<defs><linearGradient id="${u}" x2="1" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>
<linearGradient id="${u}k" x2="1" y2="1"><stop stop-color="#f3e6cf"/><stop offset="1" stop-color="#dcc6a0"/></linearGradient>
<linearGradient id="${u}s" x2="1"><stop stop-color="#fff" stop-opacity=".28"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset=".8" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#000" stop-opacity=".12"/></linearGradient>
<clipPath id="${u}c"><rect x="104" y="14" width="122" height="152"/></clipPath><clipPath id="${u}d"><path d="M12 66h98v100H12z"/></clipPath></defs>
<path d="M14 166h232l14 9H40z" fill="#000" opacity=".13"/>
<path d="M226 14l18 9v136l-18 7z" fill="${b}"/><path d="M226 119l18-5v45l-18 7z" fill="#c2aa82"/>
<g clip-path="url(#${u}c)"><rect x="104" y="14" width="122" height="152" fill="url(#${u})"/><path d="M104 104q61 44 122 0v62H104z" fill="url(#${u}k)"/><path d="M104 104q61 44 122 0" fill="none" stroke="#d9ad66" stroke-width="3"/></g>
<g font-family="Anuphan,sans-serif" text-anchor="middle" font-weight="600"><text x="166" y="56" font-size="29" fill="#ecc98f" letter-spacing="1">FYBB</text><text x="166" y="84" font-size="15" fill="#fff">${p.mm} mm</text></g>
<g><path d="M12 66h98v100H12z" fill="url(#${u})"/><g clip-path="url(#${u}d)"><path d="M12 132q49 30 98 0v40H12z" fill="url(#${u}k)"/><path d="M12 132q49 30 98 0" fill="none" stroke="#d9ad66" stroke-width="2.5"/><circle cx="61" cy="112" r="33" fill="none" stroke="#fff" stroke-opacity=".2" stroke-width="5"/><path d="M12 66h98v100H12z" fill="url(#${u}s)"/></g>
<path d="M12 73h98M12 159h98" stroke="#fff" stroke-opacity=".35" stroke-width="1.5" stroke-dasharray="2 3"/>
<g font-family="Anuphan,sans-serif" text-anchor="middle" font-weight="600"><text x="61" y="107" font-size="22" fill="#ecc98f" letter-spacing="1">FYBB</text><text x="61" y="126" font-size="12" fill="#fff">${p.mm} mm</text></g></g>`}
$('hero').insertAdjacentHTML('beforeend',`<svg class="flat" id="hflat" viewBox="0 0 262 180" aria-hidden="true">${pack(P[0])}</svg>`);
$('cards').innerHTML=P.map(p=>`<article class="card" data-k="${p.k}"><button class="pic" data-view="${p.k}" aria-label="หมุนดูกล่อง ${nm(p)} แบบสามมิติ">${p.tag?`<span class="hit">${p.tag}</span>`:''}<span class="left num" id="s${p.k}"></span><svg class="flat" viewBox="0 0 262 180" aria-hidden="true">${pack(p)}</svg><canvas class="gl3" id="c${p.k}" width="520" height="520"></canvas><span class="see">หมุนดูทุกมุม</span></button><h3>${nm(p)}</h3><span class="slot">สล็อตช่อง ${p.k}</span><p>${p.d}</p><div class="price num"><span id="p${p.k}">${p.price}</span> <small>บาท</small></div><button class="add" id="add${p.k}" data-add="${p.k}">เลือกรายการนี้</button></article>`).join('');
