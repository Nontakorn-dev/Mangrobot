# Mangrobot Web Dashboard

<p align="center">
  <img src="Picture/LOGO3.png" width="140" alt="Mangrobot logo" />
</p>

<h3 align="center">Real-time monitoring and control dashboard for a mangrove restoration robot</h3>

<p align="center">
  Monitor water quality, track location, and trigger planting actions through an ESP32-connected web dashboard.
</p>

<p align="center">
  <strong>Gold Medal — KMITL National Science Day Competition</strong><br />
  <strong>Silver Medal — SMTE Project Competition</strong>
</p>

---

## Overview

**Mangrobot Web Dashboard** is a React-based control interface for a mangrove restoration robot. The dashboard connects to an ESP32 over WebSocket, receives real-time water quality sensor data, displays the robot/operator location on Google Maps, and sends control commands such as starting the planting mechanism.

The project is designed for environmental restoration use cases where a robot can assist with mangrove planting while monitoring surrounding water conditions.

---

## Preview

<p align="center">
  <img src="Picture/Robot_Arm.png" width="520" alt="Mangrobot robot arm preview" />
</p>

---

## Key Features

- **Real-time ESP32 connection**
  - Connects to an ESP32 WebSocket endpoint
  - Shows live connection status
  - Automatically reconnects when the connection drops

- **Water quality monitoring**
  - Displays temperature
  - Displays pH level
  - Displays TDS value
  - Displays turbidity

- **Robot arm control**
  - Sends a planting command to the ESP32
  - Uses a cooldown button to prevent repeated rapid commands
  - Shows a visual progress bar during cooldown

- **Location dashboard**
  - Uses Google Maps to show real-time position
  - Reads browser geolocation and places a marker on the map
  - Falls back to a default map location while waiting for current position

- **Responsive dashboard UI**
  - Sensor cards adapt to screen size
  - Clean monitoring layout for demo, lab, and field use

---

## System Workflow

```mermaid
flowchart TD
    A[Water quality sensors] --> B[ESP32]
    B --> C[WebSocket server on ESP32]
    C --> D[React dashboard]
    D --> E[Sensor cards]

    F[Browser geolocation] --> G[Google Maps]
    G --> D

    H[User clicks Start Planting] --> I[Cooldown button]
    I --> J[Send toggle_relay command]
    J --> C
    C --> K[Relay / robot arm mechanism]
```

---

## Architecture

```mermaid
flowchart LR
    subgraph Hardware[Robot Hardware]
        Sensors[Water Sensors]
        ESP32[ESP32 Controller]
        Relay[Relay / Actuator]
    end

    subgraph Frontend[React Web App]
        Dashboard[App.js Dashboard]
        Cards[Sensor Cards]
        Button[CooldownButton]
        Map[Google Map]
    end

    Sensors --> ESP32
    ESP32 -->|JSON over WebSocket| Dashboard
    Dashboard --> Cards
    Button -->|action: toggle_relay| ESP32
    ESP32 --> Relay
    Dashboard --> Map
```

---

## Data Flow

### Incoming sensor data

The dashboard expects the ESP32 to send JSON through:

```text
ws://<ESP32_IP_ADDRESS>/ws
```

Example payload:

```json
{
  "temperature": 28.45,
  "ph": 7.12,
  "tds": 530,
  "turbidity": 15.8
}
```

### Outgoing control command

When the user clicks **Start Planting**, the dashboard sends:

```json
{
  "action": "toggle_relay"
}
```

The ESP32 can map this command to a relay, motor driver, or robot arm planting sequence.

---

## Tech Stack

| Layer | Tools |
| --- | --- |
| Frontend | React, Create React App |
| Maps | Google Maps JavaScript API, `@react-google-maps/api` |
| Realtime Communication | WebSocket |
| Hardware Target | ESP32 |
| UI | CSS, responsive sensor cards, cooldown button |

---

## Repository Structure

```text
.
|-- README.md
|-- package.json
|-- package-lock.json
|-- Picture/
|   |-- LOGO3.png
|   `-- Robot_Arm.png
|-- public/
|   |-- index.html
|   |-- manifest.json
|   `-- robots.txt
`-- src/
    |-- App.js
    |-- App.css
    |-- CooldownButton.js
    |-- CooldownButton.css
    |-- index.js
    `-- index.css
```

---

## Configuration

Before running the dashboard with real hardware, update these values in `src/App.js`:

```js
const ESP32_IP_ADDRESS = "YOUR_ESP32_IP_ADDRESS";
const Maps_API_KEY = "YOUR_GOOGLE_MAPS_API_KEY";
```

Recommended before publishing publicly:

- Move the Google Maps API key into an environment variable
- Restrict the Google Maps API key in Google Cloud Console
- Make sure the ESP32 and dashboard device are on the same network
- Confirm that the ESP32 exposes a WebSocket route at `/ws`

---

## Quick Start

### 1. Install dependencies

```bash
npm install
```

### 2. Start the development server

```bash
npm start
```

Open:

```text
http://localhost:3000
```

---

## Available Scripts

| Command | Description |
| --- | --- |
| `npm start` | Runs the app in development mode |
| `npm test` | Runs the test watcher |
| `npm run build` | Builds the production app into `build/` |
| `npm run eject` | Ejects Create React App configuration |

---

## ESP32 Integration Checklist

- ESP32 is powered on
- ESP32 is connected to the same Wi-Fi network as the dashboard computer
- `ESP32_IP_ADDRESS` in `src/App.js` matches the ESP32 local IP
- ESP32 WebSocket endpoint is available at `/ws`
- ESP32 sends valid JSON sensor data
- ESP32 handles the `toggle_relay` action

---

## Notes for Deployment

- Browser geolocation requires user permission.
- Geolocation works on `localhost`; for production, deploy over HTTPS.
- Do not expose unrestricted Google Maps API keys in a public repository.
- WebSocket URLs may need to change when moving from local Wi-Fi to cloud or field networks.
- If deploying the app separately from the ESP32 network, use a secure relay server or MQTT bridge.

---

## Project Purpose

Mangrobot demonstrates how robotics, IoT sensors, and a web dashboard can work together for mangrove restoration. The dashboard gives operators a simple way to observe environmental water data, track position, and trigger robot actions during planting missions.

---

## Awards

This project received:

- **Gold Medal — KMITL National Science Day Competition**
- **Silver Medal — SMTE Project Competition**

---

## License

No license file is currently included in this repository. Add a license before publishing the project publicly.
