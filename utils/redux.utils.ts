import { store } from '../store/page';

export const clearStore = () => {
    store.dispatch({ type: 'LOGOUT' });
};
