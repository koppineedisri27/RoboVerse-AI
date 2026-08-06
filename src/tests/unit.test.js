/**
 * Unit Tests Suite
 */
import { ROSBridgeClient } from '../ros2/ROSBridgeClient';
import { TopicManager } from '../ros2/TopicManager';
import { ServiceManager } from '../ros2/ServiceManager';
import { PluginSystem } from '../ros2/PluginSystem';

export async function runUnitTests() {
  const tests = [];

  // Test 1: ROSBridgeClient instantiation
  try {
    const client = new ROSBridgeClient('ws://localhost:9090');
    tests.push({ name: 'ROSBridgeClient Instantiation', passed: !!client && client.url.includes('9090') });
  } catch (e) {
    tests.push({ name: 'ROSBridgeClient Instantiation', passed: false, error: e.message });
  }

  // Test 2: TopicManager scoping
  try {
    const client = new ROSBridgeClient();
    const tm = new TopicManager(client);
    const scoped = tm.forRobot('bot1', '/ns1');
    tests.push({ name: 'TopicManager Namespace Scoping', passed: typeof scoped.subscribe === 'function' });
  } catch (e) {
    tests.push({ name: 'TopicManager Namespace Scoping', passed: false, error: e.message });
  }

  // Test 3: PluginSystem registration
  try {
    const ps = new PluginSystem();
    ps.registerPlugin({ id: 'unit-plugin', displayName: 'Unit Plugin', robotType: 'Custom' });
    const plugin = ps.getPlugin('unit-plugin');
    tests.push({ name: 'PluginSystem Registration & Query', passed: plugin?.id === 'unit-plugin' });
  } catch (e) {
    tests.push({ name: 'PluginSystem Registration & Query', passed: false, error: e.message });
  }

  return { suite: 'Unit Tests', results: tests };
}
