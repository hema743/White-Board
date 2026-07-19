# WhiteBoard Pro

A real-time collaborative whiteboard built on the MERN stack — draw, brainstorm, and chat with your team on an infinite canvas, live.

![Status](https://img.shields.io/badge/status-ready--to--run-4F46E5)
![Stack](https://img.shields.io/badge/stack-MERN-4F46E5)

<!-- Screenshot placeholders — replace with real screenshots once you run the app locally -->
<!-- ![Landing page](docs/screenshots/landing.png) -->
<!-- ![Whiteboard editor](docs/screenshots/editor.png) -->
<!-- ![Dashboard](docs/screenshots/dashboard.png) -->

---

## 1. Project overview

WhiteBoard Pro is a full-stack, real-time collaborative whiteboard application. Multiple users can join a room and simultaneously draw shapes, write text, drop sticky notes, chat, and comment — all synced instantly over Socket.IO and persisted in MongoDB.

It was built as a portfolio-quality reference implementation of a real-time MERN application: clean MVC backend, a componentized React frontend, and a from-scratch Konva-based drawing engine.

## 2. Features

**Included and fully working:**
- JWT authentication: register, login, logout, protected routes, forgot-password flow, profile with name + avatar (Cloudinary) updates
- Room system: create room, optional password protection, join by code, shareable link, recent rooms list
- Whiteboard tools: select, pen, highlighter, eraser, rectangle, circle, line, arrow, text, sticky notes
- Object manipulation: move, resize, rotate, multi-select, duplicate (Ctrl+D), delete
- Infinite canvas: pan, zoom (buttons + mouse wheel), grid toggle, snap-to-grid
- Real-time sync via Socket.IO: shape create/update/delete, live cursors with names, presence (online users), join/leave toasts, board clear
- Undo / redo (per-client history stack)
- Real-time chat: typing indicator, timestamps, unread badge, quick emoji picker
- Canvas comments: create, resolve, reply (persisted, broadcast live)
- Activity log (persisted per room)
- Export: PNG, JPEG, and JSON
- Admin dashboard: stats, user list, room list, delete users/rooms
- Dark mode, fully responsive layout, keyboard shortcuts
- Security: Helmet, rate limiting, Mongo sanitization, CORS, bcrypt password hashing, JWT middleware, input validation

**Explicitly not included in this build** (flagged here rather than faked with placeholder code):
- AI shape recognition
- Voice notes
- PDF export
- Canvas templates library
- Version history / time-travel snapshots
- Email invites (UI-only stub would be misleading, so it's omitted)
- Mini-map

These are realistic follow-up features — see [Future Improvements](#10-future-improvements) for notes on implementing each.

## 3. Tech stack

**Frontend:** React 19, Vite, Tailwind CSS, React Router, Socket.IO Client, Konva + React Konva, Zustand, Axios, Framer Motion, React Hot Toast, Lucide React

**Backend:** Node.js, Express.js, MongoDB, Mongoose, Socket.IO, JWT, bcryptjs, Cloudinary, Multer, dotenv, Helmet, express-rate-limit, express-mongo-sanitize

## 4. Folder structure

```
whiteboard-pro/
├── backend/
│   ├── config/            # db.js, cloudinary.js
│   ├── controllers/       # auth, user, room, admin
│   ├── middlewares/       # auth, error handling, upload, async wrapper
│   ├── models/            # User, Room, Shape, Message, Comment, ActivityLog
│   ├── routes/             # REST endpoints, grouped by resource
│   ├── socket/             # socket auth + all real-time event handlers
│   ├── utils/              # token helpers, validators
│   ├── server.js
│   ├── package.json
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── components/     # Button, Input, Modal, Toolbar, CanvasBoard, ChatPanel, ...
    │   ├── pages/           # Landing, Login, Register, Dashboard, RoomPage, Admin, ...
    │   ├── layouts/         # AuthLayout, AppLayout
    │   ├── hooks/           # useSocketRoom, useKeyboardShortcuts, useDebounce
    │   ├── store/           # Zustand: useBoardStore, useRoomStore
    │   ├── context/         # AuthContext, ThemeContext
    │   ├── services/        # api.js, socket.js, services.js
    │   ├── App.jsx, main.jsx, index.css
    ├── package.json
    ├── tailwind.config.js
    └── .env.example
```

## 5. Installation

### Prerequisites
- Node.js 18+
- A MongoDB instance (local or [MongoDB Atlas](https://www.mongodb.com/atlas))
- A free [Cloudinary](https://cloudinary.com) account (only needed for avatar uploads)

### Clone / unzip, then install both apps

```bash
cd backend
npm install

cd ../frontend
npm install
```

## 6. Environment variables

### `backend/.env` (copy from `backend/.env.example`)

```
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/whiteboard-pro
JWT_SECRET=change_this_to_a_long_random_secret
JWT_EXPIRES_IN=7d
COOKIE_EXPIRES_DAYS=7
CLIENT_URL=http://localhost:5173
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

### `frontend/.env` (copy from `frontend/.env.example`)

```
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

## 7. Running the app

### MongoDB setup
Run MongoDB locally (`mongod`), or create a free cluster on MongoDB Atlas and paste its connection string into `MONGO_URI`. No manual schema setup is needed — Mongoose creates collections automatically on first write.

### Backend

```bash
cd backend
npm run dev
# WhiteBoard Pro server running on port 5000
```

### Frontend

```bash
cd frontend
npm run dev
# Local: http://localhost:5173
```

Open `http://localhost:5173`, register an account, create a room, and open the same room URL in a second browser (or incognito window) to see real-time collaboration in action.

### Socket.IO setup notes
Socket.IO is initialized in `backend/server.js` and authenticates each connection with the same JWT used for REST calls (sent via `socket.handshake.auth.token`). All real-time logic — presence, drawing sync, chat, comments — lives in `backend/socket/socketHandler.js`. No separate service or port is needed; it shares the Express HTTP server.

## 8. Making a user an admin

There's no signup flag for this by design. Promote a user manually once you've registered:

```js
// In a mongo shell or Compass, against your whiteboard-pro database:
db.users.updateOne({ email: "you@company.com" }, { $set: { role: "admin" } })
```

Then visit `/admin` while logged in as that user.

## 9. Deployment

- **Backend:** deploy to Render, Railway, or a VM. Set all `backend/.env` variables in your host's dashboard. Make sure `CLIENT_URL` matches your deployed frontend origin (used for CORS and cookies).
- **Frontend:** `npm run build` produces a static `dist/` folder — deploy it to Vercel, Netlify, or any static host. Set `VITE_API_URL` / `VITE_SOCKET_URL` to your deployed backend URL at build time.
- **Database:** use MongoDB Atlas in production instead of a local instance.
- Ensure your backend host supports WebSockets (Socket.IO falls back to polling, but WebSocket support gives much better latency).

## 10. Future improvements

- **AI shape recognition:** run a lightweight ONNX/TensorFlow.js model client-side to snap rough pen strokes to clean rectangles/circles/arrows.
- **Voice notes:** record short audio clips client-side (MediaRecorder API), upload to Cloudinary, and attach as a playable shape.
- **PDF export:** render the Konva stage to canvas, then pipe into `pdf-lib` or `jspdf` on the client.
- **Version history:** snapshot the `shapes` collection on an interval or on "save" and let users restore a prior snapshot.
- **Email invites:** wire up Nodemailer or a transactional email API (Postmark/SendGrid) and send a room invite link.
- **Mini-map:** render a scaled-down `<Stage>` in a corner showing a bounding-box overview of all shapes.

---

Built as a demonstration of a production-shaped, real-time MERN application — real auth, real persistence, real Socket.IO sync, no mocked data.
