# GreeenX - Architecture Overview

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                             │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │   Web App    │  │  Mobile App  │  │  Admin Panel │         │
│  │   (React)    │  │ (React Native)│  │   (React)    │         │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘         │
│         │                  │                  │                  │
└─────────┼──────────────────┼──────────────────┼─────────────────┘
          │                  │                  │
          └──────────────────┴──────────────────┘
                             │
                    ┌────────▼────────┐
                    │   API Gateway   │
                    │   (Express.js)  │
                    └────────┬────────┘
                             │
          ┌──────────────────┼──────────────────┐
          │                  │                  │
┌─────────▼────────┐ ┌──────▼──────┐ ┌────────▼────────┐
│  Authentication  │ │   Business  │ │  OCPP Server    │
│     Service      │ │    Logic    │ │  (WebSocket)    │
│   (JWT/OAuth)    │ │   Services  │ │                 │
└─────────┬────────┘ └──────┬──────┘ └────────┬────────┘
          │                  │                  │
          └──────────────────┼──────────────────┘
                             │
          ┌──────────────────┼──────────────────┐
          │                  │                  │
┌─────────▼────────┐ ┌──────▼──────┐ ┌────────▼────────┐
│   PostgreSQL     │ │    Redis    │ │  External APIs  │
│    Database      │ │    Cache    │ │  (Maps, Payment)│
└──────────────────┘ └─────────────┘ └─────────────────┘
          │                  │                  │
          └──────────────────┴──────────────────┘
                             │
                    ┌────────▼────────┐
                    │ Charging Stations│
                    │  (OCPP Devices)  │
                    └──────────────────┘
```

## Data Flow

### User Registration & Login
```
User → Frontend → Backend API → Database
                      ↓
                   JWT Token
                      ↓
                   Frontend (Store in localStorage)
```

### Finding Charging Stations
```
User Location → Frontend → Backend API → Database Query
                                ↓
                          Geolocation Filter
                                ↓
                          Redis Cache Check
                                ↓
                          Return Stations → Frontend → Map Display
```

### Making a Reservation
```
User → Select Station → Frontend → Backend API
                                      ↓
                              Check Availability
                                      ↓
                              Create Reservation
                                      ↓
                              OCPP Command → Charging Station
                                      ↓
                              Confirmation → User
```

### OCPP Communication
```
Charging Station → WebSocket → OCPP Server → Process Message
                                    ↓
                              Update Database
                                    ↓
                              Socket.IO → Frontend (Real-time Update)
```

## Technology Stack Details

### Frontend
- **Framework**: React 18.2
- **Build Tool**: Vite 5.0
- **State**: Redux Toolkit 2.0
- **Routing**: React Router 6.20
- **UI**: Custom CSS + Framer Motion
- **Maps**: Google Maps API
- **Forms**: React Hook Form
- **Notifications**: React Hot Toast

### Backend
- **Runtime**: Node.js 18+
- **Framework**: Express.js 4.18
- **Database ORM**: Sequelize 6.35
- **Authentication**: JWT + bcrypt
- **WebSocket**: ws 8.14
- **Cache**: Redis 4.6
- **Validation**: Joi 17.11
- **Security**: Helmet + CORS

### Database
- **Primary**: PostgreSQL 14+
- **Cache**: Redis 7+
- **Schema**: Sequelize migrations
- **Indexes**: Optimized for geolocation

### DevOps
- **Containers**: Docker + Docker Compose
- **Web Server**: Nginx (production)
- **Process Manager**: PM2 (optional)
- **Monitoring**: Ready for integration

## Security Architecture

```
┌─────────────────────────────────────────┐
│         Security Layers                 │
├─────────────────────────────────────────┤
│                                         │
│  1. HTTPS/TLS Encryption               │
│     └─ All traffic encrypted           │
│                                         │
│  2. CORS Protection                    │
│     └─ Whitelist allowed origins       │
│                                         │
│  3. Rate Limiting                      │
│     └─ Prevent abuse                   │
│                                         │
│  4. JWT Authentication                 │
│     └─ Stateless auth                  │
│                                         │
│  5. Password Hashing                   │
│     └─ bcrypt with salt                │
│                                         │
│  6. Input Validation                   │
│     └─ Joi schemas                     │
│                                         │
│  7. SQL Injection Prevention           │
│     └─ Sequelize ORM                   │
│                                         │
│  8. XSS Protection                     │
│     └─ Helmet.js headers               │
│                                         │
└─────────────────────────────────────────┘
```

## Scalability Strategy

### Horizontal Scaling
```
Load Balancer
    │
    ├─── Backend Instance 1
    ├─── Backend Instance 2
    └─── Backend Instance N
         │
         └─── Shared Database & Cache
```

### Caching Strategy
```
Request → Check Redis Cache
              │
              ├─ Hit → Return cached data
              │
              └─ Miss → Query Database
                        └─ Store in cache
                        └─ Return data
```

### Database Optimization
- Indexes on frequently queried fields
- Connection pooling
- Read replicas for scaling
- Partitioning for large datasets

## Deployment Architecture

### Development
```
Local Machine
├── Backend (localhost:5000)
├── Frontend (localhost:3000)
├── PostgreSQL (localhost:5432)
└── Redis (localhost:6379)
```

### Production
```
Cloud Provider (AWS/GCP/Azure)
├── Load Balancer
├── Application Servers (Docker)
├── Database (Managed PostgreSQL)
├── Cache (Managed Redis)
└── CDN (Static Assets)
```

## Monitoring & Logging

```
Application Logs → Log Aggregation → Analysis
                        │
                        ├─ Error Tracking
                        ├─ Performance Metrics
                        └─ User Analytics
```

## Future Enhancements

1. **Microservices Architecture**
   - Separate services for different domains
   - Message queue (RabbitMQ/Kafka)
   - Service mesh

2. **Advanced Features**
   - Machine Learning recommendations
   - Predictive analytics
   - Real-time pricing
   - Load balancing for stations

3. **Mobile Apps**
   - React Native iOS/Android
   - Push notifications
   - Offline support

4. **Admin Dashboard**
   - Analytics and reporting
   - Station management
   - User management
   - Revenue tracking

---

*This architecture is designed for scalability, security, and maintainability.*
