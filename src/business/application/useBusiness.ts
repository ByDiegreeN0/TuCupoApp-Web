import { applyTheme } from '@/shared/theme/applyTheme';

import { businessStorage } from '../infrastructure/businessStorage';
import { createBusinessStore } from './business';

export const useBusiness = createBusinessStore({ storage: businessStorage, applyTheme });
