// The model keeps stable identifiers. Only display strings are localized.
const languages=['zh-Hant','zh-Hans','en','ja','ko']
let language=languages[0]
try{const pref=localStorage.getItem('oma-language');if(languages.includes(pref))language=pref}catch{}
const termPattern=new RegExp(Object.keys(translations).sort((a,b)=>b.length-a.length).join('|'),'gu')
function tr(value){
 const i=languages.indexOf(language)-1
 if(i<0)return value
 const text=value.replace(termPattern,k=>translations[k][i])
 return language==='en'?text.replaceAll('　',' ').replaceAll('，',', ').replaceAll('。','. ').replaceAll('（',' (').replaceAll('）',')').replaceAll('：',': ').replaceAll('？','?'):text
}
function localize(root){
 if(language===languages[0])return
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT)
 for(let node=walker.nextNode();node;node=walker.nextNode()){
  if(!/[一-鿿]/u.test(node.data)||node.parentElement.closest('textarea,script,style,[translate=no],.anchor3,.hint3'))continue
  node.data=tr(node.data)
 }
 for(const el of root.querySelectorAll('[title],[placeholder],[aria-label]')){
  if(el.closest('[translate=no]'))continue
  for(const key of ['title','placeholder','aria-label'])if(el.hasAttribute(key))el.setAttribute(key,tr(el.getAttribute(key)))
 }
}
function localUI(){
 document.documentElement.lang=language
 document.title='Open Machining Agent · '+['模具工廠','模具工厂','Mold factory','金型工場','금형 공장'][languages.indexOf(language)]
 localize(document.querySelector('#app'))
 const host=document.querySelector('.pro footer')||document.querySelector('#app header')
 if(host){
  const picker=document.createElement('select')
  picker.className='languagePicker';picker.setAttribute('aria-label','Language');picker.translate=false
  languages.forEach((lang,i)=>picker.add(new Option(['繁體中文','简体中文','English','日本語','한국어'][i],lang,false,language===lang)))
  picker.onchange=()=>{
   language=picker.value
   try{localStorage.setItem('oma-language',language)}catch{}
   term='';q='';render()
  }
  host.append(picker)
 }
 if(professional)mFilter()
}
