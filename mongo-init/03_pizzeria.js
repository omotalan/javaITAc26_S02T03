// Load rawData into the mongosh environment (adjust path if needed)
load('/docker-entrypoint-initdb.d/raw_data_pizzeria.js');

db = db.getSiblingDB('pizzeria');
// Equivalent to DROP TABLE IF EXISTS
db.customers.drop();
db.orders.drop();
db.stores.drop();
db.employees.drop();

// 1. STORES: Created before orders, because orders refer to it
const storeIdByStoreId = new Map();
const storeDocs = rawData.stores.map(store => {
    const _id = new ObjectId();
    const businessId = store.store_id || `S${_id.toString().slice(-4)}`;
    storeIdByStoreId.set(businessId, _id);
    return { _id, store_id: businessId, ...store };
});
print(storeDocs);
if (storeDocs.length) db.stores.insertMany(storeDocs);

// 1.1. EMPLOYEES: Flatten employees across all stores for delivered_by_id resolution
print("stores:", rawData.stores.length);
rawData.stores.forEach((store, i) => {
    print("store", i, "store_id:", store.store_id, "employees:", store.employees ? store.employees.length : "MISSING");
});

const employeeIdByEmployeeId = {};
for (const store of rawData.stores) {
    const storeObjectId = storeIdByStoreId.get(store.store_id);
    if (!store.employees) continue;
    for (const emp of store.employees) {
        print("adding", emp.employee_id);
        employeeIdByEmployeeId[emp.employee_id] = {
            _id: new ObjectId(),
            store_id: storeObjectId,
            ...emp
        };
    }
}
print("keys:", Object.keys(employeeIdByEmployeeId).join(", "));

const employeeDocs = Object.values(employeeIdByEmployeeId);
if (employeeDocs.length) db.employees.insertMany(employeeDocs);

// 2: Build customer map, before processing orders, so orders can be matched natively
const customerIdByPhone = new Map();

// Bootstrap existing customers (seed only)
function businessIdToObjectId(bizId) {
    const hex = Buffer.from(bizId).toString('hex').padEnd(24, '0').slice(0, 24);
    return new ObjectId(hex);
}

rawData.customers.forEach(c => {
    const _id = new ObjectId();
    const orderIds = (c.order_ids || []).map(businessIdToObjectId);
    customerIdByPhone.set(c.phone, { _id, order_ids: [...orderIds] });
});

// 2a. Add new customers from incoming orders
rawData.orders.forEach(order => {
    const phone = order.customer_phone;
    if (!customerIdByPhone.has(phone)) {
        const _id = new ObjectId();
        customerIdByPhone.set(phone, { _id, order_ids: [] });
    }
});

// Insert bootstrap customers with their historical order_ids
const bootstrapDocs = rawData.customers.map(c => {
    const ref = customerIdByPhone.get(c.phone);
    return { _id: ref._id, ...c, order_ids: ref.order_ids };
});
if (bootstrapDocs.length) db.customers.insertMany(bootstrapDocs);

// 2b. Insert new customers from orders (no historical orders)
const newPhones = new Set();
const newCustomerDocs = rawData.orders
    .filter(o => !rawData.customers.some(c => c.phone === o.customer_phone))
    .filter(o => {
        if (newPhones.has(o.customer_phone)) return false;
        newPhones.add(o.customer_phone);
        return true;
    })
    .map(order => {
        const ref = customerIdByPhone.get(order.customer_phone);
        return {
            _id: ref._id,
            first_name: order.customer_info.first_name,
            last_name: order.customer_info.last_name,
            phone: order.customer_phone,
            address: order.customer_address,
            order_ids: [],
            created_at: new Date()
        };
    });
if (newCustomerDocs.length) db.customers.insertMany(newCustomerDocs);

// 3. Create orders with resolved references, collect order_ids per customer
const orderDocs = rawData.orders.map(order => {
    // Resolve store
    const storeObjectId = storeIdByStoreId.get(order.store_id);
    if (!storeObjectId) throw new Error(`Unknown store_id: ${order.store_id}`);

    // Resolve employee
    // print(employeeIdByEmployeeId.has(order.delivered_by_id));
    const employeeRef = order.delivered_by_id
        ? employeeIdByEmployeeId[order.delivered_by_id]
        : null;
    if (order.delivered_by_id && !employeeRef) {
        throw new Error(`Unknown employee ID: ${order.delivered_by_id}`);
    }

    // Resolve customer
    const orderObjectId = new ObjectId();
    const customerRef = customerIdByPhone.get(order.customer_phone);
    customerRef.order_ids.push(orderObjectId);  // mutate map for pass 3

    return {
        _id: orderObjectId,
        ...order,
        store_id: storeObjectId,
        delivered_by_id: employeeRef?._id || null,
        customer_id: customerRef._id,
        order_datetime: new Date(order.order_datetime),
        delivered_at: order.delivered_at ? new Date(order.delivered_at) : null
    };
});
if (orderDocs.length) db.orders.insertMany(orderDocs);

// 3.1. Bulk update customers with their collected order_ids

const bulkOps = Array.from(customerIdByPhone.values())
    .filter(ref => ref.order_ids.length > 0)
    .map(ref => ({
        updateOne: {
            filter: { _id: ref._id },
            update: { $push: { order_ids: { $each: ref.order_ids } } }
        }
    }));

if (bulkOps.length) {
    db.customers.bulkWrite(bulkOps);
    print(`Updated ${bulkOps.length} customers with order_ids`);
}



