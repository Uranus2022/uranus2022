const examples=[
 {label:'Reservation',sub:'Table for four',name:'Sofia M.',channel:'Instagram DM',message:'Hi! Do you have a table for 4 this Saturday around 7:30pm? It’s my mother’s birthday, so somewhere quiet would be lovely. Can you do a small cake?'},
 {label:'Price question',sub:'Private-room fee',name:'Noah K.',channel:'Email',message:'Hello! How much is the tasting menu per person, and what is the fee for a private room?'},
 {label:'Complaint',sub:'Unhappy visit',name:'Priya S.',channel:'Website form',message:'We waited 45 minutes and our food arrived cold. I’m disappointed and would like a manager to contact me.'},
 {label:'Catering / event',sub:'Office lunch for 60',name:'Elena R.',channel:'Email',message:'Could you cater an office lunch for 60 people next Friday? Please send menu options and a quote.'}
];
const phases=[['Capture','Log message and channel'],['Classify','Identify intent and urgency'],['Draft','Prepare a reply'],['Route','Prepare the next step for human approval']];
function classify(name,message,channel){
 const m=message.trim().toLowerCase(),n=name.trim()||'there';
 const safety=/\b(allerg\w*|anaphyl\w*|epipen|choking|poison\w*|unsafe|injur\w*|medical emergency|severe reaction|nut allergy|peanut|911|ambulance|heart attack|stroke|cannot breathe|can['’]t breathe|can not breathe|difficulty breathing|trouble breathing|shortness of breath|not breathing|smoke|bleeding|unconscious|collapsed|fire|police|emergency|suicid\w*|self-harm|threat\w*|sue|lawyer|legal action|discriminat\w*|harass\w*|pregnan\w*|diabet\w*|credit card|card number|payment details)\b/.test(m);
 const complaint=/\b(complaint|disappoint\w*|unhappy|refund|cold food|food arrived cold|manager|terrible|rude|wrong order|waited)\b/.test(m);
 const catering=/\b(cater\w*|office lunch|event|corporate|group of [2-9]\d)\b/.test(m);
 const booking=/\b(book\w*|reserv\w*|table|appointment|availability|available|slot)\b/.test(m);
 const price=/\b(price|cost|fee|how much|rate|pricing|quote|tasting menu)\b/.test(m);
 const urgent=/\b(urgent|asap|emergency|immediately|today|tonight)\b/.test(m);
 const kind=safety?'Safety / allergy':complaint?'Complaint':catering?'Catering / event':booking?'Reservation':price?'Price question':'General inquiry';
 const priority=safety||complaint?'High':urgent?'Time-sensitive':'Normal';
 const greet='Hi '+n+', ';
 let draft,next,follow;
 if(safety){draft=greet+'thank you for telling us. I’m forwarding this to a team member for direct review. We cannot confirm allergen safety or make medical assurances in an automated reply.';next='Immediate human review; verify the situation with qualified staff. No booking or safety promise.';follow='No automated follow-up; human review required.'}
 else if(complaint){draft=greet+'I’m sorry your experience fell short. Thank you for bringing this to our attention. I’ll ask a manager to review what happened and get back to you personally.';next='Escalate to a manager; confirm details and choose an appropriate response.';follow='No automated follow-up until a manager reviews.'}
 else if(catering){draft=greet+'thank you for thinking of us for your event! Could you confirm the date, delivery location, guest count and dietary requirements? Our team can then prepare a tailored menu and quote.';next='Staff verifies capacity and requirements; prepare a quote, not a confirmed booking.';follow='Suggest a check-in after 2 business days, if appropriate.'}
 else if(booking){const cake=/cake|birthday/.test(m);draft=greet+'thank you for reaching out! We’d love to help with your visit. Our team will check availability'+(cake?', seating and the cake request':' and any special requests')+' before confirming anything. We’ll be in touch with the next steps.';next='Staff checks availability, party size and special requests. No reservation confirmed.';follow='Suggest a check-in within 24 hours if staff have not confirmed.'}
 else if(price){draft=greet+'thank you for your interest! I’ll ask our team to confirm the current pricing and options so we can give you an accurate answer. Is there a particular date or package you are considering?';next='Verify current rates and prepare an accurate quote.';follow='Suggest a check-in after 2 business days.'}
 else{draft=greet+'thank you for reaching out! We’ve received your message and will have the right person review your request. We’ll get back to you with the next steps.';next='Route to the appropriate staff member for review.';follow='Suggest checking for an unanswered message within 24 hours.'}
 return {kind,priority,draft,next,follow,summary:name+' · '+channel+' · '+kind+' · '+priority+' priority',safety,complaint};
}
if(typeof module!=='undefined')module.exports={classify,examples,phases};
if(typeof document!=='undefined'){
 const $=id=>document.getElementById(id);
 let current=null,busy=false;
 const set=(id,v)=>$(id).textContent=v;
 const pause=ms=>new Promise(r=>setTimeout(r,ms));
 function reset(){current=null;$('empty').hidden=false;$('output').hidden=true;set('decision','Pending');set('runstate','Ready');set('progressText','Waiting for input');$('bar').style.width='0%';$('steps').innerHTML=phases.map((p,i)=>'<li><span class="step-icon">'+(i+1)+'</span><span class="step-label">'+p[0]+'<small>'+p[1]+'</small></span></li>').join('');set('feedback','');set('error','')}
 function choose(i){const e=examples[i];$('name').value=e.name;$('channel').value=e.channel;$('message').value=e.message;document.querySelectorAll('#samples button').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));reset()}
 $('samples').innerHTML=examples.map((e,i)=>'<button type="button" aria-pressed="false" data-i="'+i+'">'+e.label+'<span>'+e.sub+'</span></button>').join('');
 $('samples').addEventListener('click',e=>{const b=e.target.closest('button');if(b&&!busy)choose(Number(b.dataset.i))});choose(0);
 function lock(v){busy=v;['name','channel','message','run'].forEach(id=>$(id).disabled=v);document.querySelectorAll('#samples button').forEach(b=>b.disabled=v)}
 ['name','channel','message'].forEach(id=>$(id).addEventListener('input',()=>{document.querySelectorAll('#samples button').forEach(b=>b.setAttribute('aria-pressed','false'));reset()}));
 $('run').addEventListener('click',async()=>{if(busy)return;if(!$('message').value.trim()){set('error','Enter a customer message to run the demo.');$('message').focus();return}reset();lock(true);const r=classify($('name').value.trim()||'Customer',$('message').value,$('channel').value);set('runstate','Running');const lines=[...$('steps').children];for(let i=0;i<lines.length;i++){lines[i].classList.add('active');set('progressText',phases[i][0]+'…');await pause(matchMedia('(prefers-reduced-motion: reduce)').matches?20:380);lines[i].classList.remove('active');lines[i].classList.add('done');lines[i].querySelector('.step-icon').textContent='Done';$('bar').style.width=((i+1)/phases.length*100)+'%'}current=r;set('runstate','Complete');set('progressText',phases.length+' of '+phases.length+' steps prepared');$('empty').hidden=true;$('output').hidden=false;set('intent',r.kind);set('priority',r.priority+' priority');$('priority').classList.toggle('high',r.priority!=='Normal');set('summary',r.summary);$('draft').value=r.draft;set('next',r.next);set('follow',r.follow);set('decision',r.safety||r.complaint?'Human review':'Awaiting approval');$('approve').disabled=false;$('approve').textContent=r.safety||r.complaint?'Mark reviewed':'Approve draft';lock(false)});
 $('draft').addEventListener('input',()=>{if(!current)return;$('approve').disabled=false;set('decision','Awaiting review');set('feedback','Draft edited. Review again before approval.')});
 $('approve').addEventListener('click',()=>{if(!current)return;if(!$('draft').value.trim()){set('feedback','Enter a draft before approving.');return}set('decision',current.safety||current.complaint?'Reviewed · manual':'Approved · demo');set('feedback','Recorded for this preview only. No message sent or booking confirmed.');$('approve').disabled=true});
 $('copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText($('draft').value);set('feedback','Draft copied. Nothing sent.')}catch{$('draft').select();set('feedback','Select and copy the draft manually.')}});
}
