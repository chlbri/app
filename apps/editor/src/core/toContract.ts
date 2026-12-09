import type { Contract } from '@bemedev/app-contract';
import { createContract } from '@bemedev/app-contract';

import { toMachineConfig } from './toConfig';
import type { MachineDocument } from './types';

export const toContract = (
  document: MachineDocument,
  sourceContract: Contract | null,
): Contract =>
  createContract(
    document.meta.name,
    toMachineConfig(document),
    (sourceContract?.types as Record<string, unknown> | undefined) ?? {},
  );
