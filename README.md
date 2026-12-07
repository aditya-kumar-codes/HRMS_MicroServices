# HRMS Microservices Platform

A containerized, full-stack **Human Resource Management System (HRMS)** built with **Spring Boot Microservices**, **Spring Cloud Gateway**, **Netflix Eureka**, **React (Vite)**, **Nginx**, and **MySQL 8.0**, deployed on **AWS EC2** using **Docker Compose**.

---

## Live Deployment

* **HRMS Web Application:** http://16.178.137.75
* **Eureka Service Registry:** http://16.178.137.75:8761
* **Cloud Infrastructure:** AWS EC2 (`t3.micro`, Ubuntu 24.04 LTS, 20 GiB gp3 EBS, 2 GiB Swap)

---

## System Architecture

All client traffic enters through the **Nginx** container on port `80`. Static React/Vite assets are served directly by Nginx, while `/api/` requests are reverse-proxied to **Spring Cloud Gateway**, which dynamically discovers and load-balances downstream microservices registered in **Netflix Eureka**.

```text
                        ┌───────────────────────────────────┐
                        │        Client Browser             │
                        └─────────────────┬─────────────────┘
                                          │ HTTP (:80)
                                          ▼
                        ┌───────────────────────────────────┐
                        │     hrms-frontend (Nginx :80)     │
                        │  • Serves React/Vite SPA          │
                        │  • Proxies /api/* ──► Gateway     │
                        └─────────────────┬─────────────────┘
                                          │
                                          ▼
┌───────────────────┐   ┌───────────────────────────────────┐
│  hrmseurekaserver │◄──┤   hrmsapigateway (Gateway :8030)  │
│   (Eureka :8761)  │   │  • Dynamic Service Discovery      │
└─────────▲─────────┘   └──────────┬──────────────┬─────────┘
          │                        │              │
          │        /api/v1/**      │              │ /api/payroll/**
          │                        ▼              ▼
          │        ┌────────────────────┐    ┌────────────────────┐
          ├────────┤   hrmsdatabase     │◄───┤    hrmspayroll     │
          │        │ (Emp/Attend :8032) │    │  (Payroll :8033)   │
          │        └─────────┬──────────┘    └─────────┬──────────┘
          │                  │  (OpenFeign)            │
          │                  ▼                         ▼
          │        ┌──────────────────────────────────────────────┐
          └────────┤          hrms-mysql (MySQL 8.0 :3306)        │
                   │       Databases: hrms_db | hrms_payroll      │
                   └──────────────────────────────────────────────┘
```

---

## Microservices & Port Map

| Container Name | Service / Component | Port | Responsibility |
| :--- | :--- | :---: | :--- |
| `hrms-frontend` | React + Vite + Nginx | `80` | Serves the production frontend SPA and proxies `/api/` traffic to `hrmsapigateway:8030` |
| `hrmsapigateway` | Spring Cloud Gateway | `8030` | Central API entry point with Eureka-backed client-side load balancing (`lb://`) |
| `hrmseurekaserver` | Netflix Eureka Server | `8761` | Service registry and health heartbeat monitoring across all microservices |
| `hrmsdatabase` | Employee & Attendance Service | `8032` | Manages employee onboarding, authentication, and daily/monthly attendance records (`hrms_db`) |
| `hrmspayroll` | Payroll Service | `8033` | Manages salary structures, payroll history, and attendance-based salary calculation via OpenFeign (`hrms_payroll`) |
| `hrms-mysql` | MySQL 8.0 | `3306` | Persistent relational storage auto-initialized via `mysql-init/init.sql` |

### API Gateway Routing Rules

| Path Predicate | Target Service (`Eureka ID`) | Description |
| :--- | :--- | :--- |
| `/api/v1/**` | `lb://hrmsdatabase` | Employee CRUD, login/registration, and attendance endpoints |
| `/api/payroll/**` | `lb://hrmspayroll` | Salary structures, payroll generation, and attendance-linked calculations |

---

## Tech Stack

* **Backend:** Java 21, Spring Boot, Spring Cloud Gateway, Netflix Eureka, Spring Cloud OpenFeign, Spring Data JPA / Hibernate
* **Frontend:** React, Vite, Nginx (`1.27-alpine`) reverse proxy
* **Database:** MySQL 8.0 with automated schema initialization (`mysql-init/init.sql`)
* **DevOps & Cloud:** Docker (multi-stage builds with Eclipse Temurin 21 & Node 20 Alpine), Docker Compose, AWS EC2

---

## Single-Command Docker Compose Setup

### Prerequisites
* Docker Engine (`24+`) and Docker Compose (`v2+`)

### Run the Entire Stack

```bash
git clone [https://github.com/aditya-kumar-codes/HRMS_MicroServices.git](https://github.com/aditya-kumar-codes/HRMS_MicroServices.git)
cd HRMS_MicroServices
docker compose up -d --build
```

> **Low-Memory VPS Note (`1 GB RAM` / AWS `t3.micro`):** Build images sequentially to prevent Maven/Node memory spikes:
> ```bash
> COMPOSE_PARALLEL_LIMIT=1 docker compose up -d --build
> ```

### Verify Running Services

```bash
docker compose ps
```

* **Frontend UI:** `http://localhost` (or `http://<EC2_PUBLIC_IP>`)
* **Eureka Dashboard:** `http://localhost:8761` (or `http://<EC2_PUBLIC_IP>:8761`)

---

## Project Structure

```text
HRMS_MicroServices/
├── docker-compose.yml       # Orchestrates MySQL, Eureka, Gateway, microservices, and Nginx frontend
├── mysql-init/
│   └── init.sql             # Creates hrms_db and hrms_payroll databases on first startup
├── hrmseurekaserver/        # Netflix Eureka discovery server (Port 8761)
├── hrmsapigateway/          # Spring Cloud API Gateway (Port 8030)
├── hrmsdatabase/            # Employee & Attendance microservice (Port 8032)
├── hrmspayroll/             # Payroll & OpenFeign microservice (Port 8033)
└── hrms-frontend/           # React/Vite app with multi-stage Dockerfile & nginx.conf (Port 80)
```
