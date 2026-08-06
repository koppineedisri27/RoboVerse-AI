# ROS2 Bridge & Digital Twin Synchronization (Phase 9)

## Goal Description
Create a production‑ready, version‑agnostic ROS2 bridge architecture that synchronizes simulated and physical robots with the existing RoboVerse platform. The bridge must support multiple robots simultaneously, a plugin system for extensible robot types, robust digital‑twin synchronization, and enterprise‑grade security, diagnostics, and logging.

## User Review Required
> [!IMPORTANT]
> - **Version abstraction**: Runtime detection of ROS2 distro will be used; no distro is hard‑coded.
> - **Plugin loading**: Plugins will be auto‑discovered from `src/ros2/plugins/`. Confirm this approach.
> - **Security roles**: Admin / Operator / Viewer roles will be enforced via `SecurityManager`. Verify acceptable role set.
> - **UI route**: ROS2 Control Center will be mounted at `/ros2`. Change if needed.

## Open Questions
> [!WARNING]
> - Should the system attempt an automatic connection to a local `rosbridge_server` on startup, or remain in *disconnected* (simulation‑only) mode until the user clicks **Connect**?
> - When both simulation and hardware telemetry are present (Hybrid mode), should hardware telemetry take precedence, or should they be merged?
> - Any additional telemetry streams (e.g., PointCloud2, IMU) you’d like to expose now?

---
## Proposed Changes
---
### Core ROS2 Package (`src/ros2/`)
#### [NEW] ROSBridgeClient.js
- Low‑level WebSocket client implementing rosbridge v2.0 JSON protocol.
- Handles heartbeat, auto‑reconnect, pending‑message queue, generic `send()`/`on()` API.
- Pure protocol layer – no ROS2 distro specifics.

#### [NEW] ROSVersionResolver.js
- Queries rosbridge server (`/get_system_state`) to obtain ROS distro name.
- Exposes `getDistro()` returning a string (`humble`, `iron`, `jazzy`, or `unknown`).
- Allows future distro detection without code changes.

#### [NEW] ROSConnectionManager.js
- Singleton owning a `ROSBridgeClient` and `ROSVersionResolver`.
- Exposes `connect()`, `disconnect()`, `getStatus()`, `getDistro()`.
- Emits global events: `connected`, `disconnected`, `error`, `heartbeat`.
- Manages a **robot registry** (`MultiRobotRegistry`).

#### [NEW] MultiRobotRegistry.js
- Central store for all robot instances.
- Each robot record: `{ robotId, namespace, type, adapter, connectionStatus, telemetry, missionState, capabilities }`.
- Provides CRUD API (`addRobot`, `removeRobot`, `updateRobot`, `getRobot`, `listRobots`).
- Emits events for UI subscription.

#### [NEW] PluginSystem.js
- Scans `src/ros2/plugins/` for modules exporting `createPlugin({ robotId, namespace, managers })`.
- Plugins register topics, services, actions, telemetry, and **capabilities**.
- Enables adding new robot types (Elephant Trunk, Drone, etc.) without touching core code.

#### [NEW] TopicManager.js (updated for multi‑robot)
- Provides `forRobot(robotId)` returning an object with `subscribe`, `publish`, `advertise`, `unadvertise` scoped to that robot's namespace.
- Automatically prefixes topics with the robot's namespace.

#### [NEW] ServiceManager.js (updated for multi‑robot)
- Per‑robot service registration and call interface.

#### [NEW] ActionManager.js (updated for multi‑robot)
- Per‑robot action handling (goal, feedback, result).

#### [NEW] TFManager.js (updated for multi‑robot)
- Subscribes to `/tf` and `/tf_static` per namespace and builds a namespaced TF tree.

#### [NEW] RobotStateSynchronizer.js
- Listens to odom, joint_states, battery_state, etc., **per robot**, and updates the corresponding Firestore document.
- Emits local events for UI telemetry.

#### [NEW] DigitalTwinSynchronizer.js
- Bridges Firestore robot state (used by the 3D Digital Twin) with ROS2 topics.
- Supports three modes:
  - **Simulation‑Only** – sync only with SimulationAdapter.
  - **Hardware‑Only** – sync only with real‑robot adapters.
  - **Hybrid** – sync both; hardware telemetry wins on conflict.
- On sync failure, automatically retries with exponential back‑off; UI stays responsive.

#### [NEW] SecurityManager.js
- **Authentication validation** – ensures a valid Firebase Auth token exists.
- **RBAC** – defines roles `Admin`, `Operator`, `Viewer`.
- **Secure command execution** – every outgoing ROS command passes through a `sanitizeCommand` routine preventing injection.
- **Audit logging** – forwards all command attempts to `EventLogger` with user ID, timestamp, and result.
- **Session validation** – checks token expiry and refreshes via Firebase SDK.

