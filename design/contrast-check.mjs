// Usage: node contrast-check.mjs   (checks every pair in design.md; exits 1 on failure)
const L=h=>{const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]};
const R=(a,b)=>{const x=L(a),y=L(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const light={bg:'#FFFDF8',surface:'#F6EFE4',slot:'#EFE9DD',aff:'#FFF4D6',text:'#231F1B',muted:'#5B534B',border:'#8A7F73',accent:'#B03A1A',onAccent:'#FFFFFF',focus:'#1A4FC4',error:'#B3261E'};
const dark={bg:'#1A1714',surface:'#25211D',slot:'#2C2722',aff:'#2E2819',text:'#F2EBE1',muted:'#B8AD9F',border:'#7C7166',accent:'#F08A62',onAccent:'#1A1714',focus:'#8AB4FF',error:'#FF8A80'};
let bad=0;
for(const [n,t] of [['light',light],['dark',dark]]){
 const pairs=[['text','bg',4.5],['text','surface',4.5],['text','aff',4.5],['muted','bg',4.5],['muted','surface',4.5],['muted','slot',4.5],
  ['accent','bg',4.5],['accent','surface',4.5],['accent','aff',4.5],['onAccent','accent',4.5],['error','bg',4.5],
  ['border','bg',3],['border','surface',3],['focus','bg',3],['focus','surface',3]];
 for(const [f,b,min] of pairs){const r=R(t[f],t[b]);const ok=r>=min;if(!ok)bad++;console.log(n,f,'on',b,r.toFixed(2),'min',min,ok?'PASS':'FAIL')}
}
process.exit(bad?1:0);
