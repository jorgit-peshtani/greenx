# Mobile App Implementation Plan

## Goal
Build a premium, "stunning" mobile application for GreenX using React Native (Expo). This app will serve as the primary interface for users to find charging stations, make reservations, and manage their EV charging experience.

## Tech Stack
*   **Framework**: Expo (React Native)
*   **Navigation**: React Navigation (Stack + Bottom Tabs)
*   **Styling**: NativeWind (TailwindCSS) + Custom Animations
*   **Icons**: Lucide React Native
*   **Maps**: react-native-maps
*   **State**: React Context or Redux

## Features
1.  **Authentication**
    *   Modern Login/Signup screens with gradients and animations.
    *   Integration with Backend (`/api/auth/login`, `/api/auth/register`).
2.  **Map & Stations**
    *   Interactive map showing GreenX locations.
    *   Filtering (Fast/Slow, Available/Occupied).
    *   Station details bottom sheet.
3.  **Reservations**
    *   Book a charging slot.
    *   View active and past reservations.
4.  **Profile**
    *   Vehicle management.
    *   Payment methods.
    *   Charging history.

## Design Aesthetic ("Stunning")
*   **Theme**: Dark Mode (consistent with Admin). Deep blues (`#0f172a`), Emerald Greens (`#10b981`), and gradients.
*   **UI Elements**: Glassmorphism cards, blur effects, smooth transitions.
*   **Interaction**: Haptic feedback, fluid gestures.

## Step-by-Step
1.  [ ] Initialize Expo project `mobile-app`.
2.  [ ] Install dependencies (Navigation, Maps, Tailwind).
3.  [ ] Configure `NativeWind` for styling.
4.  [ ] Implement Auth Screens (Login/Register).
5.  [ ] Build Main Tab Navigator (Map, Reservations, Profile).
6.  [ ] Implement Map View with Mock/Real Data.
7.  [ ] Connect to GreenX Backend API.
