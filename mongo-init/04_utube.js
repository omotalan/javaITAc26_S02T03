// init_youtube.js
// Load rawData into the mongosh environment (adjust path if needed)
load('/docker-entrypoint-initdb.d/raw_data_utube.js');

db = db.getSiblingDB('utube');

// Clean slate
db.users.drop();
db.videos.drop();
db.video_reactions.drop();
db.playlists.drop();
db.comments.drop();

// 1. USERS & EMBEDDED CHANNELS
const userByUsername = new Map();

// Pass 1a: Allocate ObjectIds and register users + channels in lookup map
const userDocs = rawData.users.map(u => {
    if (userByUsername.has(u.username)) {
        throw new Error(`Duplicate username in rawData: ${u.username}`);
    }

    const _id = new ObjectId();
    const channelDoc = u.channel
        ? {
            channel_id: new ObjectId(),
            name: u.channel.name,
            description: u.channel.description,
            created_at: new Date(u.channel.created_at)
        }
        : null;

    const doc = {
        _id,
        email: u.email,
        password_hash: u.password_hash,
        username: u.username,
        birth_date: new Date(u.birth_date),
        gender: u.gender,
        country: u.country,
        postal_code: u.postal_code,
        channel: channelDoc,
        subscriptions: []
    };

    userByUsername.set(u.username, doc);
    return doc;
});

// Pass 1b: Resolve subscriptions now that all channels exist
rawData.users.forEach(rawUser => {
    const subscriber = userByUsername.get(rawUser.username);
    if (!rawUser.subscriptions || !rawUser.subscriptions.length) return;

    const seenChannels = new Set();
    subscriber.subscriptions = rawUser.subscriptions.map(sub => {
        const targetUser = userByUsername.get(sub.channel_owner);
        if (!targetUser || !targetUser.channel) {
            throw new Error(
                `User '${rawUser.username}' tried to subscribe to unknown/channelless user '${sub.channel_owner}'`
            );
        }
        if (targetUser._id.equals(subscriber._id)) {
            throw new Error(`User '${rawUser.username}' cannot subscribe to their own channel`);
        }

        const targetChannelIdStr = targetUser.channel.channel_id.toString();
        if (seenChannels.has(targetChannelIdStr)) {
            throw new Error(`Duplicate subscription from '${rawUser.username}' to '${sub.channel_owner}'`);
        }
        seenChannels.add(targetChannelIdStr);

        return {
            channel_id: targetUser.channel.channel_id,
            channel_name: targetUser.channel.name,
            subscribed_at: new Date(sub.subscribed_at)
        };
    });
});
if (userDocs.length) db.users.insertMany(userDocs);
print(`Inserted ${userDocs.length} users.`);

// 2. VIDEOS
const ALLOWED_STATUSES = new Set(["public", "unlisted", "private"]);
const videoByCode = new Map();

const videoDocs = rawData.videos.map(v => {
    if (videoByCode.has(v.video_code)) {
        throw new Error(`Duplicate video_code in rawData: ${v.video_code}`);
    }
    if (!ALLOWED_STATUSES.has(v.status)) {
        throw new Error(`Invalid video status '${v.status}' on video '${v.video_code}'`);
    }

    const author = userByUsername.get(v.author_username);
    if (!author) {
        throw new Error(`Unknown author_username '${v.author_username}' for video '${v.video_code}'`);
    }

    const _id = new ObjectId();
    const doc = {
        _id,
        video_code: v.video_code,
        title: v.title,
        description: v.description,
        file_size_bytes: v.file_size_bytes,
        file_name: v.file_name,
        duration_seconds: v.duration_seconds,
        thumbnail_url: v.thumbnail_url,
        status: v.status,
        tags: v.tags || [],
        stats: {
            views: v.views || 0,
            likes: 0,
            dislikes: 0
        },
        author: {
            user_id: author._id,
            username: author.username,
            channel_name: author.channel ? author.channel.name : null
        },
        published_at: new Date(v.published_at)
    };

    videoByCode.set(v.video_code, doc);
    return doc;
});
if (videoDocs.length) db.videos.insertMany(videoDocs);
print(`Inserted ${videoDocs.length} videos.`);

// 3. VIDEO REACTIONS
const ALLOWED_REACTIONS = new Set(["like", "dislike"]);
const reactionPairKeys = new Set();
const statsDeltaByVideoId = new Map();

