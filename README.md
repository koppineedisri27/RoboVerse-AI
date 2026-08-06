# RoboVerse AI — Universal Autonomous Robotics Operating Platform

![RoboVerse AI Banner](https://img.shields.io/badge/RoboVerse%20AI-v1.0.0-cyan?style=for-the-badge&logo=robotframework)
![ROS2 Humble/Iron/Jazzy](https://img.shields.io/badge/ROS2-Humble%20%7C%20Iron%20%7C%20Jazzy-blue?style=for-the-badge&logo=ros)
![React & Three.js](https://img.shields.io/badge/Frontend-React%20%7C%20Three.js-purple?style=for-the-badge&logo=react)
![Firebase](https://img.shields.io/badge/Backend-Firebase%20Firestore-orange?style=for-the-badge&logo=firebase)

> **RoboVerse AI** is a production-ready, universal autonomous robotics operating platform designed to import, register, monitor, simulate, and control real physical robots, 3D digital twins, and hybrid continuum soft manipulators from a single futuristic web interface.

---

## Key Features

- 🤖 **Universal Robot Manager**: Multi-robot fleet management with custom grouping, capability discovery, and live telemetry cards.
- ⚡ **Production ROS2 Bridge**: Version-agnostic WebSocket bridge supporting ROS2 Humble, Iron, Jazzy, live node discovery, topic publish/subscribe, ROS services, actions (`navigate_to_pose`), TF trees, and Lifecycle Nodes.
- 🐍 **Elephant Trunk Continuum Soft Robotics**: Dedicated control suite for tendon-driven soft robots, pneumatic pressure regulators, 3D force sensors, tactile pressure arrays, and fragile object grasp safeguards.
- 👁️ **AI Vision & Perception Engine**: Integrated YOLOv8, YOLOv11, TensorRT, ONNX Runtime, OpenCV, and MediaPipe for 3D Pose estimation, Monocular Depth estimation, Grasp point prediction, and Obstacle avoidance.
- 🌐 **3D Digital Twin & Simulation**: Real-time Three.js 3D rendering with Telemetry Replay timeline and 3 sync modes (**Sim-Only**, **Hardware-Only**, **Hybrid**).
- 🕹️ **Multi-Protocol Communication**: Automatic adapter selection for ROS2, MQTT, REST, WebSocket, Serial UART, Bluetooth BLE, and SocketCAN.
- 🚀 **Cloud Platform & Remote Operations**: OTA firmware deployment, remote cloud telemetry streaming, and AI model weight distribution.
- 🛡️ **Enterprise Security (RBAC)**: Role-based access control (Admin, Operator, Viewer), command sanitization, and audit logs.

---

## 🛠️ Technology Stack

- **Frontend**: React 18, Vite, React Router v6, Lucide Icons, TailwindCSS.
- **3D & Simulation**: Three.js, React Three Fiber, Dynamic GLTF/GLB/STL loaders.
- **Robotics & Middleware**: ROS2 (`rosbridge_suite`), SocketCAN, Web Serial API, Web Bluetooth.
- **Backend & Cloud**: Firebase Authentication, Firestore Database, GCP Cloud Functions.

---

## 🚀 Quickstart Guide

### Prerequisites
- Node.js v18.x or higher
- npm v9.x or higher

### Installation
```bash
# 1. Clone repository
git clone https://github.com/koppineedisri27/RoboVerse-AI.git
cd RoboVerse-AI

# 2. Install dependencies
npm install

# 3. Start development server
npm run dev
```

### Production Build
```bash
npm run build
npm run preview
```

---

## 📁 Repository Structure

```
src/
├── cloud/           # Cloud Platform & OTA Deployment Engine
├── communication/   # Hardware Communication Adapters (ROS2, MQTT, Serial, BLE, CAN)
├── components/      # React UI Components (Dashboard, Vision, Fleet, DevTools, Docs)
├── constants/       # Centralized Configurations, Topics, Roles, & Robot Types
├── ros2/            # ROS2 Core Subsystem (Client, Discovery, Lifecycle, TF, Security, Diagnostics)
├── sdk/             # Third-Party Robot Plugin SDK
├── services/        # Firebase & Mission Execution Services
├── tests/           # Automated Test Framework
└── App.jsx          # Route Definitions & Suspense Code-Splitting
```

---

## 📄 License
MIT License. Developed for Final-Year Robotics Operating Platform Project.
