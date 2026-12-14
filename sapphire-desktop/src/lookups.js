import { get } from './api.js';
import { state } from './state.js';

export async function loadLookups() {
  state.lookups = await get('/lookups');
  return state.lookups;
}
