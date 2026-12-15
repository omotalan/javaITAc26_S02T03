// raw_data_youtube.js
// Pure raw payloads using natural keys (no ObjectIds)

const rawData = {
    users: [
        {
            email: "anna.garcia@example.com",
            password_hash: "$2b$12$eImiTXuWVxfM37uY4JANjQ...",
            username: "annatech",
            birth_date: "1995-04-12",
            gender: "female",
            country: "Spain",
            postal_code: "08032",
            channel: {
                name: "Anna's Dev Corner",
                description: "Database tutorials and backend architecture.",
                created_at: "2023-01-15T10:30:00Z"
            },
            subscriptions: [
                { channel_owner: "marc_bcn", subscribed_at: "2024-02-10T14:20:00Z" }
            ]
        },
        {
            email: "marc.puig@example.com",
            password_hash: "$2b$12$92IXUNpkjO0rOQ5byMi.Ye...",
            username: "marc_bcn",
            birth_date: "1991-09-23",
            gender: "male",
            country: "Spain",
            postal_code: "08015",
            channel: {
                name: "Marc Codes BCN",
                description: "Full-stack JavaScript, Node.js, and cloud deployments.",
                created_at: "2022-06-08T16:45:00Z"
            },
            subscriptions: [
                { channel_owner: "annatech", subscribed_at: "2023-02-01T09:10:00Z" },
                { channel_owner: "laiasoler", subscribed_at: "2025-08-19T20:00:00Z" }
            ]
        },
        {
            email: "laia.soler@example.com",
            password_hash: "$2b$12$KIX8m9nL2pQ5rT7vW1zA4e...",
            username: "laiasoler",
            birth_date: "1998-11-04",
            gender: "female",
            country: "Spain",
            postal_code: "17001",
            channel: {
                name: "Laia Cooks & Travels",
                description: "Mediterranean recipes and weekend getaways.",
                created_at: "2024-04-22T11:00:00Z"
            },
            subscriptions: [
                { channel_owner: "annatech", subscribed_at: "2026-01-12T18:30:00Z" }
            ]
        }
    ],

    videos: [
        {
            video_code: "VID-001",
            author_username: "annatech",
            title: "MongoDB Schema Design for SQL Developers",
            description: "Learn when to embed and when to reference.",
            file_size_bytes: 524288000,
            file_name: "mongodb_schema_design.mp4",
            duration_seconds: 845,
            thumbnail_url: "https://example.com",
            status: "public",
            tags: ["mongodb", "nosql", "database", "sql"],
            views: 15420,
            published_at: "2026-11-20T18:00:00Z"
        },
        {
            video_code: "VID-002",
            author_username: "marc_bcn",
            title: "Building a REST API with Node.js & Express in 20 Minutes",
            description: "Step-by-step crash course with error handling and validation.",
            file_size_bytes: 734003200,
            file_name: "node_express_api_crash_course.mp4",
            duration_seconds: 1210,
            thumbnail_url: "https://example.com",
            status: "unlisted",
            tags: ["nodejs", "express", "javascript", "backend"],
            views: 320,
            published_at: "2026-11-25T15:30:00Z"
        },
        {
            video_code: "VID-003",
            author_username: "laiasoler",
            title: "Authentic Esqueixada de Bacallà Recipe",
            description: "Traditional Catalan cod salad ready in 15 minutes.",
            file_size_bytes: 419430400,
            file_name: "esqueixada_bacalla_2026.mp4",
            duration_seconds: 490,
            thumbnail_url: "https://example.com",
            status: "private",
            tags: ["cooking", "catalanfood", "mediterranean", "recipe"],
            views: 5,
            published_at: "2026-12-01T12:15:00Z"
        }
    ],

    video_reactions: [
        { video_code: "VID-001", username: "marc_bcn", type: "like", created_at: "2026-11-21T09:15:00Z" },
        { video_code: "VID-001", username: "laiasoler", type: "like", created_at: "2026-11-22T14:05:00Z" },
        { video_code: "VID-002", username: "annatech", type: "like", created_at: "2026-11-25T16:00:00Z" },
        { video_code: "VID-002", username: "laiasoler", type: "dislike", created_at: "2026-11-26T10:42:00Z" }
    ],

    playlists: [
        {
            owner_username: "annatech",
            name: "Backend Engineering Must-Watch",
            visibility: "public",
            created_at: "2026-05-01T12:00:00Z",
            videos: [
                { video_code: "VID-001", added_at: "2026-11-21T10:00:00Z" },
                { video_code: "VID-002", added_at: "2026-11-25T16:05:00Z" }
            ]
        },
        {
            owner_username: "marc_bcn",
            name: "Database Deep Dives",
            visibility: "public",
            created_at: "2026-11-21T09:20:00Z",
            videos: [
                { video_code: "VID-001", added_at: "2026-11-21T09:20:00Z" }
            ]
        },
        {
            owner_username: "laiasoler",
            name: "Drafts & Cooking Ideas",
            visibility: "private",
            created_at: "2026-12-01T12:20:00Z",
            videos: [
                { video_code: "VID-003", added_at: "2026-12-01T12:20:00Z" }
            ]
        }
    ],

    comments: [
        {
            video_code: "VID-001",
            username: "marc_bcn",
            text: "Super clear explanation coming from Postgres!",
            created_at: "2026-11-21T11:45:00Z"
        },
        {
            video_code: "VID-001",
            username: "laiasoler",
            text: "The Extended Reference Pattern example made everything click.",
            created_at: "2026-11-22T14:10:00Z"
        },
        {
            video_code: "VID-002",
            username: "annatech",
            text: "Great pacing! Could you do a follow-up with MongoDB integration?",
            created_at: "2026-11-25T16:12:00Z"
        }
    ]
};
