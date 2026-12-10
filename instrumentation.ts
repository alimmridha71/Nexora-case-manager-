import { assertProductionConfiguration } from './lib/config';

export async function register(): Promise<void> {
  assertProductionConfiguration();
}
