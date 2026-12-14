# 🍕 PizzaGo | Full-Stack Pizza Delivery Application

PizzaGo is a full-stack pizza delivery application developed as part of the Level 3 Web Development Internship at Oasis Infobyte.

The platform provides customers with an online pizza ordering experience, including browsing pizzas, managing shopping carts, placing orders, making payments, and tracking order status. It also provides an administrative dashboard for managing products, categories, orders, customers, and inventory.

## 🚀 Key Features

### 👤 Customer Features

- User registration and secure login.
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

### 🛠️ Admin Features

- Dedicated admin dashboard.
- Manage pizza products.
- Create and manage categories.
- View and manage customer orders.
- Update order statuses.
- Manage customer accounts.
- Monitor inventory and stock levels.
- View sales and order statistics.

### ✨ Additional Features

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

The project includes 13 screenshots demonstrating the customer experience and admin dashboard.

| Screenshot             | Description              |
| ---------------------- | ------------------------ |
| 01-home.png            | Homepage                 |
| 02-menu.png            | Pizza menu               |
| 03-pizza-details.png   | Pizza details            |
| 04-cart.png            | Shopping cart            |
| 05-checkout.png        | Checkout                 |
| 06-razorpay.png        | Payment interface        |
| 07-order-tracking.png  | Order tracking           |
| 08-my-orders.png       | Customer orders          |
| 09-admin-dashboard.png | Admin dashboard          |
| 10-manage-pizzas.png   | Pizza management         |
| 11-manage-orders.png   | Order management         |
| 12-inventory.png       | Inventory management     |
| 13-mobile.png          | Mobile responsive layout |

View all screenshots in the [screenshots directory](./screenshots).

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

### 1. Clone the Repository

```bash
git clone https://github.com/sir-abdul-basit001//OIBSIP/WebDev-L3-PizzaDelivery.git
cd WebDev-L3-PizzaDelivery
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend directory and configure the required environment variables.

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

Create the frontend environment file and configure:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

### 4. Open the Application

```text
http://localhost:5173
```

Check your actual backend port and API configuration before using these example values.

## 🔐 Environment Configuration

The application requires environment variables for external services.

Backend configuration may include:

- MongoDB connection URI.
- JWT secret.
- Client URL.
- Cloudinary credentials.
- Razorpay test credentials.
- Email service credentials.

Frontend configuration:

- VITE_API_URL.

Never upload `.env` files, passwords, private keys, or API credentials to GitHub.

## 💳 Payment Integration

PizzaGo integrates Razorpay in test mode for payment testing.

The payment workflow includes:

- Order creation.
- Payment processing.
- Server-side payment verification.
- Payment status management.

Cash on Delivery is also available.

Use test credentials and test payment methods only.

## 🌐 Project Links

- GitHub Repository: [PizzaGo Source Code](https://github.com/sir-abdul-basit001/WebDev-L3-PizzaDelivery)
- Screenshots: [View Application Screenshots](https://github.com/sir-abdul-basit001/WebDev-L3-PizzaDelivery/tree/main/screenshots)
- Live Demo: To be added after deployment.
- Demo Video: To be added after recording.

## 🎓 Internship Information

| Detail       | Information                           |
| ------------ | ------------------------------------- |
| Organization | Oasis Infobyte                        |
| Program      | Web Development Internship            |
| Level        | Level 3                               |
| Project      | Pizza Delivery Full-Stack Application |

## 👨‍💻 Developer

**Abdul Basit**

Full-Stack MERN Developer

- GitHub: [sir-abdul-basit001](https://github.com/sir-abdul-basit001)
- Portfolio: [Visit My Portfolio](https://sir-abdul-basit-portfolio.vercel.app/)
- LinkedIn: [Connect with Me](https://www.linkedin.com/in/abdul-basit-961550426/)

---

Developed as part of the Oasis Infobyte Level 3 Web Development Internship.
