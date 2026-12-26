/* PC111 receiver frequency presentation guard. Never calls tuning/profile/decoder setters. */
(()=>{'use strict';if(window.DNXFrequencyDisplayGuard)return;const selector='#openwebrx-panel-receiver .webrx-actual-freq',bound=new WeakSet();let pending=false,repairs=0;
const css=document.createElement('style');css.id='dnx-frequency-display-guard-css';css.textContent=`
${selector}{direction:ltr!important;unicode-bidi:isolate!important;word-spacing:normal!important}
${selector} .dnx-frequency-layout{display:inline-grid;grid-template-columns:13ch 4ch!important;align-items:baseline!important;justify-content:start!important;width:17ch!important;gap:0!important;direction:ltr!important;unicode-bidi:isolate!important}
${selector} .dnx-frequency-number,${selector} .dnx-frequency-unit{position:static!important;float:none!important;clear:none!important;inset:auto!important;transform:none!important;direction:ltr!important;unicode-bidi:isolate!important;white-space:pre!important;word-spacing:normal!important;vertical-align:baseline!important}
${selector} .dnx-frequency-number{display:block!important;box-sizing:border-box!important;width:13ch!important;min-width:13ch!important;max-width:13ch!important;text-align:right!important}
${selector} .dnx-frequency-unit{display:block!important;box-sizing:border-box!important;width:4ch!important;min-width:4ch!important;max-width:4ch!important;text-align:left!important}
${selector} .dnx-frequency-number>span{display:inline-block!important;position:static!important;float:none!important;clear:none!important;inset:auto!important;width:1ch!important;min-width:1ch!important;max-width:1ch!important;box-sizing:border-box!important;vertical-align:baseline!important;text-align:center!important}
${selector} .dnx-frequency-layout::before,${selector} .dnx-frequency-layout::after,${selector} .dnx-frequency-number::before,${selector} .dnx-frequency-number::after,${selector} .dnx-frequency-number>span::before,${selector} .dnx-frequency-number>span::after,${selector} .dnx-frequency-unit::before,${selector} .dnx-frequency-unit::after{content:none!important}
`;(document.head||document.documentElement).append(css);
function guard(e,cls){if(!e)return;if(cls&&!e.classList.contains(cls))e.classList.add(cls);if(!e.classList.contains('notranslate'))e.classList.add('notranslate');if(e.getAttribute('translate')!=='no')e.setAttribute('translate','no')}
function expected(w){const f=Number(w.frequency),p=Number(w.precision);if(!Number.isFinite(f)||f<0||!Number.isInteger(p))return null;const exponent=f===0?0:Math.floor(Math.log10(f)/3)*3,places=Math.max(0,exponent-p);if(places>20)return null;const unit=Object.keys(w.suffixes||{}).find(k=>w.suffixes[k]===exponent);if(unit===undefined)return null;return{number:(f/10**exponent).toLocaleString(undefined,{maximumFractionDigits:places,minimumFractionDigits:places}),unit:' '+unit+'Hz'}}
function syncOne(e){const w=window.jQuery&&jQuery(e).data('frequencyDisplay');if(!w)return;const value=expected(w),layout=w.displayContainer?.[0],number=w.digitContainer?.[0],unit=w.unitContainer?.[0],input=w.inputGroup?.[0];if(!value||!layout||!number||!unit)return;guard(e);guard(layout,'dnx-frequency-layout');guard(number,'dnx-frequency-number');guard(unit,'dnx-frequency-unit');
// Retain the native containers and their event handlers; only repair their presentation children.
const rootNodes=[...e.childNodes];if(layout.parentNode!==e||rootNodes.some(n=>n!==layout&&n!==input)){for(const n of rootNodes)if(n!==layout&&n!==input)n.remove();if(layout.parentNode!==e)e.insertBefore(layout,e.firstChild);repairs++}
if(layout.childNodes.length!==2||layout.childNodes[0]!==number||layout.childNodes[1]!==unit){layout.replaceChildren(number,unit);repairs++}
const chars=[...value.number],nodes=[...number.childNodes];let bad=nodes.length!==chars.length||!Array.isArray(w.digits)||w.digits.length!==chars.length;
if(!bad)bad=nodes.some((n,i)=>n.nodeType!==1||n.tagName!=='SPAN'||n!==w.digits[i]?.[0]||n.textContent!==chars[i]||n.childNodes.length!==1||n.firstChild?.nodeType!==3||n.classList.contains('digit')!==/^[0-9]$/.test(chars[i]));
if(bad){const spans=chars.map(char=>{const n=document.createElement('span');n.textContent=char;if(/^[0-9]$/.test(char))n.className='digit';return n});number.replaceChildren(...spans);w.digits=spans.map(n=>jQuery(n));repairs++}
for(const n of number.children)guard(n);
if(unit.textContent!==value.unit||unit.childNodes.length!==1||unit.firstChild?.nodeType!==3){unit.textContent=value.unit;repairs++}
if(!bound.has(e)){bound.add(e);new MutationObserver(schedule).observe(e,{childList:true,subtree:true,characterData:true})}}
function sync(){pending=false;document.querySelectorAll(selector).forEach(syncOne)}
function schedule(){if(pending)return;pending=true;queueMicrotask(sync)}
function start(){sync();new MutationObserver(changes=>{if(changes.some(c=>[...c.addedNodes].some(n=>n.nodeType===1&&(n.matches?.(selector)||n.querySelector?.(selector)))))schedule()}).observe(document.body,{childList:true,subtree:true});setInterval(schedule,500)}
window.DNXFrequencyDisplayGuard=Object.freeze({version:'1',refresh:sync,snapshot:()=>({repairs,displays:[...document.querySelectorAll(selector)].map(e=>{const w=window.jQuery&&jQuery(e).data('frequencyDisplay');return{frequency:w?.frequency,precision:w?.precision,text:w?.displayContainer?.text(),expected:w?expected(w):null}})})});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
