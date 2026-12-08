# CampusLoop 🎓
### One Campus. Shared Resources. Smarter Exchanges.

CampusLoop is a student-to-student academic resource-sharing platform that makes educational resources more affordable and accessible.

It allows students to list unused academic items such as textbooks, calculators, stationery, lab coats, electronics kits, and study materials for free or at affordable prices. Other students can explore listings and send exchange requests.

## 🎯 Problem Statement

Students often need academic resources but may find them expensive or difficult to access. At the same time, many students have unused books, equipment, and study materials.

CampusLoop aims to bridge this gap by connecting students who have resources with those who need them.

## 💡 Our Solution

CampusLoop provides a common platform where students can:

- List unused academic resources.
- Discover available resources through a marketplace.
- Find free and affordable study materials.
- View resource details.
- Send exchange requests to other students.
- Encourage reuse and resource sharing within the campus.

## ✨ Key Features

- **Student Marketplace:** Browse academic resources.
- **Free & Affordable Listings:** Find resources according to your needs.
- **Add Listings:** Share unused academic items.
- **Listing Details:** View information about available resources.
- **Exchange Requests:** Request resources from other students.
- **Student-Friendly Interface:** Simple and responsive user experience.

## 🛠️ Technology Stack

**Frontend**
- React 19
- TypeScript
- Vite
- Tailwind CSS v4
- React Router DOM
- Lucide React

**Backend**
- Node.js
- Express.js
- SQLite
- REST API

**AI Integration**
- Google Gemini API for natural-language search (availability depends on API configuration).

## 📁 Project Structure

```text
CampusLoop/
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
├── backend/
│   ├── src/
│   ├── scripts/
│   └── package.json
├── .gitignore
└── README.md
```

## ⚙️ Getting Started

### Prerequisites
- Node.js
- npm
- Git

### 1. Clone the repository

```bash
git clone https://github.com/Gopalmankar/CampusLoop.git
cd CampusLoop
```

### 2. Install dependencies

```bash
npm --prefix frontend install
npm --prefix backend install
```

### 3. Configure environment variables

Create a `.env` file inside the `backend` folder.

```env
GEMINI_API_KEY=your_api_key_here
```

Keep your actual API key private. Never upload `.env` to GitHub.

### 4. Start the backend

```bash
npm --prefix backend run dev
```

### 5. Start the frontend

Open another terminal:

```bash
npm --prefix frontend run dev
```

Open the local URL displayed by Vite in your browser.

## 🌱 Vision

Our vision is to build a collaborative campus ecosystem where students can share resources, reduce unnecessary expenses, and make better use of available academic materials.

## 👨‍💻 Built For

**HACKVERSE 2026 – Mini Hackathon**  
JNCT, Bhopal

## 📄 License

This project is developed as a hackathon project. Licensing can be added according to the team's chosen distribution terms.
