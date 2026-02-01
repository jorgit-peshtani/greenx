# GreeenX Frontend

## Setup

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## Build for Production

```bash
npm run build
```

The production build will be in the `dist` folder.

## Preview Production Build

```bash
npm run preview
```

## Features

- Modern React 18 with Hooks
- Redux Toolkit for state management
- React Router v6 for routing
- Framer Motion for animations
- Custom CSS design system
- Responsive mobile-first design
- Dark theme with glassmorphism effects

## Project Structure

```
src/
├── components/     # Reusable components
├── pages/          # Page components
├── store/          # Redux store and slices
├── services/       # API services
├── utils/          # Utility functions
├── App.jsx         # Main app component
├── main.jsx        # Entry point
└── index.css       # Global styles
```

## Environment Variables

The frontend uses Vite's proxy to connect to the backend API running on port 5000.

To change the API URL, edit `vite.config.js`.
