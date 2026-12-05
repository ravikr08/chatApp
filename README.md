# Chat Messenger

A real-time messaging application built with Angular and Firebase. It supports one-to-one conversations and group chats, with contact discovery and unread-message indicators.

## Live Demo

[Open Chat Messenger](https://ravikr08.github.io/chatApp/)

## Features

- **User discovery:** Search for people by name.
- **Contacts:** Add people to your contact list.
- **Direct conversations:** Exchange messages in one-to-one chats.
- **Group conversations:** Create and participate in group chats.
- **Real-time updates:** Messages and conversation changes are synchronized through Firebase.
- **Unread indicators:** Display unread message counts for conversations.

## Tech Stack

- Angular 13
- TypeScript
- AngularFire
- Firebase / Cloud Firestore
- RxJS
- GitHub Pages

## Run Locally

### Prerequisites

- Node.js and npm
- Angular CLI (optional; the project scripts use the local CLI)
- A Firebase project with Cloud Firestore configured

Clone the repository and install dependencies:

```bash
git clone https://github.com/ravikr08/chatApp.git
cd chatApp
npm install
```

### Configure Firebase

Create or select a Firebase project and configure the app with that project's web configuration. Keep any private credentials or environment-specific values out of version control. Review the environment files under `src/environments/` before running the app.

### Start the application

```bash
npm start
```

Open [http://localhost:4200](http://localhost:4200).

## Available Commands

| Command | Description |
|---|---|
| `npm start` | Start the Angular development server |
| `npm run build` | Build the application |
| `npm test` | Run unit tests with Karma |
| `npm run watch` | Build continuously in development mode |

## Repository

[View the source code](https://github.com/ravikr08/chatApp)
