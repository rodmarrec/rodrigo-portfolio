// Shared "Email me" button: the address is assembled here so it isn't sitting in the page as plain text.
(()=>{
const EMAIL=['romarron01','gmail.com'].join('@');
let t;
function toast(msg){let el=document.getElementById('toast');if(!el){el=document.createElement('div');el.id='toast';el.setAttribute('role','status');document.body.append(el)}
  el.textContent=msg;el.classList.add('show');clearTimeout(t);t=setTimeout(()=>el.classList.remove('show'),3200)}
async function copyEmail(){let ok=false;try{await navigator.clipboard.writeText(EMAIL);ok=true}catch(_){try{const ta=document.createElement('textarea');ta.value=EMAIL;ta.style.position='fixed';ta.style.opacity='0';document.body.append(ta);ta.select();ok=document.execCommand('copy');ta.remove()}catch(_){}}
  toast(ok?'Email copied to your clipboard: '+EMAIL+'. Talk soon!':'Here\u2019s my email: '+EMAIL)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-email]');if(b){e.preventDefault();copyEmail()}});
window.RM={toast,copyEmail};
})();
