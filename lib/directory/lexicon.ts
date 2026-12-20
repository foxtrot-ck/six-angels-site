// The service lexicon (data/schema/service-lexicon.json, a copy of the gateway's file): labels and lucide icon names
// for every service id, and the labels of the direction / touch values.
import lexicon from '@/data/schema/service-lexicon.json';
import type { ServiceLexicon } from './profile-view';

export const SERVICE_LEXICON: ServiceLexicon = lexicon;
