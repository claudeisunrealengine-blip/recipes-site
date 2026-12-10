(function(){
var f=document.getElementById('filters');if(!f)return;
var cards=[].slice.call(document.querySelectorAll('#results .card'));
var p=new URLSearchParams(location.search);
['q','diet','time'].forEach(function(k){if(f.elements[k]&&p.get(k))f.elements[k].value=p.get(k)});
function run(){
 var q=f.elements.q.value.trim().toLowerCase(),d=f.elements.diet.value,t=+f.elements.time.value||0,n=0;
 cards.forEach(function(c){
  var ok=(!q||c.dataset.text.indexOf(q)>-1)&&(!d||(' '+c.dataset.diet+' ').indexOf(' '+d+' ')>-1)&&(!t||+c.dataset.mins<=t);
  c.hidden=!ok;if(ok)n++});
 document.getElementById('count').textContent=n+(n===1?' recipe':' recipes');
 document.getElementById('empty').hidden=n>0}
f.addEventListener('input',run);
f.addEventListener('submit',function(e){e.preventDefault();run()});
run()})();
