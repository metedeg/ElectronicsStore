# ElectroStore Frontend

Modern, responsive React frontend for ElectroStore e-commerce platform.

## 🚀 Tech Stack

- **React 18** with TypeScript
- **Tailwind CSS** for styling
- **Shadcn/ui** for UI components
- **React Router DOM** for routing
- **React Query** for server state management
- **Axios** for API calls
- **Lucide React** for icons

## 📁 Project Structure

```
src/
├── components/        # Reusable UI components
│   ├── Layout.tsx
│   ├── Header.tsx
│   └── Footer.tsx
├── pages/             # Route-based page components
│   ├── HomePage.tsx
│   ├── LoginPage.tsx
│   ├── RegisterPage.tsx
│   ├── ProductsPage.tsx
│   ├── ProductDetailPage.tsx
│   ├── CartPage.tsx
│   ├── ProfilePage.tsx
│   ├── CheckoutPage.tsx
│   └── OrdersPage.tsx
├── services/          # API service functions
│   ├── api.ts
│   ├── authService.ts
│   ├── productService.ts
│   └── cartService.ts
├── types/             # TypeScript interfaces
│   └── index.ts
├── ui/                # Shadcn UI components
│   ├── button.tsx
│   └── card.tsx
├── hooks/             # Custom React hooks (future)
└── assets/            # Static assets (future)
```

## 🛠️ Installation & Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set environment variables:**
   Create a `.env.local` file in the root directory:
   ```
   REACT_APP_API_BASE_URL=http://localhost:8080
   ```

3. **Start development server:**
   ```bash
   npm start
   ```

4. **Build for production:**
   ```bash
   npm run build
   ```

## 🎨 Features

### ✅ Implemented
- Modern responsive design with Tailwind CSS
- Authentication (Login/Register) with JWT
- React Query for efficient data fetching
- Routing with React Router
- Component-based architecture
- TypeScript for type safety
- Axios interceptors for token management

### 🚧 In Progress
- Product listing and filtering
- Shopping cart functionality
- User profile management
- Order management
- Product search
- Responsive mobile design

### 📋 Planned
- Wishlist functionality
- Product reviews and ratings
- Real-time notifications
- Dark mode support
- Progressive Web App (PWA)
- Performance optimizations

## 🔧 API Integration

The frontend communicates with the Spring Boot backend through RESTful APIs:

- **Authentication:** `/auth/login`, `/auth/signup`, `/auth/refresh`
- **Products:** `/api/products`, `/api/categories`, `/api/brands`
- **Cart:** `/api/cart`
- **Orders:** `/api/orders`
- **User:** `/api/users`

## 🎯 Design Principles

- **Component Reusability:** All UI elements are modular and reusable
- **Type Safety:** Full TypeScript coverage for better development experience
- **Performance:** React Query for caching and optimistic updates
- **Accessibility:** ARIA labels and keyboard navigation support
- **Responsive Design:** Mobile-first approach with Tailwind CSS
- **Modern UX:** Clean, intuitive interface with smooth animations

## 🚀 Deployment

1. **Build the application:**
   ```bash
   npm run build
   ```

2. **Deploy to your preferred hosting service:**
   - Vercel
   - Netlify
   - AWS S3 + CloudFront
   - Firebase Hosting

## 🤝 Contributing

1. Follow the established folder structure
2. Use TypeScript for all new components
3. Implement proper error handling
4. Add loading states for async operations
5. Follow Tailwind CSS utility-first approach
6. Test components before submitting

## 📝 Notes

- Tokens are currently stored in localStorage for convenience. For a production-level project, the use of 'HttpOnly Cookie' is preferred.
- API calls are automatically retried on failure
- Token refresh is handled automatically
- All forms include proper validation
- Error messages are user-friendly

## 🔗 Related

- [Backend Repository](../README.md)
- [API Documentation](../SOLID_GOF_REFACTORING_SUMMARY.md)
