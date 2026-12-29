/* Small compatibility helpers for embedded web views. */
(function(){
 if(!Object.fromEntries)Object.fromEntries=function(it){var obj=Object.create(null);Array.from(it).forEach(function(p){obj[p[0]]=p[1]});return obj};
 if(!Array.prototype.flat)Array.prototype.flat=function(){return Array.prototype.concat.apply([],this)};
 if(!Array.prototype.flatMap)Array.prototype.flatMap=function(fn,ctx){return this.map(fn,ctx).flat()};
 if(!String.prototype.replaceAll)String.prototype.replaceAll=function(a,b){return typeof a==='string'?this.split(a).join(b):this.replace(a,b)};
 if(!String.prototype.normalize)String.prototype.normalize=function(){return String(this)};
 if(!Element.prototype.replaceChildren)Element.prototype.replaceChildren=function(){this.innerHTML='';for(var a of arguments)this.append(a)};
 if(!Element.prototype.setPointerCapture)Element.prototype.setPointerCapture=function(){};
 if(window.Blob&&!Blob.prototype.text)Blob.prototype.text=function(){var blob=this;return new Promise(function(resolve,reject){var f=new FileReader();f.onload=function(){resolve(f.result)};f.onerror=reject;f.readAsText(blob)})};
 var modal=document.getElementById('modal');
 if(!modal.showModal){
   modal.showModal=function(){modal.classList.add('legacy');modal.open=true;modal.setAttribute('open','');modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true')};
   modal.close=function(){modal.open=false;modal.removeAttribute('open')};
   document.addEventListener('keydown',function(e){if(e.key==='Escape'&&modal.open){e.stopImmediatePropagation();modal.close()}});
 }
})();