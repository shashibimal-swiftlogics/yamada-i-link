import test from 'node:test';
import assert from 'node:assert/strict';
import ExcelJS from 'exceljs';
import {createOrder} from '../lib/catalog.mjs';
import {orderCsv,orderMarkdown,orderXlsx} from '../lib/order-exports.mjs';
import {emailConfigured,accessCodeValid,validateEmailOrder,sendOrderEmail} from '../lib/order-email.mjs';
import {GET,POST} from '../app/api/order-email/route.js';
const order=()=>({...createOrder('S001',{P001:2,P002:3},'確認, "午前"\nお願いします','11111111-1111-4111-8111-111111111111'),createdAt:'2026-10-30T00:00:00.000Z'});
test('CSV preserves Japanese, quotes, multiline notes and numeric totals',()=>{const csv=orderCsv(order());assert.equal(csv.charCodeAt(0),0xfeff);assert.ok(csv.includes('うどん 標準'));assert.ok(csv.includes('確認, ""午前""\nお願いします'));assert.ok(csv.includes('"1240"'));assert.ok(csv.endsWith('\r\n'))});
test('CSV guards spreadsheet formula injection; Markdown escapes tables/HTML',()=>{const o=order();o.note=' =HYPERLINK("bad")';assert.ok(orderCsv(o).includes("'=HYPERLINK"));o.lines[0].name='a|b<script>';assert.ok(orderMarkdown(o).includes('a\\|b&lt;script&gt;'));assert.ok(orderMarkdown(o).includes(o.traceId))});
test('XLSX roundtrip retains Japanese, numbers, formulas, notes and frozen headings',async()=>{const wb=new ExcelJS.Workbook();await wb.xlsx.load(await orderXlsx(order()));const ws=wb.getWorksheet('発注書');assert.equal(ws.getCell('B9').value,'うどん 標準');assert.equal(ws.getCell('D9').value,2);assert.deepEqual(ws.getCell('F9').value,{formula:'D9*E9',result:400});assert.equal(ws.getCell('F11').value.result,1240);assert.equal(ws.getCell('B13').value,order().note);assert.equal(ws.views[0].ySplit,8)});
test('email validates identity/quantities and recomputes prices on server',()=>{const o=order();o.total=1;o.lines[0].price=0;assert.equal(validateEmailOrder(o).total,1240);assert.throws(()=>validateEmailOrder({...o,id:'bad'}));assert.throws(()=>validateEmailOrder({...o,lines:[...o.lines,o.lines[0]]}));assert.throws(()=>validateEmailOrder({...o,lines:[{id:'P001',quantity:101}]}));assert.equal(emailConfigured({}),false);assert.equal(accessCodeValid('1234','a-long-private-access-code'),false);assert.equal(accessCodeValid('a-long-private-access-code','a-long-private-access-code'),true)});
test('email sends fixed recipient and three attachments; retries use same idempotency key',async()=>{const requests=[];const env={RESEND_API_KEY:'fake-test-key',ORDER_EMAIL_FROM:'sample@example.test',ORDER_EMAIL_TO:'factory@example.test'};const transport=async(url,options)=>{requests.push({url,...options});return Response.json({id:'mock-message-id'})};assert.equal(await sendOrderEmail(order(),env,transport),'mock-message-id');await sendOrderEmail(order(),env,transport);const payload=JSON.parse(requests[0].body);assert.deepEqual(payload.to,['factory@example.test']);assert.equal(payload.attachments.length,3);assert.equal(requests[0].headers['Idempotency-Key'],requests[1].headers['Idempotency-Key']);assert.ok(Buffer.from(payload.attachments[1].content,'base64').toString().includes('うどん 標準'));await assert.rejects(()=>sendOrderEmail(order(),env,async()=>new Response('error',{status:429})))});
test('unconfigured endpoint is disabled and never claims to send',async()=>{assert.equal((await GET().json()).enabled,false);const r=await POST(new Request('http://localhost/api/order-email',{method:'POST',headers:{origin:'http://localhost','content-type':'application/json'},body:JSON.stringify({order:order()})}));assert.equal(r.status,503)});
test('Excel attachment bytes are stable for idempotent retries',async()=>{assert.deepEqual(await orderXlsx(order()),await orderXlsx(order()))});
test('configured endpoint rejects cross-origin, incorrect access code and malformed orders',async()=>{const keys=['RESEND_API_KEY','ORDER_EMAIL_FROM','ORDER_EMAIL_TO','ORDER_EMAIL_ACCESS_CODE'];const before=Object.fromEntries(keys.map(k=>[k,process.env[k]]));Object.assign(process.env,{RESEND_API_KEY:'test',ORDER_EMAIL_FROM:'demo@example.test',ORDER_EMAIL_TO:'factory@example.test',ORDER_EMAIL_ACCESS_CODE:'test-private-code-long-enough'});try{const request=(origin,body)=>new Request('http://localhost/api/order-email',{method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify(body)});assert.equal((await POST(request('http://untrusted.test',{order:order()}))).status,403);assert.equal((await POST(request('http://localhost',{order:order(),accessCode:'1234'}))).status,401);assert.equal((await POST(request('http://localhost',{order:{},accessCode:process.env.ORDER_EMAIL_ACCESS_CODE}))).status,400)}finally{for(const key of keys){if(before[key]===undefined)delete process.env[key];else process.env[key]=before[key]}}});

