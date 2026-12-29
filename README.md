# Streamline - Day Order Management System

A modern, efficient day order management system built with Nuxt 3, Vue.js, and Firebase. This application helps streamline the process of managing and tracking day orders with real-time notifications and administrative capabilities.

## Features

- 📱 PWA Support for mobile-first experience
- 🔔 Real-time notifications using Firebase
- 👥 User authentication and authorization
- 📊 Reporting and analytics dashboard
- 🎨 Dark/Light mode support
- 🔒 Secure data management with PostgreSQL and utilize Prisma ORM

## Tech Stack

- **Frontend**: Vue.js 3, Nuxt 3, TailwindCSS, Nuxt UI
- **Backend**: Node.js with Nuxt server routes
- **Database**: PostgreSQL - Neon.tech
- **Authentication**: JWT
- **Notifications**: Firebase Cloud Messaging
- **Realtime**: WebSockets for the live day order dashboard
- **Styling**: TailwindCSS

## Live Dashboard (WebSockets)

The frontend connects to a WebSocket server for live dashboard updates. Set the server URL with `NUXT_PUBLIC_WEBSOCKET_URL` (or `WEBSOCKET_URL`) in your environment. Any message received from the server (a plain string or JSON, for example `{ "type": "day-order:updated" }`) triggers a refresh of the day order lists. The client reconnects automatically if the connection drops.

When a day order creation message arrives, the reporting dashboard shows a "New Day Order Just In!" toast and plays a short chime (which can be muted with the speaker button next to the Live indicator). Day order creation messages can be either the raw created day order payload (what the server POSTs to `WEBSOCKET_NOTIFY_URL`) or a wrapped event such as `{ "type": "day-order:created", "dayOrder": { ... } }`.

## Database Changes

After pulling schema changes, run `npx prisma generate` and apply the schema to your database (for example with `npx prisma db push` or a Prisma migration).
