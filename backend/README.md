# GreeenX Backend

## Setup

1. Install dependencies:
```bash
npm install
```

2. Configure environment variables:
```bash
cp .env.example .env
# Edit .env with your configuration
```

3. Start PostgreSQL and Redis

4. Run the development server:
```bash
npm run dev
```

## Environment Variables

See `.env.example` for all required environment variables.

## API Endpoints

- **Auth**: `/api/v1/auth/*`
- **Stations**: `/api/v1/stations/*`
- **Reservations**: `/api/v1/reservations/*`
- **Users**: `/api/v1/users/*`
- **Payments**: `/api/v1/payments/*`

## OCPP Server

The OCPP WebSocket server runs on port 9000 by default.

Connect charging stations to: `ws://localhost:9000/ocpp/STATION_ID`

## Testing

```bash
npm test
```

## Production

```bash
npm start
```
