# Auto Repair Shop Management System

This project is a full-stack web application that digitizes the daily operations of an auto repair shop (or service center), offering dedicated dashboards for both customers and mechanics.

## 🚀 Features

- **Multi-Role Support**: Separate login and management dashboards for Customers and Mechanics.
- **Vehicle Management**: Register and track vehicles (license plate, brand, model, year) belonging to customers.
- **Service Records**: Track the status of service requests created for vehicles (Pending, In Progress, Completed, Cancelled).
- **Parts and Inventory Management**: Track the price and quantity of spare parts used during service operations.
- **Payment Tracking**: Record payments (Cash, Credit Card, Bank Transfer) made for service records.
- **Excel Export**: Support for exporting system data to Excel (.xlsx) format for reporting.
- **API Documentation**: Automated API documentation with Swagger UI integration.

## 🛠️ Tech Stack

### Frontend
- **Framework**: [Next.js 14](https://nextjs.org/) (App Router)
- **Library**: [React 18](https://reactjs.org/)
- **Styling & UI**: [Tailwind CSS](https://tailwindcss.com/), [shadcn/ui](https://ui.shadcn.com/) (Radix UI)
- **State Management & Data Fetching**: [React Query](https://tanstack.com/query/latest)
- **Form Management & Validation**: [React Hook Form](https://react-hook-form.com/) + [Zod](https://zod.dev/)

### Backend
- **Server**: [Express.js](https://expressjs.com/) (Node.js)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **ORM & Database**: [Prisma ORM](https://www.prisma.io/), Microsoft SQL Server (MSSQL)
- **Authentication**: [JSON Web Token (JWT)](https://jwt.io/), [bcrypt](https://www.npmjs.com/package/bcrypt)
- **Tools**: [ExcelJS](https://github.com/exceljs/exceljs) (Reporting), [Swagger UI](https://swagger.io/tools/swagger-ui/) (API Docs)

## 📁 Project Structure

- `/api` - Express.js based RESTful API (Controller, Service, Route, and Middleware architecture)
- `/app` - Next.js 14 App Router pages (Customer and Mechanic dashboards, Auth pages)
- `/components` - Reusable React components and shadcn/ui components
- `/lib` - API client, authentication helpers, and React Query configuration
- `/prisma` - Database schema, migration files, and seed scripts

## ⚙️ Installation and Running

### Prerequisites
- Node.js (v18 or higher recommended)
- Microsoft SQL Server (or a cloud-based MSSQL service)

### Installation Steps

1. Clone the repository:
   ```bash
   git clone <repo-url>
   cd proje
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   Create a `.env` file in the root directory and configure the variables accordingly:
   ```env
   DATABASE_URL="sqlserver://<HOST>:<PORT>;database=<DB_NAME>;user=<USER>;password=<PASSWORD>;encrypt=true;trustServerCertificate=true;"
   JWT_SECRET="your_secret_key"
   ```

4. Prepare the database:
   ```bash
   npm run prisma:generate
   npm run prisma:migrate
   ```

5. (Optional) Seed the database with test data:
   ```bash
   npm run prisma:seed
   ```

### Running the Application

To start both the frontend and backend concurrently in the development environment:
```bash
npm run dev
```

- **Frontend**: `http://localhost:3001`
- **Backend API**: `http://localhost:3000` (or the port specified in your server configuration)
- **API Documentation**: `http://localhost:3000/api-docs`

## 📜 License

ISC

---
Made with ❤️ by Developer
