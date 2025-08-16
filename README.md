# PANTOhealth Backend Developer Technical Assessment 

This repository contains two applications:  
- **api/**: A NestJS service for consuming data from RabbitMQ, processing/storing it in MongoDB, and exposing an API (CRUD + filtering) + Swagger documentation.  
- **producer/**: A simple application to simulate IoT devices and send sample data to a RabbitMQ queue.

## Prerequisites
- Node.js 20+
- Docker and Docker Compose (optional but recommended)
- Access to RabbitMQ and MongoDB (either locally or via Docker)

## Quick Run with Docker
```bash
docker compose up --build
```
Services:
- RabbitMQ Management UI: http://localhost:15672 (guest/guest)  
- API: http://localhost:3000  
- Swagger: http://localhost:3000/api/docs  
- MongoDB: mongodb://mongo:27017/panto

After RabbitMQ is up, the Producer automatically sends several sample messages.

## Local Run Without Docker
1) Run **RabbitMQ** and **MongoDB**.  
2) Configure the `.env` files (examples are provided in `.env.example` in each app).  
3) Start the API:
```bash
cd api
npm install
npm run start:dev
```
4) Start the Producer (in another terminal):
```bash
cd producer
npm install
npm run start
```
5) Access Swagger at: http://localhost:3000/api/docs

## Overall Structure
```
api/
  src/
    main.ts
    app.module.ts
    config/
      config.module.ts
    rabbitmq/
      rabbitmq.module.ts
      rabbitmq.service.ts    # Connection + queue assert + x-ray data consumer
    signals/
      dto/
        create-signal.dto.ts
        update-signal.dto.ts
        query-signal.dto.ts
      schemas/
        signal.schema.ts
      signals.controller.ts
      signals.service.ts
      signals.module.ts
  test/
    signals.service.spec.ts
    rabbitmq.service.spec.ts

producer/
  src/
    main.ts
    producer.module.ts
    producer.service.ts      # Publisher to send sample data
    sample-data.json
  test/
    producer.service.spec.ts
```

## Data Definition & Processing
- Input message format:
```json
{
  "deviceIdString": {
    "data": [
      [offsetMs, [x, y, speed]]
    ],
    "time": 1735683480000
  }
}
```
- Processing in the Consumer:
  - Extract `deviceId` (outer object key)
  - `baseTime = time`
  - `dataLength = data.length`
  - Speed stats: `minSpeed`, `maxSpeed`, `avgSpeed`
  - `dataVolume` = byte size of message (`Buffer.byteLength(JSON.stringify(payload))`)

## API Endpoints
- `GET /signals` with filters:
  - `deviceId`, `from`, `to`, `minSpeed`, `maxSpeed`, `limit`, `offset`
- `GET /signals/:id`
- `POST /signals` (optional/manual)
- `PATCH /signals/:id`
- `DELETE /signals/:id`

## Tests
- Signal service test for calculations
- Rabbit consumer test with mocked storage service
- Producer test (payload generation)

## Notes
- Swagger is enabled at `/api/docs`
- Validation with `class-validator` / `class-transformer`
- Basic error handling (try/catch) + logging
- Full Dockerization for rabbit/mongo/api/producer