#### [NEW] DiagnosticsManager.js
- Monitors per‑robot health metrics: CPU, RAM, Battery, Network, Sensor status, Motor status, Camera status, ROS2 health, and Communication errors.
- Computes a **health score** (0‑100) and generates warnings/alerts.
- Periodically publishes diagnostics to Firestore and to the UI via `EventLogger`.

#### [NEW] EventLogger.js
- Centralized logger that writes events to a Firestore collection `eventLogs`.
- Event types: Connection, Command, Mission, RobotError, EmergencyStop, UserAction.
- Provides `log(eventType, payload)` and `query(filter)` API.

#### [NEW] MapManager.js (placeholder)
- Interface for future map save/load services.

#### [NEW] NavigationManager.js
- High‑level wrapper around the `navigate_to_pose` action (or distro‑specific equivalents).
- Exposes `goTo(robotId, pose)` and emits navigation state events.

#### [NEW] CloudInterface.js (future‑cloud support placeholder)
- Exposes stubs for:
  - Remote robot control
  - Fleet management
  - OTA updates
  - AI model deployment
  - Cloud synchronization
- No implementation yet – just type definitions and import hooks for future expansion.

#### [NEW] Plugin Examples (`src/ros2/plugins/`)
- **ElephantTrunkPlugin.js** – custom topics (`/trunk_joint`), capabilities list, telemetry.
- **MobileRobotPlugin.js**, **DronePlugin.js**, **RoboticArmPlugin.js**, **AGVPlugin.js**, **HumanoidPlugin.js** – skeletons showing how to declare topics, services, actions, capabilities.

---
### UI Integration (`src/components/ros2/`)
#### [NEW] ROS2Context.js
- React context exposing `ROSConnectionManager`, `MultiRobotRegistry`, `SecurityManager`, `DiagnosticsManager`, and helper hooks (`useRobot(robotId)`).

#### [NEW] ROS2ControlCenter.jsx
- Dashboard layout:
  - Global connection status & latency.
  - **Robot list** with per‑robot status, namespace, capabilities badge, and quick actions (Connect/Disconnect, Emergency Stop).
  - Tabs for **Topics**, **Services**, **Actions**, **TF Tree**, **Telemetry**, **Diagnostics**, **Event Log**.
  - **Hybrid Sync Toggle** (Simulation‑Only / Hardware‑Only / Hybrid).
  - UI elements automatically enable/disable based on each robot’s advertised `capabilities` (discovered via plugins).

#### [NEW] ROS2RobotCard.jsx
- Compact card for each robot showing health score, battery, pose, and capability icons.

#### [NEW] DiagnosticsPanel.jsx
- Visual representation of health scores, warning icons, and detailed metric tables.

#### [NEW] EventLogPanel.jsx
- Real‑time list of logged events pulled from Firestore, with filters (type, robot, time).

---
### Routing (`src/App.jsx`)
- Add route: `<Route path="/ros2" element={<ROS2ControlCenter />} />` (wrapped in existing layout).

---
### Build & Performance
- All manager classes are async and event‑driven; UI components subscribe to events – no blocking of the main thread.
- Lazy‑load the entire `src/ros2/` bundle via dynamic import (`import(/* webpackChunkName: "ros2" */ './ros2/ROSConnectionManager')`).
- No hard‑coded ROS2 distro strings – version resolved at runtime.
- No duplicated code; each concern lives in its own module respecting SOLID.
- Linting should produce **zero warnings** after implementation.

---
## Verification Plan
### Automated Tests
- `npm run build` – must complete with **zero warnings**.
- Unit test for `SecurityManager` role checks and audit logging.
- Unit test for `DiagnosticsManager` health‑score calculation.
- Integration test creating two robots via `MultiRobotRegistry` and verifying independent topic handling.

### Manual Tests
1. `npm run dev` → navigate to `/ros2`.
2. Add two robots (different namespaces) via UI modal.
3. Verify each robot shows its own telemetry, capabilities, and health score.
4. Switch to **Hybrid** mode – confirm simulation and hardware data merge without UI freeze.
5. Simulate a disconnect (stop rosbridge server) – UI should display reconnection attempts; `DiagnosticsManager` should flag ROS2 health warning.
6. Perform a command (e.g., publish `/cmd_vel`) as an `Operator`; ensure `SecurityManager` permits it, logs via `EventLogger`, and command is sanitized.
7. Verify Firestore `eventLogs` collection receives log entries.

---
*Implementation ready for execution.*
