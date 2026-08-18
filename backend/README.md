# Cargo Transfer Tracking Backend

NestJS backend for live cargo transfer tracking.

## Stack

- Node.js
- NestJS
- TypeScript
- PostgreSQL
- Prisma
- Socket.IO
- REST API

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create `.env` from `.env.example` and set `DATABASE_URL`.

3. Start local PostgreSQL, if needed:

```bash
docker compose up -d
```

4. Run Prisma migration:

```bash
npm run prisma:migrate
```

5. Start development server:

```bash
npm run dev
```

The API and local tracking page run on `PORT`, default `3000`.

For local end-to-end testing, keep:

```env
CLIENT_TRACKING_BASE_URL="http://localhost:3000/track"
```

Generated links will look like:

```text
http://localhost:3000/track/{publicToken}
```

## Scripts

```bash
npm run dev
npm run build
npm run start
npm run prisma:generate
npm run prisma:migrate
npm run prisma:deploy
npm run typecheck
```

## REST API

### Create trip

`POST /trips`

```json
{
  "driverId": "driver_123",
  "meetingLat": 52.2297,
  "meetingLng": 21.0122,
  "meetingAddress": "Warsaw"
}
```

Returns `driverSecret` only once to the driver app. Store it client-side and send it for protected trip actions.

### Update driver location

`PATCH /trips/:id/location`

```json
{
  "driverId": "driver_123",
  "driverSecret": "secret",
  "lat": 52.23,
  "lng": 21.01
}
```

### Complete trip

`PATCH /trips/:id/complete`

```json
{
  "driverId": "driver_123",
  "driverSecret": "secret"
}
```

### Cancel trip

`PATCH /trips/:id/cancel`

```json
{
  "driverId": "driver_123",
  "driverSecret": "secret"
}
```

### Public trip

`GET /public/trips/:publicToken`

Returns public data only. It never returns `driverId` or `driverSecret`.

## Socket.IO

Client emits:

```json
{
  "event": "trip:join",
  "payload": {
    "publicToken": "token"
  }
}
```

Server emits:

- `trip:snapshot`
- `trip:location_updated`
- `trip:completed`
- `trip:cancelled`
- `trip:expired`

Rooms use `trip:{publicToken}`.

## Expiration

`ExpireTripsJob` runs every 10 minutes, marks expired active trips as `expired`, and emits `trip:expired`.
