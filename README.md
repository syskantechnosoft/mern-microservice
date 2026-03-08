# Microservices E-Commerce Platform

An API-first, event-driven microservices platform built with Node.js, Express, MySQL, Redis, and Kafka.

## 🏗️ Architecture Overview

The system consists of 7 microservices, each following TDD principles and communicating asynchronously via Kafka where appropriate.

### Services:
- **Auth Service (5000)**: JWT-based authentication and user management.
- **API Gateway (8000)**: Entry point with rate limiting (Redis) and JWT validation.
- **Product Service (5001)**: Catalog management with Redis caching (Cache-Aside).
- **Order Service (5002)**: Order processing and event emission.
- **Inventory Service (5003)**: Consumes order events for stock management.
- **Notification Service (5004)**: Consumes order events for user alerts.
- **Shipping Service (5005)**: Consumes order events for logistics coordination.

### System Flow
```mermaid
graph TD
    User([User]) --> Gateway[API Gateway]
    Gateway --> Auth[Auth Service]
    Gateway --> Product[Product Service]
    Gateway --> Order[Order Service]
    
    Order -- Event: OrderPlaced --> Kafka{Kafka Broker}
    
    Kafka --> Inventory[Inventory Service]
    Kafka --> Notification[Notification Service]
    Kafka --> Shipping[Shipping Service]
    
    Product -- Cache --> Redis[Redis]
    Gateway -- Rate Limit --> Redis
    
    Auth -- Data --> MySQL[(MySQL)]
    Product -- Data --> MySQL
    Order -- Data --> MySQL
    Inventory -- Data --> MySQL
    Shipping -- Data --> MySQL
```

## 🚀 Getting Started

### Prerequisites:
- Node.js (v18+)
- Docker & Docker Compose
- MySQL 8.0 & Redis 7.0 (via Docker)
- Kafka 7.5+ (via Docker)

### 🐳 Running with Docker (Recommended)

1. **Start Infrastructure**:
   ```bash
   docker-compose up -d
   ```
   *This starts MySQL (3309), Redis (6379), and Kafka (9094).*

2. **Wait for Health**:
   Ensure MySQL and Kafka are ready (check logs: `docker logs mysql`).

3. **Start Services Locally (for development)**:
   Navigate to each service directory and run:
   ```bash
   npm install
   node src/index.js
   ```

### 🧪 Testing

Run tests for any service:
```bash
cd <service-name>
npm test
```

For full integration verification:
```bash
node verify_integration.js
```

## 🛠️ Troubleshooting & Common Errors

| Error | Cause | Resolution |
|-------|-------|------------|
| `ECONNREFUSED` on port 3309 | MySQL not ready or port conflict | Ensure `docker-compose up` is finished. Check for other MySQL instances on 3309. |
| `KafkaJSConnectionError` | Kafka broker not reachable | Verify `KAFKA_BROKER=localhost:9094` in `.env`. Restart Kafka: `docker-compose restart kafka`. |
| `429 Too Many Requests` | API Gateway rate limit reached | Increase `rateLimiter` points in `api-gateway/src/app.js` or clear Redis. |
| `JWT_SECRET` missing | Environment variable not loaded | Ensure each service has a `.env` file with `JWT_SECRET`. |
| `SequelizeConnectionError` | MySQL 9.x compatibility issue | We standardized on `mysql:8.0` for stability. Use `docker-compose pull mysql` to ensure correct version. |

## 📐 Enterprise Patterns Used
- **Event Sourcing**: decoupled fulfillment services using Kafka.
- **Cache-Aside**: Optimized product reads using Redis.
- **API-First**: Defined OpenAPI specs before implementation.
- **Rate Limiting**: Protected gateway using Redis-backed rate limiting.
- **TDD**: Guaranteed 100% core logic coverage via Jest/Supertest.
