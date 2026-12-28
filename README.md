# Shambhavi Sinha | Personal Portfolio

A modern, dynamic and full-stack personal portfolio showcasing my skills, projects, education, experience and achievements as a **Data Analyst, Python Developer and AI/ML Enthusiast**.

🌐 **Live Portfolio:** https://shambhavi-sinha-portfolio.vercel.app/

---

## About Me

Hi! I'm **Shambhavi Sinha**, a BCA student at Patna Women's College, Patna University, passionate about Data Analytics, Python Development, Artificial Intelligence and Machine Learning.

I enjoy transforming raw data into meaningful insights and building practical technology solutions.

This portfolio represents my technical skills, academic journey, projects and professional growth.

## Features

- **Dynamic Portfolio:** Displays profile, education, skills, experience and projects.
- **Admin Dashboard:** Secure admin login to manage portfolio content.
- **Project Management:** Add, edit and manage projects dynamically.
- **Content Management:** Update profile information, skills and education.
- **Database Integration:** MongoDB Atlas for storing portfolio data.
- **Cloud Storage:** Cloudinary integration for media management.
- **Resume Access:** View and download my resume.
- **Responsive Interface:** Portfolio designed for different screen sizes.
- **Live Deployment:** Hosted on Vercel.

## Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, bcryptjs |
| Cloud Storage | Cloudinary |
| Deployment | Vercel |
| Version Control | Git, GitHub |

## Project Structure

```text
shambhavi-portfolio/
│
├── client/              # React + Vite frontend
│
├── server/              # Express backend
│   ├── index.js
│   ├── models.js
│   ├── setup.js
│   └── package.json
│
├── vercel.json          # Vercel deployment configuration
│
└── README.md
```

## Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/Shambhavisinhaxbytes/shambhavi-portfolio.git
```

```bash
cd shambhavi-portfolio
```

### 2. Install Dependencies

Install frontend dependencies:

```bash
cd client
npm install
```

Install backend dependencies:

```bash
cd ../server
npm install
```

### 3. Configure Environment Variables

Create a `.env` file inside the `server` directory.

Add the following variables:

```env
MONGODB_URI=your_mongodb_connection_string
ADMIN_EMAIL=your_admin_email
ADMIN_PASSWORD=your_secure_password
JWT_SECRET=your_jwt_secret
CLOUDINARY_URL=your_cloudinary_url
```

**Important:** Never upload your `.env` file or expose passwords, database credentials or API secrets on GitHub.

### 4. Run the Application

Start the backend and frontend using the development scripts configured in their respective `package.json` files.

### 5. Database Setup

Configure MongoDB Atlas and run the backend setup script when initializing the database:

```bash
node setup.js
```

## Deployment

The portfolio is deployed using **Vercel**.

- Frontend and backend are configured through the root `vercel.json`.
- MongoDB Atlas provides database connectivity.
- Cloudinary handles cloud-based media storage.
- Environment variables are configured in Vercel project settings.

## Live Links

- **Main Portfolio:** https://shambhavi-sinha-portfolio.vercel.app/
- **Admin Panel:** https://shambhavi-sinha-portfolio.vercel.app/admin
- **GitHub:** https://github.com/Shambhavisinhaxbytes
- **LinkedIn:** https://www.linkedin.com/in/shambhavisinhass

*Note: The Admin Panel is intended for authorized administration only.*

## Contact

**Shambhavi Sinha**

- LinkedIn: [Connect with me](https://www.linkedin.com/in/shambhavisinhass)
- GitHub: [Explore my repositories](https://github.com/Shambhavisinhaxbytes)
- Email: shambhavisinhaxbytes@gmail.com

---

⭐ If you find this project interesting, feel free to explore the repository and connect with me!

**Built with passion by Shambhavi Sinha.**
