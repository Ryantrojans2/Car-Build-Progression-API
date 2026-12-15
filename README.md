# Car Building Progression API

## Project Overview

The Car Building Progression API is a RESTful API built with Node.js and Express that allows users to track and manage cars, performance builds, and vehicle modifications.

Users can register accounts, log in securely, create cars, associate performance builds with those cars, and track individual modifications. The API also includes role-based access control so regular users can manage their own vehicles while administrators can access all records.

## Technologies Used

- Node.js
- Express.js
- SQLite
- Sequelize ORM
- JSON Web Tokens (JWT)
- bcryptjs
- Jest
- Supertest
- Postman

## Database Resources

The API uses four main relational resources:

### 1. Users

Stores account information:
- Username
- Email
- Hashed password
- Role (user or admin)

### 2. Cars

Stores vehicle information:
- Year
- Make
- Model
- Engine
- Description
- Associated user ID

### 3. Builds

Stores performance build information:
- Name
- Description
- Horsepower
- Total cost
- Build stage
- Associated car ID

### 4. Modifications

Stores individual vehicle upgrades:
- Name
- Category
- Description
- Cost
- Installation date
- Associated build ID

## Database Relationships

- One user can own multiple cars.
- Each car belongs to a user.
- One car can have multiple builds.
- Each build belongs to one car.
- One build can have multiple modifications.
- Each modification belongs to one build.
- Related builds and modifications are deleted when their parent record is deleted.

## Authentication and Authorization

The API uses JSON Web Tokens (JWT) to protect routes and authenticate users.

Available authentication features:

- User registration
- User login
- Password hashing with bcryptjs
- JWT token generation
- Token expiration
- Logout and token revocation

### User Roles

The API supports two roles:

**Regular User**
- Register and log in.
- Create and manage their own cars.
- View and manage builds associated with their own cars.
- View and manage modifications associated with their own builds.
- Cannot access another user's private vehicle records.

**Administrator**
- Access all users' car records.
- Manage builds and modifications across all users' cars.
- Has broader access than a regular user.

Protected routes require a valid JWT in the Authorization header:

`Authorization: Bearer YOUR_TOKEN`

## Installation

1. Clone the repository:

   `git clone https://github.com/Ryantrojans2/Car-Build-Progression-API.git`

2. Enter the project folder:

   `cd Car-Build-Progression-API`

3. Install dependencies:

   `npm install`

4. Create a `.env` file in the project root:

   ```env
   PORT=3000
   DB_STORAGE=./database/car_builds.sqlite
   NODE_ENV=development
   JWT_SECRET=your_private_random_secret
   ```

   Replace the JWT secret placeholder with a secure random secret. Do not upload your `.env` file to GitHub.

5. Set up the database:

   `npm run setup`

6. Add sample data:

   `npm run seed`

7. Start the server:

   `npm start`

The API runs at `http://localhost:3000`.

## API Endpoints

Base URL: `http://localhost:3000`

### Authentication

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| POST | /api/auth/register | Register a new user | No |
| POST | /api/auth/login | Log in and receive a JWT | No |
| POST | /api/auth/logout | Revoke the current token | Yes |

### Cars

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| GET | /api/cars | Get accessible cars | Yes |
| GET | /api/cars/:id | Get one accessible car | Yes |
| POST | /api/cars | Create a car | Yes |
| PUT | /api/cars/:id | Update a car | Yes |
| DELETE | /api/cars/:id | Delete a car | Yes |

The cars listing endpoint supports search, filtering, and pagination through query parameters:

- `search` — searches car make and model.
- `make` — filters by make.
- `model` — filters by model.
- `year` — filters by year.
- `page` — selects the results page.
- `limit` — controls the number of results per page, up to 100.

Example:

`GET /api/cars?search=Dodge&page=1&limit=10`

### Builds

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| GET | /api/builds | Get accessible builds | Yes |
| GET | /api/builds/:id | Get one accessible build | Yes |
| POST | /api/builds | Create a build | Yes |
| PUT | /api/builds/:id | Update a build | Yes |
| DELETE | /api/builds/:id | Delete a build | Yes |

### Modifications

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| GET | /api/modifications | Get accessible modifications | Yes |
| GET | /api/modifications/:id | Get one accessible modification | Yes |
| POST | /api/modifications | Create a modification | Yes |
| PUT | /api/modifications/:id | Update a modification | Yes |
| DELETE | /api/modifications/:id | Delete a modification | Yes |

## Example Requests

### Register a User

POST `/api/auth/register`

```json
{
  "username": "carfan",
  "email": "carfan@example.com",
  "password": "examplePassword123"
}
```

### Log In

POST `/api/auth/login`

```json
{
  "email": "carfan@example.com",
  "password": "examplePassword123"
}
```

A successful login returns a JWT token that must be included in requests to protected endpoints.

### Create a Car

POST `/api/cars`

```json
{
  "year": 2020,
  "make": "Dodge",
  "model": "Charger R/T",
  "engine": "5.7L HEMI V8",
  "description": "A V8 performance sedan."
}
```

### Create a Build

POST `/api/builds`

```json
{
  "carId": 1,
  "name": "Street Performance Build",
  "horsepower": 400,
  "totalCost": 2500,
  "stage": "Beginner"
}
```

### Create a Modification

POST `/api/modifications`

```json
{
  "buildId": 1,
  "name": "Cold Air Intake",
  "category": "Intake",
  "description": "Performance intake upgrade.",
  "cost": 350
}
```

## Status Codes

- 200: Successful request
- 201: Resource successfully created
- 400: Invalid information or validation error
- 401: Authentication required or invalid/expired token
- 403: Insufficient permissions
- 404: Resource or route not found
- 409: Duplicate username or email
- 500: Internal server error

## Middleware

The API includes:
- JSON request parsing
- CORS support
- Request logging
- JWT authentication
- Role-based authorization
- Centralized error handling

## Testing

Automated tests use Jest and Supertest.

Run the test suite with:

`npm test`

The current test suite contains 12 tests covering:

- User registration
- Login with incorrect credentials
- Access without authentication
- Token revocation after logout
- Car creation and validation
- Protection against accessing another user's car
- Administrator access to all users' cars
- Build creation and missing build errors
- Modification creation and missing modification errors

The current test suite passed all 12 tests.

## Postman Collection

The Postman collection contains requests for testing the API endpoints.

[Car Build Progression API Tests](https://www.postman.com/ryanlee610-4029234/car-build-progression-api/collection/bd35etr/car-build-progression-api-tests)

## GitHub Repository

[Car Building Progression API – GitHub](https://github.com/Ryantrojans2/Car-Build-Progression-API)
