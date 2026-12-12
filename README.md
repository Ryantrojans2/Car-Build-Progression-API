# Car Building Progression API

## Project Overview

The Car Building Progression API is a RESTful API designed to track, manage, and compare cars, performance builds, and vehicle modifications.

Users can create cars, associate performance builds with those cars, and track individual modifications, including their costs and horsepower gains.

## Technologies Used

- Node.js
- Express.js
- SQLite
- Sequelize ORM
- Jest
- Supertest
- Postman

## Database Resources

The API uses three relational resources:

### 1. Cars
Stores vehicle information:
- Year
- Make
- Model
- Engine
- Description

### 2. Builds
Stores performance build information:
- Name
- Description
- Horsepower
- Total cost
- Build stage
- Associated car ID

### 3. Modifications
Stores individual vehicle upgrades:
- Name
- Category
- Brand
- Description
- Cost
- Horsepower gain
- Installation date
- Associated build ID

## Database Relationships

- One car can have multiple builds.
- Each build belongs to one car.
- One build can have multiple modifications.
- Each modification belongs to one build.
- Related builds and modifications are deleted when their parent record is deleted.

## Installation

1. Clone the repository:

   `git clone https://github.com/Ryantrojans2/Car-Build-Progression-API.git`

2. Enter the project folder:

   `cd Car-Build-Progression-API`

3. Install dependencies:

   `npm install`

4. Create a `.env` file:

   `PORT=3000`

   `DB_STORAGE=./database/car_builds.sqlite`

   `NODE_ENV=development`

5. Set up the database:

   `npm run setup`

6. Add sample data:

   `npm run seed`

7. Start the server:

   `npm start`

The API runs at `http://localhost:3000`.

## API Endpoints

Base URL: `http://localhost:3000`

### Cars

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/cars | Get all cars |
| GET | /api/cars/:id | Get one car |
| POST | /api/cars | Create a car |
| PUT | /api/cars/:id | Update a car |
| DELETE | /api/cars/:id | Delete a car |

### Builds

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/builds | Get all builds |
| GET | /api/builds/:id | Get one build |
| POST | /api/builds | Create a build |
| PUT | /api/builds/:id | Update a build |
| DELETE | /api/builds/:id | Delete a build |

### Modifications

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/modifications | Get all modifications |
| GET | /api/modifications/:id | Get one modification |
| POST | /api/modifications | Create a modification |
| PUT | /api/modifications/:id | Update a modification |
| DELETE | /api/modifications/:id | Delete a modification |

## Example Requests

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
  "brand": "K&N",
  "cost": 350,
  "horsepowerGain": 10
}
```

## Status Codes

- 200: Successful request
- 201: Resource successfully created
- 400: Invalid information or validation error
- 404: Resource or route not found
- 500: Internal server error

## Middleware

The API includes:
- JSON request parsing
- CORS support
- Request logging
- Centralized error handling

## Testing

Automated tests use Jest and Supertest.

Run the test suite with:

`npm test`

The initial test suite covers successful creation and error handling for all three resources.

## Postman Documentation

Public Postman documentation: 

_Add your published Postman documentation URL here._

## GitHub Repository

https://github.com/Ryantrojans2/Car-Build-Progression-API
