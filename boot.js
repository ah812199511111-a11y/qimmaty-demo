window.addEventListener('hashchange',()=>route());route();
(function(){const q=new URLSearchParams(location.search).get('open');
const sub=()=>{openSubscribe('t1');document.getElementById('cp-code').value='QIMMA20';applyCoupon();document.querySelector('input[value=m4]').click();};
if(q==='sub')setTimeout(sub,300);
if(q==='pay'||q==='pay2'||q==='pay3'){setTimeout(()=>{sub();startPayment();document.getElementById('py-name').value='طالب تجريبي';document.getElementById('py-phone').value='01099900099';
 if(q==='pay2'){payConfirm();} if(q==='pay3'){payConfirm();setTimeout(()=>{},0);} },300);}
if(q==='rep')setTimeout(()=>showReport('01055500011','يوسف أحمد','t1',true),300);
if(q==='ai'){setTimeout(()=>{toggleAssistant();[['التناسب ده ايه؟'],['12×7+5']].forEach(a=>{document.getElementById('as-in').value=a[0];askAssistant();});},300);}
})();
(function(){const q=new URLSearchParams(location.search).get('open');
if(q==='vq')setTimeout(()=>videoQ('t1','l3'),400);
})();
(function(){const q=new URLSearchParams(location.search).get('open');
if(q==='join')setTimeout(()=>{document.getElementById('j-n').value='سارة محمود';document.getElementById('j-s').value='الكيمياء';document.getElementById('j-st').value='ثانوي';joinTeacher();},400);
})();
