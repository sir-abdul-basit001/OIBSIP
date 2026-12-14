# 🍕 PizzaGo | Full-Stack Pizza Delivery Application

PizzaGo is a full-stack pizza delivery platform developed as part of the Level 3 Web Development Internship at Oasis Infobyte.

The application provides a complete online pizza ordering experience, allowing customers to explore pizzas, manage their carts, place orders, and track their order status. It also includes an administrative dashboard for managing pizzas, orders, customers, and inventory.

## 🚀 Key Features

### Customer Features

- User registration and secure authentication.
- Browse pizzas and explore categories.
- Search and discover available pizzas.
- View detailed pizza information.
- Add and remove products from the shopping cart.
- Manage delivery information.
- Place orders through checkout.
- Razorpay test payment integration.
- Cash on Delivery option.
- View order history.
- Track order status.
- Responsive customer interface.

### Admin Features

- Dedicated admin dashboard.
- Manage pizza products.
- Create and manage categories.
- View and manage customer orders.
- Update order statuses.
- Manage customer accounts.
- Monitor inventory and stock levels.
- View sales and order statistics.

### Additional Features

- Protected routes and role-based access.
- Server-side payment verification.
- Image uploads using Cloudinary.
- Email notifications.
- Responsive design for desktop and mobile devices.

## 🛠️ Technology Stack

| Technology   | Purpose                  |
| ------------ | ------------------------ |
| React.js     | Frontend development     |
| Vite         | Frontend build tool      |
| Tailwind CSS | UI styling               |
| Node.js      | Backend runtime          |
| Express.js   | REST API                 |
| MongoDB      | Database                 |
| Mongoose     | Database modeling        |
| JWT          | Authentication           |
| Razorpay     | Test payment integration |
| Cloudinary   | Image storage            |
| Nodemailer   | Email notifications      |

## 📸 Application Screenshots

All application screenshots are available in the `screenshots/` directory.

The collection includes the homepage, menu, pizza details, shopping cart, checkout, payment, order tracking, customer orders, admin dashboard, product management, order management, inventory, and mobile layout.

## 📂 Project Structure

```text
WebDev-L3-PizzaDelivery/
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── backend/
│   ├── src/
│   ├── server.js
│   └── package.json
│
├── screenshots/
│   ├── 01-home.png
│   ├── 02-menu.png
│   ├── 03-pizza-details.png
│   ├── 04-cart.png
│   ├── 05-checkout.png
│   ├── 06-razorpay.png
│   ├── 07-order-tracking.png
│   ├── 08-my-orders.png
│   ├── 09-admin-dashboard.png
│   ├── 10-manage-pizzas.png
│   ├── 11-manage-orders.png
│   ├── 12-inventory.png
│   └── 13-mobile.png
│
├── README.md
├── SUBMISSION_CHECKLIST.md
└── .gitignore
```

## ⚙️ Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/sir-abdul-basit001/WebDev-L3-PizzaDelivery.git
cd WebDev-L3-PizzaDelivery
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Configure your backend environment variables in `.env` using the required configuration.

Start the backend:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Configure the frontend environment variables.

Start the frontend:

```bash
npm run dev
```

## 🔐 Environment Configuration

Create your own environment files locally.

Backend configuration may include:

- MongoDB connection URI
- JWT secret
- Client URL
- Cloudinary credentials
- Razorpay test credentials
- Email service credentials

Frontend configuration:

- VITE_API_URL

Never commit environment files or private API credentials.

## 💳 Payment Integration

PizzaGo integrates Razorpay in test mode for payment testing.

The payment workflow includes order creation, payment processing, and server-side payment verification.

Use test credentials and test payment methods only.

## 🌐 Project Links

- Live Demo: [Add your deployment URL](#)
- GitHub Repository: [PizzaGo Source Code](https://github.com/sir-abdul-basit001/WebDev-L3-PizzaDelivery)
- Demo Video: [Add your video URL](#)

## 🎓 Internship Information

**Program:** Web Development Internship  
**Organization:** Oasis Infobyte  
**Level:** Level 3  
**Project:** Pizza Delivery Full-Stack Application

## 👨‍💻 Developer

**Abdul Basit**

Full-Stack MERN Developer

- GitHub: [sir-abdul-basit001](https://github.com/sir-abdul-basit001)
- Portfolio: [Visit Portfolio](https://sir-abdul-basit-portfolio.vercel.app/)
- LinkedIn: [Connect on LinkedIn](https://www.linkedin.com/in/abdul-basit-961550426/)

---

Developed with dedication as part of the Oasis Infobyte Web Development Internship.
