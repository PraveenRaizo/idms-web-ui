// logoutManager.ts
let hasLoggedOut = false;

export const logoutManager = {
    hasLoggedOut: () => hasLoggedOut,
    setLoggedOut: () => {
        hasLoggedOut = true;
    },
    reset: () => {
        hasLoggedOut = false;
    }
};
