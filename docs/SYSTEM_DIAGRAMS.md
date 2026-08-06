# RoboVerse AI — Comprehensive System Diagrams & Architecture Specifications

## 1. System Architecture Diagram

```mermaid
graph TD
    Client["Browser Client / React UI"] -->|Secure WebSocket| ROSBridge["ROSBridge Server (ws://localhost:9090)"]
    Client -->|HTTPS REST| Firebase["Firebase Auth & Firestore"]
    ROSBridge -->|DDS Protocol| ROS2Nodes["ROS2 Middleware Nodes (Humble / Iron / Jazzy)"]
    ROS2Nodes -->|Hardware Interface| Hardware["Real Physical Robots / ESP32 / Jetson / Serial / CAN"]
    Client -->|Three.js Canvas| DigitalTwin["3D Digital Twin Engine"]
    ROS2Nodes -->|Topics / Odom| DigitalTwin
```

---

## 2. Module Relationship Diagram

```mermaid
graph LR
    ROSConnectionManager --> ROSBridgeClient
    ROSConnectionManager --> ROSDiscoveryManager
    ROSConnectionManager --> NodeLifecycleManager
    ROSConnectionManager --> TopicManager
    ROSConnectionManager --> ServiceManager
    ROSConnectionManager --> ActionManager
    ROSConnectionManager --> MultiRobotRegistry
    ROSConnectionManager --> PluginSystem
    ROSConnectionManager --> SecurityManager
    ROSConnectionManager --> DiagnosticsManager
    ROSConnectionManager --> DigitalTwinSynchronizer
```

---

## 3. Database ER Diagram (Firestore Collections)

```mermaid
erDiagram
    USERS ||--o{ EVENT_LOGS : generates
    ROBOTS ||--o{ TELEMETRY : records
    ROBOTS ||--o{ MISSIONS : executes
    MISSIONS ||--o{ MISSION_LOGS : logs

    USERS {
        string uid PK
        string email
        string role
        timestamp createdAt
    }

    ROBOTS {
        string id PK
        string robotName
        string robotType
        string protocol
        string ipAddress
        string status
    }

    MISSIONS {
        string missionId PK
        string missionName
        string robotId FK
        string status
        array waypoints
    }
```

---

## 4. Robot Communication Sequence Diagram

```mermaid
sequenceDiagram
    autonumber
    participant UI as React UI (ROS2ControlCenter)
    participant CM as ROSConnectionManager
    participant TM as TopicManager
    participant WS as ROSBridgeClient
    participant ROS as ROS2 Hardware Node

    UI->>CM: connect(url)
    CM->>WS: connect()
    WS-->>CM: connected (op: pong)
    CM->>TM: subscribe('/cmd_vel', 'geometry_msgs/msg/Twist')
    TM->>WS: send(op: subscribe)
    WS->>ROS: Publish to ROS2 Topic
    ROS-->>WS: Telemetry Message (/odom)
    WS-->>TM: Route message
    TM-->>UI: Update UI Telemetry Cards
```

---

## 5. Digital Twin Synchronization Flow

```mermaid
graph LR
    SimData["Simulation Adapter"] -->|Pose / Joints| SyncEngine["Digital Twin Synchronizer"]
    RealData["ROS2 Hardware Node"] -->|Pose / Joints| SyncEngine
    SyncEngine -->|Select Mode| ModeCheck{"Sync Mode"}
    ModeCheck -->|Sim-Only| SimData
    ModeCheck -->|Hardware-Only| RealData
    ModeCheck -->|Hybrid| Merge["Merge (Hardware Priority)"]
    Merge --> Canvas["Three.js 3D Scene"]
```

---

## 6. Mission Execution & Recovery Flow

```mermaid
graph TD
    Start["Enqueue Mission"] --> Queue["Mission Queue"]
    Queue --> Executing["Execute Task Waypoints"]
    Executing --> CheckState{"Execution Status"}
    CheckState -->|Success| Complete["Mark Completed"]
    CheckState -->|Failure| Retry{"Retry Attempts < 3"}
    Retry -->|Yes| Recover["Attempt Mission Recovery"]
    Recover --> Executing
    Retry -->|No| Failed["Mark Failed & Alert Operator"]
    CheckState -->|E-Stop| Stop["Trigger Global E-Stop"]
```
