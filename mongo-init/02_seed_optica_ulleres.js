// Load rawData into the mongosh environment (adjust path if needed)
load('/docker-entrypoint-initdb.d/raw_data_ulleres.js');

db = db.getSiblingDB('optica_ulleres');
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

// 3. CLIENTS: Create client docs and build buyers list per glasses
const customerIdByEmail = new Map();
rawData.customers.forEach(c => customerIdByEmail.set(c.email, new ObjectId()));

// Create client documents (without embedded sales - sales now live in glasses)
const customerDocs = rawData.customers.map(({ referred_by_email, registration_date, sales, ...rest }) => {
    const referred_by_id = referred_by_email ? customerIdByEmail.get(referred_by_email) : null;
    if (referred_by_email && !referred_by_id) {
        throw new Error(`Unknown referrer email: ${referred_by_email}`);
    }
    return {
        _id: customerIdByEmail.get(rest.email),
        ...rest,
        registration_date: new Date(registration_date),
        referred_by_id
    };
});
db.clients.insertMany(customerDocs);

// Build buyers list per glasses SKU
const buyersBySku = new Map();
rawData.customers.forEach(customer => {
    const customerId = customerIdByEmail.get(customer.email);
    customer.sales.forEach(sale => {
        const glasses = glassesBySku.get(sale.glasses_sku);
        if (!glasses) throw new Error(`Unknown glasses SKU: ${sale.glasses_sku}`);

        const buyer = {
            client_id: customerId,
            first_name: customer.first_name,
            last_name: customer.last_name,
            email: customer.email,
            employee: sale.employee,
            sale_date: new Date(sale.sale_date),
            sale_specs: sale.sale_specs
        };

        if (!buyersBySku.has(sale.glasses_sku)) {
            buyersBySku.set(sale.glasses_sku, []);
        }
        buyersBySku.get(sale.glasses_sku).push(buyer);
    });
});

// Update each glasses doc with its buyers
buyersBySku.forEach((buyers, sku) => {
    const glasses = glassesBySku.get(sku);
    db.ulleres.updateOne(
        { _id: glasses._id },
        { $set: { buyers } }
    );
});

// Ensure glasses with no buyers get an empty array
db.ulleres.updateMany(
    { buyers: { $exists: false } },
    { $set: { buyers: [] } }
);

print("Seed completed successfully!");
