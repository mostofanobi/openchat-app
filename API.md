# Chat API — Documentation

Base URL: `https://frontend-task-chatapp.onrender.com/api`
WebSocket: `https://frontend-task-chatapp.onrender.com` (root, not `/api`)

The original OpenAPI spec only documents requests, not responses — so everything below on the response side comes from actually testing the live API, not the spec. Where I didn't get a chance to fully confirm something, I've said so instead of guessing.

## How auth works

Log in once via `POST /auth/login`. You get back a JWT. Send it on every other request as:

```
Authorization: Bearer <token>
```

For the WebSocket, pass the same token in the Socket.IO handshake:

```js
io("https://frontend-task-chatapp.onrender.com", { auth: { token } });
```

## A quirk worth knowing up front

**Not every endpoint wraps its response the same way.** `GET /conversations` returns its array inside a `{ data: [...] }` envelope. `GET /users/search` returns a plain array, no wrapper. I only caught this by testing both directly — nothing in the spec calls it out. Worth double-checking any endpoint you haven't tested yet rather than assuming consistency.

---

## Auth

### `POST /auth/login`

Logs in or registers. New phone number → new user created automatically. Existing one → logs in. No separate signup step.

**Auth required:** No

**Body**

```json
{ "phone": "+10000000001", "name": "Alice" }
```

**Response**

```json
{
  "token": "jwt.token.here",
  "user": { "_id": "...", "phone": "+10000000001", "name": "Alice" }
}
```

**Notes**

- The user object uses `_id`, not `id` — that pattern holds for every entity in this API (users, conversations, messages), not just this one.
- Not fully confirmed: what happens if you log in again with the same phone but a different name — does it update the stored name, or ignore it? Worth testing before relying on it.

### `GET /auth/me`

Returns the currently authenticated user.

**Auth required:** Yes

**Response:** same `User` shape as above.

---

## Users

### `GET /users/search?q=<term>`

Search by name or phone.

**Auth required:** Yes

**Response** — plain array, no envelope:

```json
[{ "_id": "...", "phone": "+10000000002", "name": "Bob" }]
```

**Notes**

- `q` is the correct query param — confirmed working.
- Doesn't appear to include your own account in results.

---

## Conversations

A conversation is either **direct** (1-to-1) or a **group** (3+ members). The response shape differs depending on which:

```ts
// direct
{ _id, type: "direct", participant: User, lastMessage?, updatedAt }

// group
{ _id, type: "group", name, participantIds: string[], admins?: string[], lastMessage?, updatedAt }
```

`participant` on a direct conversation is already resolved to the _other_ person — you don't need to figure out who's who from a list.

### `GET /conversations`

Lists all your conversations, direct and group mixed together.

**Auth required:** Yes

**Response** — wrapped:

```json
{
  "data": [
    /* array of direct/group conversations, shape above */
  ]
}
```

### `POST /conversations`

Starts a direct conversation.

**Auth required:** Yes

**Body**

```json
{ "userId": "<other user's _id>" }
```

**Response:** a direct conversation object.

**Not confirmed:** what happens if you call this again for a conversation that already exists — returns the existing one, or creates a duplicate? Test this before assuming either behavior.

### `GET /conversations/{id}/messages`

Message history for a conversation.

**Auth required:** Yes

**Not fully confirmed:** the exact pagination style — whether it's cursor-based (`before`/`after`) or page-based (`page`/`limit`), and whether messages come back oldest-first or newest-first. This genuinely matters for anyone implementing infinite scroll, and I'd flag it as the one thing worth nailing down with a fresh Postman pass before building against it.

---

## Groups

Groups need a name and 3+ members total. The creator starts as the first admin. Only admins can add/remove members, promote other admins, or rename the group. Any member can leave on their own.

### `POST /conversations/group`

**Auth required:** Yes

**Body**

```json
{ "name": "Team Chat", "participantIds": ["<id1>", "<id2>"] }
```

