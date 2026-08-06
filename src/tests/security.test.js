/**
 * Security Tests Suite
 */
import { SecurityManager } from '../ros2/SecurityManager';
import { Roles, Permissions } from '../constants/permissions';

export async function runSecurityTests() {
  const tests = [];

  try {
    const sec = new SecurityManager(null, null);
    sec.setRole('user-1', Roles.ADMIN);
    tests.push({ name: 'SecurityManager Admin Role Check', passed: sec.hasPermission('ADD_ROBOT') === true });

    sec.setRole('user-2', Roles.VIEWER);
    tests.push({ name: 'SecurityManager Viewer Role Restriction', passed: sec.hasPermission('ADD_ROBOT') === false });
  } catch (e) {
    tests.push({ name: 'Security RBAC Tests', passed: false, error: e.message });
  }

  return { suite: 'Security Tests', results: tests };
}
