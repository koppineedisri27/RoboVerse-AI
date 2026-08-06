/**
 * Master Test Suite Runner for RoboVerse AI
 */
import { runUnitTests } from './unit.test';
import { runIntegrationTests } from './integration.test';
import { runCommunicationTests } from './communication.test';
import { runSecurityTests } from './security.test';

export async function runAllTestSuite() {
  console.log('[RoboVerse] Running Master Automated Test Framework...');
  const unit = await runUnitTests();
  const integration = await runIntegrationTests();
  const communication = await runCommunicationTests();
  const security = await runSecurityTests();

  const allSuites = [unit, integration, communication, security];
  console.log('[RoboVerse] Test Results Summary:', allSuites);
  return allSuites;
}