const reactionDocs = rawData.video_reactions.map(r => {
    if (!ALLOWED_REACTIONS.has(r.type)) {
        throw new Error(`Invalid reaction type '${r.type}' by '${r.username}'`);
    }

    const video = videoByCode.get(r.video_code);
    if (!video) {
        throw new Error(`Reaction references unknown video_code '${r.video_code}'`);
    }

    const user = userByUsername.get(r.username);
    if (!user) {
        throw new Error(`Reaction references unknown username '${r.username}'`);
    }

    // Enforce 1 reaction per user per video before DB insertion
    const pairKey = `${video._id.toString()}:${user._id.toString()}`;
    if (reactionPairKeys.has(pairKey)) {
        throw new Error(`Duplicate reaction by '${r.username}' on video '${r.video_code}'`);
    }
    reactionPairKeys.add(pairKey);

    // Dynamic video reaction update via counter deltas
    const vidHex = video._id.toString();
    if (!statsDeltaByVideoId.has(vidHex)) {
        statsDeltaByVideoId.set(vidHex, { _id: video._id, likes: 0, dislikes: 0 });
    }
    const delta = statsDeltaByVideoId.get(vidHex);
    if (r.type === "like") delta.likes += 1;
    if (r.type === "dislike") delta.dislikes += 1;

    return {
        _id: new ObjectId(),
        video_id: video._id,
        user_id: user._id,
        type: r.type,
        created_at: new Date(r.created_at)
    };
});
if (reactionDocs.length) db.video_reactions.insertMany(reactionDocs);
print(`Inserted ${reactionDocs.length} video reactions.`);

// Step 3.1: Bulk update video stats
const videoStatBulkOps = Array.from(statsDeltaByVideoId.values()).map(delta => ({
    updateOne: {
        filter: { _id: delta._id },
        update: {
            $inc: {
                "stats.likes": delta.likes,
                "stats.dislikes": delta.dislikes
            }
        }
    }
}));

if (videoStatBulkOps.length) {
    db.videos.bulkWrite(videoStatBulkOps);
    print(`Synchronized reaction counters on ${videoStatBulkOps.length} videos.`);
}

// 4. PLAYLISTS
const ALLOWED_VISIBILITIES = new Set(["public", "private"]);

const playlistDocs = rawData.playlists.map(p => {
    if (!ALLOWED_VISIBILITIES.has(p.visibility)) {
        throw new Error(`Invalid playlist visibility '${p.visibility}' on '${p.name}'`);
    }

    const owner = userByUsername.get(p.owner_username);
    if (!owner) {
        throw new Error(`Playlist '${p.name}' references unknown owner '${p.owner_username}'`);
    }

    const resolvedVideos = (p.videos || []).map(item => {
        const video = videoByCode.get(item.video_code);
        if (!video) {
            throw new Error(`Playlist '${p.name}' references unknown video '${item.video_code}'`);
        }
        return {
            video_id: video._id,
            title: video.title,
            thumbnail_url: video.thumbnail_url,
            added_at: new Date(item.added_at)
        };
    });

    return {
        _id: new ObjectId(),
        user_id: owner._id,
        name: p.name,
        visibility: p.visibility,
        created_at: new Date(p.created_at),
        videos: resolvedVideos
    };
});
if (playlistDocs.length) db.playlists.insertMany(playlistDocs);
print(`Inserted ${playlistDocs.length} playlists.`);

// 5. COMMENTS
const commentDocs = rawData.comments.map(c => {
    const video = videoByCode.get(c.video_code);
    if (!video) {
        throw new Error(`Comment references unknown video_code '${c.video_code}'`);
    }

    const author = userByUsername.get(c.username);
    if (!author) {
        throw new Error(`Comment references unknown username '${c.username}'`);
    }

    return {
        _id: new ObjectId(),
        video_id: video._id,
        author: {
            user_id: author._id,
            username: author.username
        },
        text: c.text,
        created_at: new Date(c.created_at)
    };
});
if (commentDocs.length) db.comments.insertMany(commentDocs);
print(`Inserted ${commentDocs.length} comments.`);

// 6. INDEXES (Runtime enforcement matching ingestion rules)
db.users.createIndex({ email: 1 }, { unique: true });
db.users.createIndex({ username: 1 }, { unique: true });

db.videos.createIndex({ video_code: 1 }, { unique: true });
db.videos.createIndex({ "author.user_id": 1 });
db.videos.createIndex({ tags: 1 });
db.videos.createIndex({ status: 1, published_at: -1 });

db.video_reactions.createIndex({ video_id: 1, user_id: 1 }, { unique: true });

db.playlists.createIndex({ user_id: 1 });

db.comments.createIndex({ video_id: 1, created_at: -1 });

print("YouTube clone database initialized successfully!");
