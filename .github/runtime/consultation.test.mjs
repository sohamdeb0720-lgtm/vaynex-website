import assert from 'node:assert/strict';
import {onRequestPost} from '../../functions/api/consultation.js';
const origin='https://vaynex.online', valid={name:'Test',email:'test@example.com',phone:'1234567890',date:'2030-01-01',time:'10:00 AM','cf-turnstile-response':'test'};
let result={success:true,action:'consultation',hostname:'vaynex.online'},sent=0;
global.fetch=async(url,opts)=>{
 if(url.endsWith('/siteverify'))return Response.json(result);
 assert.equal(url,'https://api.resend.com/emails');sent++;return Response.json({});
};
async function test(status,data={},source=origin){
 const request=new Request(origin+'/api/consultation',{method:'POST',headers:{origin:source,'Content-Type':'application/json'},body:JSON.stringify({...valid,...data})});
 const r=await onRequestPost({request,env:{RESEND_API_KEY:'mock',TURNSTILE_SECRET:'mock'}});
 assert.equal(r.status,status);
}
await test(403,{},'https://example.com');await test(400,{date:'2030-02-31'});await test(413,{topic:'a'.repeat(17000)});await test(403,{'cf-turnstile-response':''});
for(const change of [{action:'other'},{success:false},{hostname:'localhost'}]){
 const orig=result;result={...orig,...change};await test(403);result=orig;
}
assert.equal(sent,0);await test(200);assert.equal(sent,1);console.log('8 checks passed');
