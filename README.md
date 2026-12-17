# Luminal Systems Website

A modern, responsive website developed for Luminal Systems. The application provides company information, services, pricing plans, customer registration, authentication, and an e-commerce checkout system.

## 1. Technologies Used

**Frontend**
- React.js
- Vite
- JavaScript
- CSS
- React Router DOM
- Firebase Authentication

**Backend**
- PHP
- MySQL
- REST API

**Development Tools**
- Visual Studio Code
- XAMPP
- Composer
- npm
- Git and GitHub

## 2. Project Structure

```text
LuminalSystems/
│
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   ├── vite.config.js
│   └── .env
│
├── backend/
│   ├── api/
│   ├── config/
│   ├── composer.json
│   ├── composer.lock
│   └── router.php
│
├── .gitignore
└── README.md
```

## 3. Prerequisites

Install the following software before running the project:

- Node.js and npm
- PHP
- XAMPP
- MySQL / MariaDB
- Composer
- Visual Studio Code

## 4. Clone the Repository

```bash
git clone https://github.com/arujan1569/LuminalSystems.git
```

Navigate to the project directory:

```bash
cd LuminalSystems
```

## 5. Database Setup

1. Open the XAMPP Control Panel.
2. Start Apache and MySQL.
3. Open phpMyAdmin:

   http://localhost/phpmyadmin

4. Create a new MySQL database using the database name configured in `backend/config/db.php`.
5. Import the project's database SQL file if one is provided, or create the required tables using the project's database schema.
6. Configure the database connection in:

   `backend/config/db.php`

Make sure the database host, database name, username, and password match your local MySQL configuration.

## 6. Backend Setup

Open a terminal and navigate to the backend directory:

```bash
cd backend
```

Install PHP dependencies:

```bash
composer install
```

Configure the database connection and other required credentials.

Start the PHP development server from the backend directory:

```bash
php -S localhost:8000 router.php
```

The backend will be available at:

http://localhost:8000

## 7. Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install the required dependencies:

```bash
npm install
```

Create a `.env` file in the frontend directory and add the environment variables required by the application.

Example:

```env
VITE_API_URL=http://localhost:8000/api
```

Add the required Firebase configuration variables if they are used by the frontend. Use the exact variable names referenced in the source code.

Start the development server:

```bash
npm run dev
```

Open the application in your browser:

http://localhost:5173

## 8. Environment Variables and Security

- Store private credentials and configuration values in environment files.
- Never upload passwords, API keys, or Firebase service account credentials to GitHub.
- Keep `.env` files excluded using `.gitignore`.
- Share a `.env.example` file containing placeholder values for other developers.
- Do not expose Firebase Admin credentials in frontend code.

Note: PHP environment variables must be loaded by the backend application or configured in the PHP environment before they can be used.

## 9. Running the Application

To run the complete application locally:

1. Start Apache and MySQL using XAMPP.
2. Make sure the MySQL database is configured.
3. Start the PHP backend server.
4. Start the React frontend using `npm run dev`.
5. Open http://localhost:5173 in your browser.

Make sure both frontend and backend servers are running.

## 10. GitHub Repository

Project Repository:

https://github.com/arujan1569/LuminalSystems

---

## Live Deployment

Hosted Demo:
https://luminalsystems.netlify.app/

GitHub Repository:
https://github.com/arujan1569/LuminalSystems

### Deployment Architecture

The React frontend is hosted on Netlify.

The PHP and MySQL backend runs locally using XAMPP.

The hosted version uses mock pricing and services data,
simulated checkout, simulated account setup and simulated
contact form submissions.

Real customer authentication, ePay sandbox integration,
Firebase Authentication and PHPMailer SMTP functionality
are available in the local full-stack version.

No actual payments, accounts or emails are created
through the hosted demonstration.

**Developed as part of the Luminal Systems Website Development Training Project.**