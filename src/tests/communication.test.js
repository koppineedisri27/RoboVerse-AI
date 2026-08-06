/**
 * Communication Tests Suite
 */
import SerialAdapter from '../communication/SerialAdapter';
import BluetoothAdapter from '../communication/BluetoothAdapter';
import CANBusAdapter from '../communication/CANBusAdapter';

export async function runCommunicationTests() {
  const tests = [];

  try {
    const serial = new SerialAdapter({ baudRate: 115200 });
    await serial.connect();
    tests.push({ name: 'Serial / UART Adapter Connection', passed: serial.status === 'Connected' });

    const ble = new BluetoothAdapter({ serviceUuid: '0000180f' });
    await ble.connect();
    tests.push({ name: 'Bluetooth BLE Adapter Connection', passed: ble.status === 'Connected' });

    const can = new CANBusAdapter({ interface: 'can0' });
    await can.connect();
    tests.push({ name: 'SocketCAN Bus Adapter Connection', passed: can.status === 'Connected' });
  } catch (e) {
    tests.push({ name: 'Protocol Adapters Instantiation & Connect', passed: false, error: e.message });
  }

  return { suite: 'Communication Tests', results: tests };
}
