const rawData = {
    orders: [
        {
            order_datetime: "2026-01-15 11:30:00",
            delivery_type: "domicili",
            total_price: 38.50,
            customer_info: { first_name: "Marc", last_name: "Vila" },
            customer_address: { street: "Carrer de Balmes", street_number: "150", floor: "3", door: "2", city: "Barcelona", postal_code: "08008", country: "Spain" },
            customer_phone: "600111222",
            products: [
                { quantity: 1, sku: "PZ-MGH-01", name: "Pizza Margherita", description: 'Tomàquet, mozzarella i alfàbrega', image: 'https://example.com/margherita.jpg', total_price: 8.50, category: "Tradicional"  },
                { quantity: 2, sku: "PZ-BBQ-01", name: 'Quattro Stagioni', description: 'Pernil dolç, xampinyons, olives i pebrot', image: 'https://example.com/4stag.jpg', total_price: 22.00, category: "Especial"  },
                { quantity: 4, sku: "PZ-BBQ-01", name: 'Coca-Cola', description: 'Llauna 33cl', image: 'https://example.com/coke.jpg', total_price: 8.00 }
            ],
            store_id: "S5678",
            delivered_by_id: "E66666",
            delivered_at: "2026-01-15 12:04:00",
            note: "Doorbell is broken, please knock"
        },
        {
            order_datetime: "2026-01-16 10:15:00",
            delivery_type: "domicili",
            total_price: 24.90,
            customer_info: { first_name: "Laia", last_name: "Pons" },
            customer_address: { street: "Passeig de Gràcia", street_number: "45", floor: "1", door: "A", city: "Barcelona", postal_code: "08007", country: "Spain" },
            customer_phone: "611222333",
            products: [
                { quantity: 1, sku: "PZ-VEG-01", name: 'Pizza Vegetariana', description: 'Verdures de temporada i mozzarella', image: 'https://example.com/veg.jpg', total_price: 9.00, category: "Tradicional" },
                { quantity: 2, sku: "BE-CER-01", name: 'Cervesa Moritz', description: 'Llauna 33cl', image: 'https://example.com/moritz.jpg', total_price: 4.00 }
            ],
            store_id: "S5678",
            delivered_by_id: "E66666",
            delivered_at: "2026-01-16 10:45:00",
            note: "Llapi d'entrada 3B"
        },
        {
            order_datetime: "2026-01-16 12:00:00",
            delivery_type: "botiga",
            total_price: 15.50,
            customer_info: { first_name: "Pere", last_name: "Mas" },
            customer_phone: "622333444",
            products: [
                { quantity: 1, sku: "PZ-PEP-01", name: 'Pizza Pepperoni', description: 'Pepperoni i mozzarella', image: 'https://example.com/pepperoni.jpg', total_price: 11.00, category: "Especial" },
                { quantity: 1, sku: "BE-AIG-01", name: 'Aigua', description: 'Botella 50cl', image: 'https://example.com/water.jpg', total_price: 2.00 }
            ],
            store_id: "S5678"
        },
    ],
    customers: [
        {
            first_name: "Marc",
            last_name: "Vila",
            phone: "600111222",
            address: { street: "Carrer de Balmes", street_number: "150", floor: "3", door: "2", city: "Barcelona", postal_code: "08008", country: "Spain" },
            order_ids: [
                "O123456789-B",
                "O645789321-B",
                "O645321789-D"
            ],
            created_at: "2025-11-10 15:38:27"
        },
        {
            first_name: "Laia",
            last_name: "Pons",
            phone: "611222333",
            address: { street: "Passeig de Gràcia", street_number: "45", floor: "1", door: "A", city: "Barcelona", postal_code: "08007", country: "Spain" },
            order_ids: [],
            created_at: "2025-12-28 20:07:08"
        },
    ],
    stores: [
        {
            address: { street: 'Carrer de Balmes 150', postal_code:'08008', city: "Barcelona", province: "Barcelona" },
            employees: [
                { employee_id: "E12345", first_name: "Anna",  last_name: "Ferrer", nif: '12345678A', phone: '932001122', role: 'cuiner' },
                { employee_id: "E34567", first_name: 'Jordi', last_name: 'Soler',  nif: '87654321B', phone: '934556677', role: 'repartidor' }
            ]
        },
        {
            store_id: "S5678",
            address: { street: 'Carrer de Muntaner 200', postal_code:'08011', city: "Barcelona", province: "Barcelona" },
            employees: [
                { employee_id: "E55555", first_name: "Marta", last_name: "López", nif: '11111111C', phone: '931112233', role: 'cuiner' },
                { employee_id: "E66666", first_name: 'Carles', last_name: 'Ruiz', nif: '22222222D', phone: '933334455', role: 'repartidor' }
            ]
        },
        {
            store_id: "S9999",
            address: { street: 'Avinguda Diagonal 500', postal_code:'08029', city: "Barcelona", province: "Barcelona" },
            employees: [
                { employee_id: "E77777", first_name: "Sara", last_name: "Gómez", nif: '33333333E', phone: '934445566', role: 'cuiner' }
            ]
        },
        {
            store_id: "S0000",
            address: { street: 'Plaça de Catalunya 1', postal_code:'08002', city: "Barcelona", province: "Barcelona" },
            employees: [
                { employee_id: "E88888", first_name: "Nil", last_name: "Castro", nif: '44444444F', phone: '935556677', role: 'repartidor' }
            ]
        }
    ]
};
