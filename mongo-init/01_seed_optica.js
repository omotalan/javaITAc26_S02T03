// Load rawData into the mongosh environment (adjust path if needed)
load('/docker-entrypoint-initdb.d/raw_data.js');

db = db.getSiblingDB('optica_mongo');
// Equivalent to DROP TABLE IF EXISTS
db.proveidors.drop();
db.ulleres.drop();
db.clients.drop();

// Here I try to create the collections programatically, as an actual business would:
// 1. PROVEÏDORS: Map supplier name to a unique ObjectId
const supplierIdByName = new Map();
const supplierDocs = rawData.suppliers.map(sup => {
    const _id = new ObjectId();
    supplierIdByName.set(sup.name, _id);
    return { _id, ...sup };
});
db.proveidors.insertMany(supplierDocs);

// 2. ULLERES: Replace supplier_name with supplier_id and associate full glasses object to it
const glassesBySku = new Map();
const glassesDocs = rawData.glasses.map(({ supplier_name, sku, ...rest }) => {
    const supplier_id = supplierIdByName.get(supplier_name);
    if (!supplier_id) throw new Error(`Unknown supplier: ${supplier_name}`);

    const doc = {
        _id: new ObjectId(),
        sku,
        supplier_id,
        ...rest
    };
    glassesBySku.set(sku, doc);
    return doc;
});
db.ulleres.insertMany(glassesDocs);

// 3. CLIENTS: Pre-assign ObjectIds first so self-referrals work in any order
const customerIdByEmail = new Map();
rawData.customers.forEach(c => customerIdByEmail.set(c.email, new ObjectId()));

const customerDocs = rawData.customers.map(({ referred_by_email, registration_date, sales, ...rest }) => {
    // Resolve referral ID
    const referred_by_id = referred_by_email ? customerIdByEmail.get(referred_by_email) : null;
    if (referred_by_email && !referred_by_id) {
        throw new Error(`Unknown referrer email: ${referred_by_email}`);
    }

    // Resolve embedded sales using the glasses lookup map
    const embeddedSales = sales.map(sale => {
        const glasses = glassesBySku.get(sale.glasses_sku);
        if (!glasses) throw new Error(`Unknown glasses SKU: ${sale.glasses_sku}`);

        // Automatically pulled from the glasses object
        return {
            glasses_id: glasses._id,
            brand: glasses.brand,
            price: glasses.price,
            employee: sale.employee,
            sale_date: new Date(sale.sale_date)
        };
    });

    return {
        _id: customerIdByEmail.get(rest.email),
        ...rest,
        registration_date: new Date(registration_date),
        referred_by_id,
        sales: embeddedSales
    };
});
db.clients.insertMany(customerDocs);

print("Seed completed successfully!");
