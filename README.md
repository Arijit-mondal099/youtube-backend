# videoTube Backend

This is the backend for **videoTube**, a video sharing platform. The API is built using Node.js, Express, and MongoDB to handle video streaming, user management, subscriptions, likes, and more.

## Features

- **User Authentication:** Secure sign-up, login, and token-based authentication (access + refresh JWT in HTTP-only cookies).
- **User Profile:** Update account details, avatar, and cover image via Cloudinary uploads.
- **Video Management:** Upload, update, delete, and toggle publish status on videos with view tracking.
- **Comments:** Add, edit, delete, and list comments on a video.
- **Likes:** Toggle likes on videos, comments, and tweets through a single polymorphic endpoint.
- **Subscriptions:** Follow / unfollow channels and list subscribers or subscribed channels.
- **Tweets:** Create, list, update, and delete short posts tied to a channel.
- **Playlists:** Create, update, and delete playlists and add / remove videos in them.
- **Channel Statistics:** Aggregate channel views, likes, total subscribers, and total videos via the dashboard API.
- **Watch History:** Append a video to the logged-in user's watch history on each play.
- **Health Check Endpoint:** Verify that the service is running.

## Tech Stack

- [Node.js](https://nodejs.org/) (ESM modules)
- [Express](https://expressjs.com/)
- [MongoDB](https://www.mongodb.com/) with [Mongoose](https://mongoosejs.com/)
- [Cloudinary](https://cloudinary.com/) for media storage
- [bcrypt](https://github.com/kelektiv/node.bcrypt.js) for password hashing
- [Multer](https://github.com/expressjs/multer) for multipart uploads
- [dotenv](https://github.com/motdotla/dotenv) for environment variables
- [jsonwebtoken](https://github.com/auth0/node-jsonwebtoken) for access / refresh tokens
- [cookie-parser](https://github.com/expressjs/cookie-parser) for cookie parsing
- [cors](https://github.com/expressjs/cors) for cross-origin requests
- [mongoose-aggregate-paginate-v2](https://github.com/webgangster/mongoose-aggregate-paginate-v2) for paginated aggregations

## Project Structure

```
src/
├── index.js                  # Server entrypoint (dotenv, db connect, listen)
├── app.js                    # Express app, middlewares, route mounts
├── db/
│   └── db_connection.js      # Mongoose connect helper
├── middlewares/
│   ├── auth.middleware.js    # verifyJWT
│   └── multer.middleware.js  # Disk storage for avatar / cover / video
├── models/                   # Mongoose schemas (user, video, comment, like, ...)
├── controllers/              # Route handlers per resource
├── routes/                   # Express routers per resource
└── utils/
    ├── Api_Error.js          # Standardized error class
    ├── Api_Response.js       # Standardized success response
    ├── async_handler.js      # Async wrapper to forward errors
    ├── cloudinary.js         # Cloudinary config + upload helper
    └── genToken.js           # Access / refresh token helper
```

## Getting Started

### Prerequisites

- Node.js 18+
- A running MongoDB instance (local or Atlas)
- A Cloudinary account (cloud name, API key, API secret)

### Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/Arijit-mondal099/youtube-backend.git
   cd youtube-backend
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Configure environment variables**

   Copy the example file and fill in your values:

   ```bash
   cp .env.example .env
   ```

   Then edit `.env` and provide:

   - `PORT` - port to listen on (default `8000`)
   - `CORS_ORIGIN` - allowed origin (use `*` to allow all)
   - `MONGODB_URI` - MongoDB connection string
   - `DB_NAME` - database name (e.g. `videotube`)
   - `JWT_ACCESS_TOKEN_SECRET`, `JWT_ACCESS_TOKEN_EXPIRY`
   - `JWT_REFRESH_TOKEN_SECRET`, `JWT_REFRESH_TOKEN_EXPIRY`
   - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`

### Running

Start the dev server with nodemon (auto-reloads on file changes):

```bash
npm run dev
```

The API will be available at `http://localhost:<PORT>`.

## Scripts

| Command       | Description                                        |
| ------------- | -------------------------------------------------- |
| `npm run dev` | Start the server with nodemon and dotenv preload   |

## API Endpoints

All routes are prefixed with `/api/v1`.

### Users - `/api/v1/users`

| Method | Route                            | Description                              | Auth |
| ------ | -------------------------------- | ---------------------------------------- | ---- |
| POST   | `/register`                      | Register a new user                      | No   |
| POST   | `/login`                         | Login and set access / refresh cookies   | No   |
| POST   | `/logout`                        | Clear tokens                             | Yes  |
| POST   | `/refresh-token`                 | Issue a new access token                 | No   |
| POST   | `/change-password`               | Change current password                  | Yes  |
| GET    | `/current-user`                  | Get the logged-in user                   | Yes  |
| PATCH  | `/update-account`                | Update full name / email                 | Yes  |
| PATCH  | `/avatar`                        | Update avatar (multipart)                | Yes  |
| PATCH  | `/cover-image`                   | Update cover image (multipart)           | Yes  |
| GET    | `/c/:username`                   | Get a user's channel profile            | No   |
| GET    | `/history`                       | Get watch history                        | Yes  |

### Videos - `/api/v1/videos`

| Method | Route                            | Description                              | Auth |
| ------ | -------------------------------- | ---------------------------------------- | ---- |
| GET    | `/`                              | List all videos (paginated, search)      | No   |
| POST   | `/`                              | Publish a video (multipart)              | Yes  |
| GET    | `/:videoId`                      | Get a single video                       | No   |
| PATCH  | `/:videoId`                      | Update video details / thumbnail         | Yes  |
| DELETE | `/:videoId`                      | Delete a video                           | Yes  |
| PATCH  | `/toggle/publish/:videoId`       | Toggle publish status                    | Yes  |

### Comments - `/api/v1/comments`

| Method | Route                                                | Description                | Auth |
| ------ | ---------------------------------------------------- | -------------------------- | ---- |
| GET    | `/:videoId`                                          | List comments for a video  | No   |
| POST   | `/:videoId`                                          | Add a comment to a video   | Yes  |
| PATCH  | `/c/:commentId`                                      | Edit a comment             | Yes  |
| DELETE | `/c/:commentId`                                      | Delete a comment           | Yes  |

### Likes - `/api/v1/likes`

| Method | Route                                | Description                            | Auth |
| ------ | ------------------------------------ | -------------------------------------- | ---- |
| POST   | `/toggle/v/:videoId`                 | Toggle like on a video                 | Yes  |
| POST   | `/toggle/c/:commentId`               | Toggle like on a comment               | Yes  |
| POST   | `/toggle/t/:tweetId`                 | Toggle like on a tweet                 | Yes  |
| GET    | `/videos`                            | List liked videos                      | Yes  |

### Subscriptions - `/api/v1/subscription`

| Method | Route                                  | Description                | Auth |
| ------ | -------------------------------------- | -------------------------- | ---- |
| POST   | `/c/:channelId`                        | Toggle subscription        | Yes  |
| GET    | `/c/:channelId`                        | List a channel's subscribers | No |
| GET    | `/u/:subscriberId`                     | List channels a user subscribes to | No |

### Tweets - `/api/v1/tweets`

| Method | Route                  | Description        | Auth |
| ------ | ---------------------- | ------------------ | ---- |
| POST   | `/`                    | Create a tweet     | Yes  |
| GET    | `/user/:userId`        | List user's tweets | No   |
| PATCH  | `/:tweetId`            | Update a tweet     | Yes  |
| DELETE | `/:tweetId`            | Delete a tweet     | Yes  |

### Playlists - `/api/v1/playlists`

| Method | Route                                | Description                       | Auth |
| ------ | ------------------------------------ | --------------------------------- | ---- |
| POST   | `/`                                  | Create a playlist                 | Yes  |
| GET    | `/user/:userId`                      | List a user's playlists           | No   |
| GET    | `/:playlistId`                       | Get a playlist                    | No   |
| PATCH  | `/:playlistId`                       | Update a playlist                 | Yes  |
| DELETE | `/:playlistId`                       | Delete a playlist                 | Yes  |
| PATCH  | `/add/:videoId/:playlistId`          | Add a video to a playlist         | Yes  |
| PATCH  | `/remove/:videoId/:playlistId`       | Remove a video from a playlist    | Yes  |

### Dashboard - `/api/v1/dashboard`

| Method | Route       | Description                                  | Auth |
| ------ | ----------- | -------------------------------------------- | ---- |
| GET    | `/stats`    | Channel stats (views, likes, subs, videos)   | Yes  |
| GET    | `/videos`   | List videos uploaded by the channel          | Yes  |

### Healthcheck - `/api/v1/healthCheck`

| Method | Route | Description                | Auth |
| ------ | ----- | -------------------------- | ---- |
| GET    | `/`   | Liveness probe             | No   |

## Environment Variables

See [`.env.example`](./.env.example) for the full list of supported variables.

## Author

Arijit Mondal - [@Arijit-mondal099](https://github.com/Arijit-mondal099)

## License

ISC