test('configured endpoint rejects non-JSON content type and oversized bodies; GET reports enabled',async()=>{
  const keys=['RESEND_API_KEY','ORDER_EMAIL_FROM','ORDER_EMAIL_TO','ORDER_EMAIL_ACCESS_CODE'];
  const before=Object.fromEntries(keys.map(k=>[k,process.env[k]]));
  Object.assign(process.env,{RESEND_API_KEY:'test',ORDER_EMAIL_FROM:'demo@example.test',ORDER_EMAIL_TO:'factory@example.test',ORDER_EMAIL_ACCESS_CODE:'test-private-code-long-enough'});
  const originalFetch=globalThis.fetch;
  try{
    assert.equal((await GET().json()).enabled,true);
    const badType=await POST(new Request('http://localhost/api/order-email',{method:'POST',headers:{origin:'http://localhost','content-type':'text/plain'},body:'x'}));
    assert.equal(badType.status,415);
    const huge=await POST(new Request('http://localhost/api/order-email',{method:'POST',headers:{origin:'http://localhost','content-type':'application/json'},body:'{"order":'+'1'.repeat(70000)+'}'}));
    assert.equal(huge.status,413);
    globalThis.fetch=async()=>Response.json({id:'mock-accepted-id'});
    const ok=await POST(new Request('http://localhost/api/order-email',{method:'POST',headers:{origin:'http://localhost','content-type':'application/json'},body:JSON.stringify({order:order(),accessCode:process.env.ORDER_EMAIL_ACCESS_CODE})}));
    assert.equal(ok.status,200);
    assert.deepEqual(await ok.json(),{id:'mock-accepted-id',status:'accepted'});
  }finally{
    globalThis.fetch=originalFetch;
    for(const key of keys){if(before[key]===undefined)delete process.env[key];else process.env[key]=before[key]}
  }
});

test('emailConfigured stays false when recipient invalid or access code too short',()=>{
  assert.equal(emailConfigured({RESEND_API_KEY:'k',ORDER_EMAIL_FROM:'a@b.c',ORDER_EMAIL_TO:'not-an-email',ORDER_EMAIL_ACCESS_CODE:'x'.repeat(20)}),false);
  assert.equal(emailConfigured({RESEND_API_KEY:'k',ORDER_EMAIL_FROM:'a@b.c',ORDER_EMAIL_TO:'ok@example.test',ORDER_EMAIL_ACCESS_CODE:'short'}),false);
  assert.equal(emailConfigured({RESEND_API_KEY:'k',ORDER_EMAIL_FROM:'a@b.c',ORDER_EMAIL_TO:'ok@example.test',ORDER_EMAIL_ACCESS_CODE:'x'.repeat(20)}),true);
});
