const test=require('node:test');
const assert=require('node:assert/strict');
process.env.NOCODB_URL='https://nocodb.example.test';
process.env.NOCODB_INDIV_TABLE_ID='individual-test';
process.env.NOCODB_ORG_TABLE_ID='organization-test';
delete process.env.NOCODB_ORG_URL_FIELD;
const {normalizeCompany,buildOrganizationChanges,updateOrganizations}=require('../server');
const mapping=require('../organization-field-mapping.json');
const meta={columns:[{title:'ID',pk:1},{title:'Name',uidt:'SingleLineText'},{title:'LinkedIn URL - Name',uidt:'URL'},...Object.values(mapping).map(title=>({title,uidt:title==='followersCount'?'Number':'SingleLineText'}))]};
test('company URL normalization is restricted to LinkedIn company pages',()=>{
 assert.equal(normalizeCompany('https://www.linkedin.com/company/Magnifi/about/?x=1'),'magnifi');
 assert.equal(normalizeCompany('https://linkedin.com/in/magnifi'),'');
 assert.equal(normalizeCompany('https://linkedin.com.example.com/company/magnifi'),'');
});
test('organization mapping excludes URL and empty fields',()=>{
 const allowed=new Map(meta.columns.map(c=>[c.title,c]));
 assert.deepEqual(buildOrganizationChanges({name:'Magnifi',category:'Technology',country:'United States',followersCount:'15000',phone:'',companyURL:'https://linkedin.com/company/magnifi/'},allowed),{'Name on LinkedIn Profile':'Magnifi','LI Category':'Technology',Country:'United States',followersCount:15000});
});
test('organization update targets only exact unique URL in organization table',async()=>{
 const calls=[];let rows=[{ID:4,Name:'Existing company name','LinkedIn URL - Name':'https://linkedin.com/company/magnifi/about/'},{ID:7,'LinkedIn URL - Name':'https://linkedin.com/company/magnifi-other/'}];
 const original=global.fetch;
 global.fetch=async(url,options)=>{calls.push({url,options});return new Response(JSON.stringify(url.includes('/meta/')?meta:options.method==='PATCH'?{}:{list:rows,pageInfo:{isLastPage:true}}));};
 try{
 const profile={profileUrl:'https://linkedin.com/company/magnifi/',fields:{companyURL:'https://linkedin.com/company/magnifi/',name:'Magnifi'}};
 assert.equal((await updateOrganizations([profile]))[0].status,'updated');
 const patches=()=>calls.filter(c=>c.options.method==='PATCH');
 assert.equal(patches().length,1);assert.deepEqual(JSON.parse(patches()[0].options.body),{ID:4,'Name on LinkedIn Profile':'Magnifi'});
 assert.ok(calls.every(c=>c.url.includes('organization-test')));
 assert.ok(calls.some(c=>new URL(c.url).searchParams.get('where')==='(LinkedIn URL - Name,like,magnifi)'));
 rows.push({ID:8,'LinkedIn URL - Name':profile.profileUrl});assert.equal((await updateOrganizations([profile]))[0].status,'review');assert.equal(patches().length,1);
 rows=[];assert.equal((await updateOrganizations([profile]))[0].status,'unmatched');assert.equal(patches().length,1);
 }finally{global.fetch=original;}
});
