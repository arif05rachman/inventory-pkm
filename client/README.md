# Puskesmas Frontend

A modern, responsive React TypeScript frontend application for the Puskesmas (Community Health Center) management system.

## 🚀 Features

- **Modern UI/UX**: Built with Ant Design for a beautiful and responsive interface
- **TypeScript**: Full type safety and better development experience
- **Authentication**: Secure login/logout with JWT token management
- **Dashboard**: Comprehensive overview with statistics and recent activities
- **Patient Management**: Complete CRUD operations for patient data
- **Appointment Management**: Schedule and manage patient appointments
- **Medical Records**: Track patient medical history and treatments
- **Medicine Management**: Manage medicine inventory and stock
- **Inventory Management**: Track medicine stock levels and expiry dates
- **Responsive Design**: Works perfectly on desktop, tablet, and mobile devices

## 🛠️ Tech Stack

- **React 19** - Latest React with concurrent features
- **TypeScript** - Type-safe JavaScript
- **Vite** - Fast build tool and development server
- **Ant Design** - Enterprise UI design system
- **React Router** - Client-side routing
- **React Query** - Server state management
- **Zustand** - Lightweight state management
- **React Hook Form** - Performant forms with validation
- **Yup** - Schema validation
- **Axios** - HTTP client
- **Day.js** - Modern date manipulation library

## 📦 Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd frontend
   ```

2. **Install dependencies**

   ```bash
   npm install
   # or
   yarn install
   ```

3. **Set up environment variables**
   Create a `.env` file in the root directory:

   ```env
   VITE_API_URL=http://localhost:8080/api
   ```

4. **Start the development server**

   ```bash
   npm run dev
   # or
   yarn dev
   ```

5. **Open your browser**
   Navigate to `http://localhost:3000`

## 🏗️ Project Structure

```
src/
├── components/          # Reusable UI components
│   └── Layout/         # Layout components
├── pages/              # Page components
│   ├── Auth/           # Authentication pages
│   ├── Dashboard/      # Dashboard page
│   └── Patients/       # Patient management pages
├── services/           # API services
├── store/              # State management
├── types/              # TypeScript type definitions
├── utils/              # Utility functions
├── hooks/              # Custom React hooks
└── App.tsx             # Main application component
```

## 🔧 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## 🎨 UI Components

### Layout

- **MainLayout**: Main application layout with sidebar navigation
- **Header**: Top navigation bar with user menu
- **Sidebar**: Collapsible navigation menu

### Pages

- **LoginPage**: Beautiful login form with validation
- **DashboardPage**: Statistics cards and recent activities
- **PatientsPage**: Complete patient management with CRUD operations

### Features

- **Responsive Design**: Mobile-first approach
- **Dark/Light Theme**: Theme switching capability
- **Form Validation**: Real-time validation with Yup schemas
- **Loading States**: Skeleton loaders and spinners
- **Error Handling**: Comprehensive error messages
- **Search & Filter**: Advanced search and filtering capabilities

## 🔐 Authentication

The application uses JWT tokens for authentication:

1. **Login**: Users authenticate with username/password
2. **Token Storage**: JWT tokens are stored in localStorage
3. **Protected Routes**: Automatic redirection for unauthenticated users
4. **Token Refresh**: Automatic token refresh on API calls
5. **Logout**: Secure logout with token cleanup

## 📱 Responsive Design

The application is fully responsive and works on:

- **Desktop**: Full-featured interface with sidebar navigation
- **Tablet**: Optimized layout with collapsible sidebar
- **Mobile**: Mobile-first design with touch-friendly controls

## 🎯 Key Features

### Dashboard

- Real-time statistics
- Recent appointments
- Recent medical records
- Quick action buttons

### Patient Management

- Patient registration
- Patient search and filtering
- Patient profile management
- Medical history tracking

### Appointment Management

- Schedule appointments
- Appointment status tracking
- Calendar view
- Reminder notifications

### Medical Records

- Create medical records
- Treatment history
- Prescription management
- Vital signs tracking

### Medicine Management

- Medicine catalog
- Stock management
- Expiry date tracking
- Supplier information

### Inventory Management

- Stock levels
- Low stock alerts
- Expiry date warnings
- Purchase tracking

## 🔧 Configuration

### Environment Variables

```env
# API Configuration
VITE_API_URL=http://localhost:8080/api

# Development
VITE_DEV_MODE=true
VITE_LOG_LEVEL=debug
```

### API Configuration

The application is configured to work with the Puskesmas Go API:

- **Base URL**: `http://localhost:8080/api`
- **Authentication**: JWT Bearer tokens
- **Content Type**: `application/json`
- **Error Handling**: Centralized error handling with user-friendly messages

## 🚀 Deployment

### Build for Production

```bash
npm run build
```

### Deploy to Vercel

1. Install Vercel CLI:

   ```bash
   npm i -g vercel
   ```

2. Deploy:
   ```bash
   vercel
   ```

### Deploy to Netlify

1. Build the project:

   ```bash
   npm run build
   ```

2. Upload the `dist` folder to Netlify

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:

1. Check the documentation
2. Search existing issues
3. Create a new issue with detailed information

## 🔄 Updates

Stay updated with the latest changes:

```bash
git pull origin main
npm install
npm run dev
```

## 📊 Performance

- **Bundle Size**: Optimized with Vite
- **Loading Speed**: Fast initial load with code splitting
- **Runtime Performance**: Optimized React components
- **Memory Usage**: Efficient state management with Zustand

## 🔒 Security

- **XSS Protection**: Input sanitization
- **CSRF Protection**: Token-based authentication
- **Secure Headers**: Proper security headers
- **Input Validation**: Client and server-side validation

---

Built with ❤️ for better healthcare management
