# Node.js Ecommerce API

REST API for an ecommerce backend built with Express, MongoDB, and Mongoose. It includes authentication, authorization, product catalog resources, reviews, image uploads, filtering, sorting, field limiting, searching, pagination, and product dummy-data seeding.

## Features

- JWT authentication with signup, login, password reset code, and password reset.
- Role-based authorization for `user`, `manager`, and `admin`.
- CRUD APIs for categories, subcategories, brands, products, users, and reviews.
- Image upload and resizing with Multer and Sharp.
- MongoDB persistence with Mongoose models.
- Reusable factory handlers for common CRUD operations.
- API query helpers for pagination, filtering, sorting, field selection, and keyword search.
- Global error handling for development and production.

## Tech Stack

- Node.js
- Express 5
- MongoDB / Mongoose
- JWT
- bcrypt
- express-validator
- multer
- sharp
- nodemailer

## Project Structure

```text
api/                 Route definitions
config/              Database connection
middlewares/         Error, validation, and upload middleware
models/              Mongoose schemas
services/            Business logic and controllers
uploads/             Uploaded and processed images
utils/               Helpers, validators, dummy data, seeder
server.js            Application entrypoint
config.env           Local environment configuration
```

## Getting Started

### Prerequisites

- Node.js
- npm
- MongoDB database connection string

### Installation

```bash
npm install
```

### Environment Variables

Create a `config.env` file in the project root:

```env
PORT=8000
NODE_ENV=development

DB_URI=mongodb+srv://<user>:<password>@<cluster>/<database>?retryWrites=true&w=majority
BASE_URL=http://localhost:8000

JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=90d

EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@example.com
EMAIL_PASSWORD=your-app-password
```

Do not commit real database credentials, JWT secrets, or email passwords. If this repository has been shared with real values in `config.env`, rotate those credentials.

### Run the Server

Development:

```bash
npm run start:dev
```

Production:

```bash
npm run start:prod
```

The API runs on `http://localhost:8000` by default.

> `start:dev` uses `nodemon`. If it is not available, install it as a dev dependency or run with `npx nodemon server.js`.

## Authentication

Protected routes require a bearer token:

```http
Authorization: Bearer <jwt-token>
```

### Auth Endpoints

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| POST | `/api/v1/auth/signup` | Public | Create a user account and return a token |
| POST | `/api/v1/auth/login` | Public | Login and return a token |
| POST | `/api/v1/auth/forgetpassword` | Public | Send password reset code by email |
| POST | `/api/v1/auth/verifyresetcode` | Public | Verify reset code |
| POST | `/api/v1/auth/resetpassword` | Public | Reset password and return a new token |

