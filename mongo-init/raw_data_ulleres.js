const rawData = {
    suppliers: [
        {
            name: "Luxottica Iberia",
            address: { street: "Carrer de Balmes", street_number: "150", floor: "3", door: "2", city: "Barcelona", postal_code: "08008", country: "Spain" },
            phone: "+34 932 001 122",
            fax: "+34 932 001 123",
            nif: "B12345678",
        },
        {
            name: "Safilo Group",
            address: { street: "Avinguda Diagonal", street_number: "440", floor: "5", door: "1", city: "Barcelona", postal_code: "08037", country: "Spain" },
            phone: "+34 934 556 677",
            fax: null,
            nif: "B87654321",
        }
    ],
    glasses: [
        {
            sku: "RB-GOLD-01",
            brand: "Ray-Ban",
            supplier_name: "Luxottica Iberia",
            frame_type: "metàl·lica",
            price: 145.00
        },
        {
            sku: "OK-BLK-02",
            brand: "Oakley",
            supplier_name: "Luxottica Iberia",
            frame_type: "pasta",
            price: 180.50
        },
        {
            sku: "CA-SLV-03",
            brand: "Carrera",
            supplier_name: "Safilo Group",
            frame_type: "flotant",
            price: 210.00
        }
    ],
    customers: [
        {
            first_name: "Marc",
            last_name: "Vila",
            postal_address: "Carrer Gran de Gràcia 45, Barcelona",
            phone: "600111222",
            email: "marc.vila@example.com",
            registration_date: "2026-01-15",
            referred_by_email: null,
            sales: [
                {
                    glasses_sku: "RB-GOLD-01",
                    employee: "Anna Ferrer",
                    sale_date: "2026-01-15T11:30:00Z",
                    sale_specs: {
                        prescription: {left: -1.25, right: -1.50},
                        frame_color: "Gold",
                        lens_color: { left: "Green", right: "Green" }
                    }
                },
                {
                    glasses_sku: "CA-SLV-03",
                    employee: "Jordi Soler",
                    sale_date: "2026-05-20T10:00:00Z",
                    sale_specs: {
                        prescription: {left: -2.75, right: -2.50},
                        frame_color: "Silver",
                        lens_color: { left: "Transparent", right: "Transparent" }
                    }
                }
            ]
        },
        {
            first_name: "Laura",
            last_name: "Puig",
            postal_address: "Rambla de Catalunya 80, Barcelona",
            phone: "600333444",
            email: "laura.puig@example.com",
            registration_date: "2026-03-10",
            referred_by_email: "marc.vila@example.com",
            sales: [
                {
                    glasses_sku: "OK-BLK-02",
                    employee: "Anna Ferrer",
                    sale_date: "2026-03-10T17:15:00Z",
                    sale_specs: {
                        prescription: { left: 0.00, right: 0.00 },
                        frame_color: "Matte Black",
                        lens_color: { left: "Polarized Blue", right: "Polarized Blue" }
                    }
                }
            ]
        }
    ]
};
