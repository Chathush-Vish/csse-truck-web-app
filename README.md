


# 🚛 Smart Garbage Can Collector System

This module is designed for **Waste Management Employees** who handle garbage collection in assigned urban routes.  
It connects IoT sensor data with the central Smart Waste Management System to improve efficiency and monitoring.

---

## 🚀 Tech Stack
- **Backend:** Spring Boot (Java)
- **Frontend (optional):** React Native / Android App
- **Database:** MySQL
- **API Integration:** REST (via Spring Boot)
- **Hardware:** IoT Sensors (for bin status & weight)

---

## 👷 Role – Waste Management Employee

### Responsibilities
- Collect garbage data from smart bins.
- Confirm successful waste collection.
- Update bin status and send readings.
- Handle exceptions like overflow or read failures.

---

## ⚙️ Core Functionalities

### 📡 Sensor Reading
- **Get Bin Sensor Data**
  - `GET /waste/sensor-reading/{binId}`
  - Reads weight, timestamp, and bin status.
  - Example: `{ "weight": 20.0, "binStatus": "F" }`

### 🧺 Waste Collection
- **Confirm Waste Collection**
  - `POST /waste/collect`
  - Marks a bin as collected after deducting coins.
  - Request:
    ```json
    {
      "binId": "2",
      "wasteType": "PLASTIC"
    }
    ```
  - Response:
    ```json
    {
      "message": "Collection successful",
      "content": {
        "collectionId": "UUID",
        "wasteType": "PLASTIC",
        "quantity": 20.0
      }
    }
    ```

---

## 🧭 Workflow

1. Worker logs in and views **assigned route**.
2. Selects **Next Stop** → Scans the bin or reads the sensor.
3. App retrieves **sensor data (weight, type, status)**.
4. Worker confirms and submits **collection event**.
5. App syncs data to the central system and marks the bin as **collected**.

---

## ⚠️ Exception Handling
- **Sensor Read Fail** → Manual entry allowed.
- **Overflow Detected** → Capture image and mark exception.
- **Offline Mode** → Queue data and sync later.

---

## 🧾 API Summary
| Function | Method | Endpoint | Access |
|-----------|--------|-----------|--------|
| Get Bin Reading | GET | `/waste/sensor-reading/{binId}` | Employee |
| Collect Waste | POST | `/waste/collect` | Employee |

---


