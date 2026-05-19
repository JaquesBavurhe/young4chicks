# Young4ChickS Web App

<p align="center">
  <img src="./preview1.png" alt="Young4ChickS preview 1" width="48%" />
  <img src="./preview2.png" alt="Young4ChickS preview 2" width="48%" />
</p>
<p align="center">
  <img src="./preview3.png" alt="Young4ChickS preview 3" width="48%" />
  <img src="./preview4.png" alt="Young4ChickS preview 4" width="48%" />
</p>

Young4ChickS is a poultry management web application built to support brooder operations, farmer onboarding, chick stock handling, and request tracking in one place. The platform is designed around role-based access for farmers, brooder managers, and sales representatives.

## Overview

The application uses an Express.js server with Pug templates for rendering views, MongoDB with Mongoose for persistence, and Passport for authentication. It provides a foundation for managing chicks inventory, user registration, operational dashboards, and request workflows for poultry businesses.

## Key Features

- Role-based user registration and login for `farmer`, `brooderManager`, and `salesRep`
- Farmer onboarding with profile details such as NIN, phone number, location, and farmer type
- Chick stock capture and stock listing workflows
- Chick request submission flow for authenticated farmers
- Manager dashboard with request counts, farmer totals, and sales summary metrics
- Server-rendered UI using Pug templates and static assets served from `public/`

## Tech Stack

- Node.js
- Express.js
- MongoDB
- Mongoose
- Passport
- Passport Local Mongoose
- Pug
- dotenv
- moment

## Project Structure

```text
Young4chickS webApp/
|-- app.js
|-- package.json
|-- middleware/
|-- models/
|-- public/
|-- routes/
|-- views/
```

## Getting Started

### Prerequisites

- Node.js 18 or later
- npm
- MongoDB connection string

### Installation

1. Clone the repository:

```bash
git clone https://github.com/JBavurhe/Young4ChickS.git
cd Young4ChickS
```

2. Install dependencies:

```bash
npm install
```

3. Create a `.env` file in the project root and add:

```env
DATABASE=your_mongodb_connection_string
```

4. Start the application:

```bash
npm start
```

5. Open the app in your browser:

```text
http://localhost:3000
```

## Available Script

```bash
npm start
```

Runs the application with `nodemon` using `app.js` as the entry point.

## Authentication and Roles

The application is configured with Passport Local Mongoose and currently authenticates users using the `email` field. Access rules in the middleware support:

- `brooderManager`
- `farmer`
- `salesRep`

## Data Models

Core domain models in the project include:

- `User`
- `chickStock`
- `chickRequest`
- `feedStock`
- `feedRequest`

## Notes

- The server listens on port `3000`
- Environment configuration currently expects `process.env.DATABASE`
- The project uses server-rendered Pug views rather than a frontend SPA
- No automated test suite is configured yet in `package.json`

## Repository

- Homepage: <https://github.com/JBavurhe/Young4ChickS#readme>
- Issues: <https://github.com/JBavurhe/Young4ChickS/issues>

## License

This project is licensed under the `ISC` license.