Signup body:

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "123456",
  "passwordConfirm": "123456"
}
```

Login body:

```json
{
  "email": "john@example.com",
  "password": "123456"
}
```

## API Endpoints

Base URL:

```text
http://localhost:8000/api/v1
```

### Categories

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| GET | `/categories` | Public | List categories |
| GET | `/categories/:id` | Public | Get category by id |
| POST | `/categories` | Admin, Manager | Create category |
| PUT | `/categories/:id` | Admin, Manager | Update category |
| DELETE | `/categories/:id` | Admin | Delete category |
| GET | `/categories/:categoryId/subcategories` | Public | List subcategories for a category |
| POST | `/categories/:categoryId/subcategories` | Admin, Manager | Create subcategory under a category |

Category create/update accepts `multipart/form-data` with:

- `name`
- `image` file, optional

### Subcategories

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| GET | `/subcategories` | Public | List subcategories |
| GET | `/subcategories/:id` | Public | Get subcategory by id |
| POST | `/subcategories` | Admin, Manager | Create subcategory |
| PUT | `/subcategories/:id` | Admin, Manager | Update subcategory |
| DELETE | `/subcategories/:id` | Admin | Delete subcategory |

Subcategory body:

```json
{
  "name": "Phones",
  "category": "categoryMongoId"
}
```

### Brands

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| GET | `/brands` | Public | List brands |
| GET | `/brands/:id` | Public | Get brand by id |
| POST | `/brands` | Admin, Manager | Create brand |
| PUT | `/brands/:id` | Admin, Manager | Update brand |
| DELETE | `/brands/:id` | Admin | Delete brand |

Brand create/update accepts `multipart/form-data` with:

- `name`
- `image` file, optional

### Products

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| GET | `/products` | Public | List products |
| GET | `/products/:id` | Public | Get product by id |
| POST | `/products` | Admin, Manager | Create product |
| PUT | `/products/:id` | Admin, Manager | Update product |
| DELETE | `/products/:id` | Admin | Delete product |

Product create/update accepts `multipart/form-data` with:

- `title`
- `description`
- `quantity`
- `price`
- `priceAfterDiscount`, optional
- `colors`, optional array of strings
- `category`
- `subCategories`, optional array of subcategory ids
- `brand`, optional brand id
- `imageCover` file
- `images` files, up to 5

### Users

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| GET | `/users/getMe` | Logged-in user | Get current user profile |
| PUT | `/users/changeMyPassword` | Logged-in user | Change current user password |
| PUT | `/users/updateMe` | Logged-in user | Update current user profile |
| DELETE | `/users/deactiveMe` | Logged-in user | Deactivate current user account |
| GET | `/users` | Admin | List users |
| POST | `/users` | Admin | Create user |
| GET | `/users/:id` | Admin | Get user by id |
| PUT | `/users/:id` | Admin | Update user |
| DELETE | `/users/:id` | Admin | Delete user |
| PUT | `/users/changepassword/:id` | Admin | Change user password |

User image upload field:

- `profileImage`

### Reviews

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| GET | `/reviews` | Public | List reviews |
| GET | `/reviews/:id` | Public | Get review by id |
| POST | `/reviews` | User | Create review |
| PUT | `/reviews/:id` | User | Update review |
| DELETE | `/reviews/:id` | Admin, Manager, User | Delete review |

Review body:

```json
{
  "title": "Good product",
  "rating": 5,
  "comment": "I liked it",
  "user": "userMongoId",
  "product": "productMongoId"
}
```

## Query Parameters

List endpoints support these query parameters:

| Parameter | Example | Description |
| --- | --- | --- |
| `page` | `?page=2` | Page number |
| `limit` | `?limit=10` | Items per page |
| `sort` | `?sort=price,-createdAt` | Sort fields |
| `fields` | `?fields=title,price` | Select returned fields |
| `keyword` | `?keyword=phone` | Search by name for most resources |
| Comparisons | `?price[gte]=100&price[lte]=500` | Supports `gte`, `gt`, `lte`, `lt` |

Example:

```http
GET /api/v1/products?keyword=phone&price[gte]=100&sort=-createdAt&page=1&limit=10
```

## Image Uploads

Uploaded images are processed into JPEG files and stored under:

```text
uploads/categories
uploads/brands
uploads/products
uploads/users
```

Static files are served from the `uploads` directory. Public image URLs are built from `BASE_URL`.

## Seed Dummy Products

The seeder reads `utils/dummyData/products.json`.

Import products:

```bash
node utils/dummyData/seeder.js -i
```

Delete products:

```bash
node utils/dummyData/seeder.js -d
```

## Error Responses

In development, errors include stack details. In production, responses include only status and message.

Example production error:

```json
{
  "status": "error",
  "message": "Invalid token, please login again"
}
```

## Notes

- `config.env` is loaded directly from the project root.
- The default API version prefix is `/api/v1`.
- MongoDB ObjectId validation is enforced for route params and referenced ids.
- Passwords are hashed with bcrypt before saving users.
- The current review update validator is incomplete in the codebase, so ownership checks for review updates should be reviewed before production use.
