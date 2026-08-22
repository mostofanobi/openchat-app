# Part 3 — Thought Process Write-up

## Stack

Next.js (App Router) + TypeScript, TanStack Query, Zustand, Axios, Socket.IO, shadcn/ui, react-hook-form + Zod.

## Architecture & decisions

**Server data vs. local data — kept separate**

- **What:** TanStack Query handles anything that comes from the API (conversations, messages, search). Zustand only holds truly local stuff — auth session, a small users cache, hidden conversation IDs.
- **Why:** Mixing the two is where a lot of chat apps get messy — you end up with two sources of truth for the same data. Keeping the line clean from day one avoided that.

**Auth flow: cookie + middleware, not a client-side redirect**

- **What happened:** First version checked auth in a `useEffect`. On refresh, there'd be a quick flash of the login page before it corrected itself.
- **Why it happened:** Zustand's persisted store loads from localStorage _after_ the first render, so for a split second the app thinks you're logged out.
- **Fix:** Moved the actual "are you allowed here" check into Next.js middleware, which runs before the page even loads, reading a cookie instead of waiting on localStorage. No more flash.
- **Trade-off I'm flagging honestly:** that cookie isn't `httpOnly`, since there's no backend of my own to set it server-side — the app talks to the given API directly. So it's about as secure as localStorage, not more. The win is purely "no flash," not "more secure." A real production setup would proxy calls through a backend so the token never touches client-side JS at all.

**Sending messages feels instant, but failures don't just vanish**

- **What:** When you hit send, the message shows up immediately (optimistic update), then gets swapped for the real one once the server confirms.
- **The decision:** If sending fails, I don't roll it back silently. It stays on screen, marked as failed, with a retry option.
- **Why:** A message that pops up and then disappears is confusing — did it send or not? Leaving it visible with a clear "this didn't go through" is just more honest.

**Real-time is 100% socket-driven — no polling**

- New messages and group updates come in over `message:new` and `conversation:updated`, and get pushed straight into the Query cache. There's no interval refetch anywhere.
- One thing I built defensively: if the server ever echoes your own sent message back over the socket, it gets de-duped against the one already in the cache, so you never see a message twice.

**Auto-scroll only when it makes sense**

- **First attempt:** always snap to the newest message. Turned out to be annoying — if you scroll up to read old messages and a new one comes in, it yanks you back down.
- **Fixed version:** only auto-scrolls if you were already near the bottom. Otherwise it shows a small "new messages ↓" pill instead of moving your screen for you.
- Also made loading older messages (scrolling up) not jump the page around — it keeps your exact scroll position while older messages load in above.

**Which conversation is open lives in the URL, not in app state**

- Originally this was just a variable in Zustand. Moved it to actual routing (`/conversations/[id]`) so conversations are shareable/refreshable links, and so mobile naturally shows "list, then chat" without extra logic — it just follows the route.

**Group members you've never "met" show as "Member," not a lie**

- The API only gives group participant IDs, no names — and there's no endpoint to look someone up by ID. So I built a small cache that fills in names for anyone I've actually seen (search, login, a direct chat, adding them myself). If I've genuinely never seen that person's info, it just says "Member" instead of making something up.

**"Delete conversation" only removes it from your side**

- There's no delete endpoint in the API at all — only removing a member from a group. So delete just hides the conversation on your device. If a new message comes in later, it reappears (same as most real chat apps behave). This is stated directly in the confirmation popup, not hidden in fine print.

## How I used AI

I used Claude a lot through this — mostly as a pair programmer, not an autopilot.

- Scaffolding: API client setup, Query hooks, Zustand stores.
- Debugging real bugs as they came up: a hydration mismatch (turned out to be a browser extension, not my code), a weird nested-button error (Base UI vs Radix handling `asChild` differently), a CSS bug that made text wrap letter-by-letter in message bubbles.
- Drafting the first pass of API documentation, before I'd actually tested the live endpoints myself.

Things I pushed back on or changed instead of just accepting:

- Wouldn't let it guess API response shapes — every field stayed a TODO until I actually tested it in Postman. Turned out `/conversations` wraps its array differently than `/users/search` does, which I only caught by testing both.
- When messages showed "Unknown user," I asked for the real root cause instead of a quick patch — traced it back to the group-members gap above.
- Directly asked whether the cookie approach was actually secure, and got a straight answer: no, it's UX, not security. That's reflected honestly in this write-up instead of glossing over it.

## What I'd do with more time

- Nail down the last couple of open questions in the API docs — exact pagination style for message history, whether the socket really does echo your own messages back.
- Some real way to resolve group member names (an endpoint, or presence data) instead of the "Member" fallback.
- Virtualize the message list for very long conversations — held off because doing it properly means re-testing it against the scroll-position logic I already built.
- An offline send queue — detect no connection, hold messages, send them once you're back online.
- Move the auth token behind a real backend so it can be `httpOnly`.

## Issues I ran into with the API

- **Inconsistent response wrapping.** `/conversations` returns `{ data: [...] }`, `/users/search` returns a plain array. Not documented anywhere — only found by actually hitting both.
- **No way to resolve group member IDs to names .** Just IDs, no lookup endpoint. Worked around with a local cache; anyone not seen elsewhere shows as "Member."
- **No delete-conversation endpoint.** Only group member removal exists. Handled by hiding conversations locally instead, and said so plainly in the UI.
