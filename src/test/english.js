import { translate } from '../features/i18n/utils/translate';

// What a locale key says in English, for tests that read text from the data files
export const en = (key, vars) => translate('en', key, vars);
