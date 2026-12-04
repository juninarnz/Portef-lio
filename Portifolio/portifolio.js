(function(){
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function(s){return document.querySelector(s)}, $$ = function(s){return [].slice.call(document.querySelectorAll(s))};

  /* Loader */
  var ld=$('#loader'), ldt=$('#ldtxt');
  ['Iniciando','Montando','Pronto'].forEach(function(w,i){setTimeout(function(){ldt.textContent=w},reduce?0:i*750)});
  setTimeout(function(){ld.classList.add('done')},reduce?200:2400);

  /* Estrelas */
  var cv=$('#stars'), cx=cv.getContext('2d'), W,H,stars=[],shoot=[],mx=0,my=0;
  function size(){W=cv.width=innerWidth;H=cv.height=innerHeight;stars=[];for(var i=0;i<Math.min(170,W*H/9000);i++)stars.push({x:Math.random()*W,y:Math.random()*H,r:Math.random()*1.4+.2,z:Math.random()*.8+.2,t:Math.random()*6})}
  size(); addEventListener('resize',size);
  addEventListener('mousemove',function(e){mx=(e.clientX/innerWidth-.5);my=(e.clientY/innerHeight-.5)},{passive:true});
  function draw(t){
    cx.clearRect(0,0,W,H);
    stars.forEach(function(s){
      var a=.4+.6*Math.abs(Math.sin(t/1200*s.z+s.t));
      cx.fillStyle='rgba(190,210,255,'+a+')';
      cx.beginPath();cx.arc(s.x+mx*-24*s.z,s.y+my*-24*s.z,s.r,0,6.3);cx.fill();
    });
    if(!reduce&&Math.random()<.008)shoot.push({x:Math.random()*W,y:Math.random()*H*.4,l:0});
    shoot=shoot.filter(function(s){
      s.x+=9;s.y+=5;s.l++;
      var g=cx.createLinearGradient(s.x,s.y,s.x-90,s.y-50);g.addColorStop(0,'rgba(180,210,255,.9)');g.addColorStop(1,'transparent');
      cx.strokeStyle=g;cx.lineWidth=1.5;cx.beginPath();cx.moveTo(s.x,s.y);cx.lineTo(s.x-90,s.y-50);cx.stroke();
      return s.l<60;
    });
    if(!reduce)requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);

  /* Digitação */
  var words=['React','JavaScript','Interfaces modernas','Front-end & Back-end'],w=0,c=0,del=false,el=$('#typed');
  function tick(){
    var wd=words[w]; el.textContent=wd.slice(0,c);
    if(!del&&c===wd.length){del=true;return setTimeout(tick,1500)}
    if(del&&c===0){del=false;w=(w+1)%words.length}
    c+=del?-1:1; setTimeout(tick,del?40:90);
  }
  reduce?(el.textContent=words[0]):tick();

  /* Crachá pendurado (pêndulo arrastável) */
  var swing=$('#swing'), badge=$('#badge'), ang=reduce?0:.35, vel=0, drag=false, tgt=0, ox=0;
  function phys(){
    if(drag){ vel=0; ang+= (tgt-ang)*.35; }
    else { vel+= -ang*.012; vel*=.985; ang+=vel; }
    swing.style.transform='rotate('+(ang*57.3)+'deg)';
    requestAnimationFrame(phys);
  }
  phys();
  function pdown(e){drag=true;ox=e.clientX;e.preventDefault&&e.preventDefault();badge.setPointerCapture&&badge.setPointerCapture(e.pointerId)}
  function pmove(e){if(!drag)return;var r=$('#lanyard').getBoundingClientRect();var dx=e.clientX-(r.left+r.width/2);tgt=Math.max(-1.1,Math.min(1.1,Math.atan2(dx,300)))}
  function pup(){if(!drag)return;drag=false;vel=(tgt-ang)*.08}
  badge.addEventListener('pointerdown',pdown);addEventListener('pointermove',pmove);addEventListener('pointerup',pup);

  /* Revelar + contadores */
  function countUp(b){var to=+b.dataset.count,suf=b.dataset.suffix||'',t0=null;
    function s(t){if(!t0)t0=t;var k=Math.min((t-t0)/1300,1);b.textContent=Math.round(to*(1-Math.pow(1-k,3)))+suf;if(k<1)requestAnimationFrame(s)}
    reduce?(b.textContent=to+suf):requestAnimationFrame(s)}
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;
    e.target.classList.add('in');e.target.querySelectorAll('[data-count]').forEach(countUp);io.unobserve(e.target)})},{threshold:.15});
  $$('.reveal').forEach(function(n){io.observe(n)});

  /* Progresso, topo, link ativo */
  var links=$$('#menu a'), secs=links.map(function(a){return document.querySelector(a.getAttribute('href'))}), prog=$('#progress'), totop=$('#totop');
  function sc(){var h=document.documentElement,mx2=h.scrollHeight-h.clientHeight;
    prog.style.width=(mx2>0?h.scrollTop/mx2*100:0)+'%';totop.classList.toggle('show',h.scrollTop>600);
    var y=h.scrollTop+200,cur=0;secs.forEach(function(s,i){if(s&&s.offsetTop<=y)cur=i});
    links.forEach(function(a,i){a.classList.toggle('active',i===cur)})}
  addEventListener('scroll',sc,{passive:true});sc();
  totop.onclick=function(){scrollTo({top:0,behavior:reduce?'auto':'smooth'})};

  /* Abas */
  $('#tabs').addEventListener('click',function(e){var b=e.target.closest('.tab');if(!b)return;
    $$('.tab').forEach(function(x){x.classList.remove('on')});b.classList.add('on');
    $$('.panel').forEach(function(x){x.classList.toggle('on',x.id===b.dataset.p)})});

  /* Inclinação 3D */
  if(!reduce&&matchMedia('(hover:hover)').matches){
    $$('.card').forEach(function(c){
      c.addEventListener('mousemove',function(e){var r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
        c.style.transform='perspective(700px) rotateY('+(x*8)+'deg) rotateX('+(-y*8)+'deg) translateY(-6px)'});
      c.addEventListener('mouseleave',function(){c.style.transform=''})});
  }

  /* Modal de projeto (lê os dados do próprio card) */
  var modal=$('#modal'), btns=modal.querySelectorAll('.mbtns a');
  $$('.more').forEach(function(b){b.onclick=function(){
    var card=b.closest('.card'), th=card.querySelector('.thumb'), mt=$('#mt');
    $('#mh').textContent=card.querySelector('h3').textContent;
    $('#mp').textContent=card.querySelector('p').textContent;
    $('#ms').innerHTML=card.querySelector('.stack').innerHTML;
    mt.className=th.className; mt.innerHTML=th.innerHTML;
    [card.dataset.site,card.dataset.code].forEach(function(u,i){
      btns[i].style.display=u?'':'none'; if(u)btns[i].href=u});
    modal.classList.add('open')}});
  function closeM(){modal.classList.remove('open')}
  $('#mx').onclick=closeM;modal.addEventListener('click',function(e){if(e.target===modal)closeM()});
  addEventListener('keydown',function(e){if(e.key==='Escape')closeM()});

  /* Formulário (gera link de e-mail) */
  $('#form').addEventListener('submit',function(e){
    e.preventDefault();
    var to=$('#email').textContent,s=encodeURIComponent('Contato pelo portfólio - '+$('#n').value),
        b=encodeURIComponent($('#m').value+'\n\n'+$('#n').value+' ('+$('#e').value+')');
    $('#status').innerHTML='Pronto! <a href="mailto:'+to+'?subject='+s+'&body='+b+'">Clique aqui para abrir seu e-mail</a> e enviar.';
  });

  /* Copiar e-mail */
  var cp=$('#copy');cp.onclick=function(){
    function ok(){cp.textContent='Copiado!';setTimeout(function(){cp.textContent='Copiar'},1800)}
    try{navigator.clipboard.writeText($('#email').textContent).then(ok,function(){cp.textContent='Copie manualmente'})}catch(x){cp.textContent='Copie manualmente'}};

  /* FAB */
  var fab=$('#fab'),fb=$('#fabBtn');
  fb.onclick=function(e){e.stopPropagation();var o=fab.classList.toggle('open');fb.setAttribute('aria-expanded',o)};
  document.addEventListener('click',function(e){if(!fab.contains(e.target)){fab.classList.remove('open');fb.setAttribute('aria-expanded',false)}});
})();