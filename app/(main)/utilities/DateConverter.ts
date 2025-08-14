const convertDateFormatUAT = (data: any) => {
    const date = new Date(data);
    const localTime = date.toLocaleString('en-US', {
        timeZone: 'America/New_York',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
    });
    return localTime;
};

export const convertDateFormatUSA = (data: any) => {
    const date = new Date(data);

    // Format the date to MM-DD-YYYY HH:mm:ss in UTC
    const formattedDate = `${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}-${date.getFullYear()} ${date.getUTCHours().toString().padStart(2, '0')}:${date
        .getUTCMinutes()
        .toString()
        .padStart(2, '0')}:${date.getUTCSeconds().toString().padStart(2, '0')}`;
    return formattedDate;
};

const convertDateFormat = (data: any) => {
    const date = new Date(data);

    const hours = date.getUTCHours().toString().padStart(2, '0');
    const minutes = date.getUTCMinutes().toString().padStart(2, '0');
    const seconds = date.getUTCSeconds().toString().padStart(2, '0');

    const timePart = `${hours}:${minutes}:${seconds}`;
    const datePart = `${(date.getUTCMonth() + 1).toString().padStart(2, '0')}-${date.getUTCDate().toString().padStart(2, '0')}-${date.getUTCFullYear()}`;

    // Return date only if time is 00:00:00
    return timePart === '00:00:00' ? datePart : `${datePart} ${timePart}`;
};
// const ENV = process.env.NEXT_PUBLIC_NODE_ENV;

// export const convertDateFormat = ENV === 'development' ? convertDateFormatDev : convertDateFormatUAT;
export default convertDateFormat;

export const convertOnlyDateFormat = (data: any) => {
    const date = new Date(data);

    const hours = date.getUTCHours().toString().padStart(2, '0');
    const minutes = date.getUTCMinutes().toString().padStart(2, '0');
    const seconds = date.getUTCSeconds().toString().padStart(2, '0');

    const timePart = `${hours}:${minutes}:${seconds}`;
    const datePart = `${(date.getUTCMonth() + 1).toString().padStart(2, '0')}-${date.getUTCDate().toString().padStart(2, '0')}-${date.getUTCFullYear()}`;

    // Return date only if time is 00:00:00
    return datePart;
};
// const ENV = process.env.NEXT_PUBLIC_NODE_ENV;

// export const convertDateFormat = ENV === 'development' ? convertDateFormatDev : convertDateFormatUAT;
export const DateFormatUtc = (data: any) => {
    const date = new Date(data);

    const hours = date.getUTCHours().toString().padStart(2, '0');
    const minutes = date.getUTCMinutes().toString().padStart(2, '0');
    const seconds = date.getUTCSeconds().toString().padStart(2, '0');

    const timePart = `${hours}:${minutes}:${seconds}`;
    const datePart = `${(date.getUTCMonth() + 1).toString().padStart(2, '0')}-${date.getUTCDate().toString().padStart(2, '0')}-${date.getUTCFullYear()}`;

    // Return date only if time is 00:00:00
    return timePart === '00:00:00' ? datePart : `${datePart} ${timePart}`;
};

export const ExportFilesDateLocale = () => {
    const now = new Date();

    // Format date as dd-mm-yyyy
    // const date = now.toLocaleDateString('en-GB').split('/').join('-'); // "07-07-2025"

    // Format date as MM-DD-YYYY (US format)
    const date = now
        .toLocaleDateString('en-US')
        .split('/')
        .map((part) => part.padStart(2, '0'))
        .join('-');

    // Format time as hh-mm-ss
    const time = now
        .toLocaleTimeString('en-GB', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        })
        .split(':')
        .join('-'); // "12-58-59"

    // Combine date and time
    const dateTime = `${date}_${time}`;
    return dateTime;
};
