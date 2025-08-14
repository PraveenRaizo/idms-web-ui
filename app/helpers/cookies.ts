export function setCookie(
    key: string,
    value: any,
    options: {
        path?: string;
        expires?: Date;
        secure?: boolean;
        sameSite?: 'Strict' | 'Lax' | 'None';
    } = {}
) {
    // Serialize the value to a JSON string
    const serializedValue = JSON.stringify(value);

    // Set additional cookie options
    let cookieString = `${key}=${serializedValue};`;

    // Add path if provided
    if (options.path) {
        cookieString += `path=${options.path};`;
    } else {
        cookieString += 'path=/;'; // Default to path=/
    }

    // Add expiration if provided
    if (options.expires) {
        cookieString += `expires=${options.expires.toUTCString()};`;
    }

    // Add Secure flag if provided (for HTTPS)
    if (options.secure) {
        cookieString += 'Secure;'; // Ensures the cookie is sent over HTTPS only
    }

    // Add SameSite attribute if provided
    if (options.sameSite) {
        cookieString += `SameSite=${options.sameSite};`;
    }

    // Set the cookie
    document.cookie = cookieString;
}

// export function getCookie(key: string) {
//   const nameEQ = `${key}=`;
//   const cookies = document?.cookie?.split(';');

//   for (let cookie of cookies) {
//     cookie = cookie?.trim();
//     if (cookie.startsWith(nameEQ)) {
//       const value = cookie.substring(nameEQ.length);
//       try {
//         // Parse the JSON string to an object
//         return JSON.parse(decodeURIComponent(value));
//       } catch (error) {
//         console.error("Failed to parse cookie:", error);
//         return null;
//       }
//     }
//   }
//   return null;
// }
export function getCookie(key: string): string | null {
    if (typeof window === 'undefined') {
        // If running on the server, return null or handle accordingly
        return null;
    }

    const nameEQ = `${key}=`;
    const cookies = document.cookie.split(';');

    for (let cookie of cookies) {
        cookie = cookie.trim();
        if (cookie.startsWith(nameEQ)) {
            const value = cookie.substring(nameEQ.length);
            try {
                return JSON.parse(value); // try parse if it's JSON
            } catch {
                return value; // fallback to raw string
            }
        }
    }
    return null;
}

export function deleteCookie() {
    document.cookie.split(';').forEach((c) => {
        document.cookie = c.replace(/^ +/, '').replace(/=.*/, '=;expires=' + new Date().toUTCString() + ';path=/');
    });
}