**Note:** I sent 2 IDs here (not 3) on the assumption the creator is auto-included, making the real total 3. Worth double-checking this assumption if the group-size validation ever rejects a request unexpectedly.

**Response:** a group conversation object.

### `POST /conversations/{id}/participants`

Add members. Admin only.

**Body:** `{ "participantIds": ["<id>"] }`

### `DELETE /conversations/{id}/participants/{userId}`

Remove a member — or leave, if `userId` is your own ID. Admin required to remove someone else; anyone can remove themselves.

### `POST /conversations/{id}/admins`

Promote a member. Admin only.

**Body:** `{ "userId": "<id>" }`

### `PATCH /conversations/{id}`

Rename a group. Admin only.

**Body:** `{ "name": "New name" }`

**Not confirmed:** what happens if the last remaining admin leaves — does the API auto-promote someone else, block the action, or let the group end up with no admin at all? None of my testing exercised this path.

---

## Messages

### `POST /messages`

Sends a message — same endpoint for both direct and group conversations.

**Auth required:** Yes

**Body**

```json
{ "conversationId": "<id>", "text": "hello" }
```

**Response:** the created message —

```json
{
  "_id": "...",
  "conversation": "<id>",
  "sender": "<userId>",
  "text": "hello",
  "createdAt": "..."
}
```

**Not confirmed:** whether empty or whitespace-only text is rejected server-side, or only by client-side validation. I built the frontend to block it client-side regardless, but if the server doesn't also enforce it, that's a gap worth noting rather than assuming is covered.

---

## System

### `GET /health`

Health check, no auth required.

---

## WebSocket (Socket.IO)

Not part of the OpenAPI spec — this is from the assignment notes plus what I could observe.

**Connect**

```js
const socket = io("https://frontend-task-chatapp.onrender.com", {
  auth: { token },
});
```

Missing or invalid token gets rejected at the handshake.

**Events**

| Direction       | Event                  | Payload                       | Notes                                                                                                                                                                                                                                                                       |
| --------------- | ---------------------- | ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| client → server | `message:send`         | `{ conversationId, text }`    | The frontend I built sends messages via `POST /messages` instead and just listens for the confirmation — didn't end up needing this event directly, so it's untested from my side.                                                                                          |
| server → client | `message:new`          | full message object           | Fires when a new message arrives. **Not confirmed** whether the sender also receives this for their own message — I built the frontend to de-dupe against it either way, so it works correctly regardless of the real answer, but I'd confirm this properly with more time. |
| server → client | `conversation:updated` | conversation object (assumed) | Fires when a group you're in changes — created, renamed, or membership/admin changes.                                                                                                                                                                                       |

---

## If I were redesigning this API

A few small things, just as observations rather than complaints:

- Pick one response envelope convention and use it everywhere — the `{ data: [...] }` vs. bare-array inconsistency between `/conversations` and `/users/search` is the kind of thing that costs real debugging time for no real benefit.
- A `DELETE /conversations/{id}` (even if scoped to "leave/hide for me") would match how basically every chat app behaves — right now there's no way to remove a conversation from your own view at the API level at all.
- A way to fetch full user details for a list of IDs (`GET /users?ids=...`) would close the biggest real gap I ran into — group conversations only expose participant IDs, with no way to resolve them to names without the current user having encountered that person elsewhere first.

## Issues I ran into

- `/conversations` and `/users/search` wrap their responses differently — one's enveloped, one isn't. Only found by testing both directly.
- No endpoint resolves a user ID to their profile outside of search — this makes group member names unavailable unless the current user has independently seen that person somewhere else in the app.
- No delete-conversation endpoint exists at all, only group-scoped member removal.
- A few response shapes (message pagination style, whether `message:new` echoes back to the sender) I wasn't able to fully pin down with the testing time I had — noted inline above rather than guessed at.
