# 🎓 CampusGear – College Equipment Marketplace

CampusGear is a full-stack MERN web application designed specifically for college students to buy and sell used or new educational equipment within their college community.

The platform connects students who want to sell their unused equipment with students looking for affordable academic resources. It provides a simple, secure, and convenient campus marketplace.

## 🚀 Key Features

### 👨‍🎓 Student Marketplace
- Students can browse available products.
- Buy and sell used or new college equipment.
- View product details, images, descriptions, and prices.
- Search and filter products by category.
- View seller information.

### 🛒 Buying System
- Browse available products.
- View product details and pricing.
- Place purchase requests.
- Track purchase history.
- Purchased products become unavailable for other buyers.

### 💰 Selling System
- List equipment for sale.
- Upload product images.
- Add product name, description, category, and price.
- Manage listed products.
- Accept or reject purchase requests.
- Track sold products.

### 🔐 Authentication & User Management
- Student registration and login.
- Secure authentication.
- User profile management.
- Role-based access where applicable.

### 📦 Additional Features
- Wishlist and favourite products.
- Product availability management.
- Order and transaction history.
- Responsive user interface.

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| MongoDB Atlas | Database |
| Express.js | Backend framework |
| React.js | Frontend |
| Node.js | Backend runtime |
| JavaScript | Programming language |
| CSS | Styling |
| REST API | Frontend-backend communication |
| Git & GitHub | Version control |

## 📂 Project Structure

```text
CampusGear/
│
├── client/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── assets/
│       ├── context/
│       └── App.jsx
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   └── server.js
│
├── README.md
└── .gitignore
```

*The structure above is a suggested structure; adjust it to match your actual folders.*

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Navigate to Project

```bash
cd CampusGear
```

### 3. Install Frontend Dependencies

```bash
cd client
npm install
```

### 4. Install Backend Dependencies

```bash
cd ../server
npm install
```

### 5. Configure Environment Variables

Create a `.env` file inside the server directory.

```env
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_jwt_secret
```

MongoDB must be running and reachable before starting the backend. For a local
MongoDB installation, use `mongodb://localhost:27017/campusgear`; otherwise,
set `MONGO_URI` to your MongoDB Atlas connection string. The backend will not
start if it cannot connect to MongoDB.

### 6. Start the Backend

```bash
cd server
npm run dev
```

### 7. Start the Frontend

Open another terminal:

```bash
cd client
npm run dev
```

## 🎯 Project Objective

The main objective of CampusGear is to create a student-focused marketplace that makes buying and selling educational equipment easier and more affordable.

It encourages the reuse of academic resources, reduces unnecessary expenses for students, and creates a connected campus community.

## 🔮 Future Enhancements

- Online payment gateway integration.
- Email notifications for purchase requests and confirmations.
- Student-to-student messaging.
- College email verification.
- Product reviews and ratings.
- Advanced search and recommendation system.

## 👨‍💻 Developed By

**Shivam Kale**

Computer Engineering Student

GitHub: [devshivamk](https://github.com/devshivamk)

---

⭐ If you find CampusGear useful, consider giving this repository a star!
