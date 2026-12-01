const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.resolve(__dirname,'../apps/merchant');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
for(const p of ['app/home.tsx','app/client/home.tsx','app/client/shop/[linkId].tsx','app/roles.tsx','src/lib/notifications.ts']){
 assert(!read(p).includes('isPreviewMode'),p+' has a demo branch');
}
assert(read('src/lib/supabase.ts').includes(".eq('owner_user_id', data.user.id)"));
for(const p of ['app/home.tsx','app/customers.tsx','app/add-customer.tsx','app/customer/[linkId].tsx','app/new-transaction.tsx'])assert(read(p).includes('getOwnedBusiness()'),p+' must resolve owned business');
assert(read('app/new-transaction.tsx').includes(".eq('business_id', ownedBusiness.id)"));
assert(read('app/customer/[linkId].tsx').includes(".eq('business_id', ownedBusiness.id)"));
console.log('PASS: no demo branches; merchant business and ledger lists are owner-scoped (static checks).');
