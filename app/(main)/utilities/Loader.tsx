// import { ProgressSpinner } from 'primereact/progressspinner';

// styles
// const LoaderWrapper = styled('div')({
//     position: 'fixed',
//     top: 0,
//     left: 0,
//     zIndex: 1301,
//     width: '100%'
// });

// ==============================|| LOADER ||============================== //
// const Loader = () => (
//     <div
//         style={{
//             position: 'fixed',
//             top: 0,
//             left: 0,
//             width: '100%',
//             height: '100%', // Ensures the wrapper covers the viewport
//             display: 'flex',
//             alignItems: 'center',
//             justifyContent: 'center',
//             backgroundColor: 'rgba(255, 255, 255, 0.5)', // Optional: Adds a subtle overlay
//             zIndex: 1301
//         }}
//     >
//         <ProgressSpinner style={{ width: '50px', height: '50px' }} strokeWidth="8" fill="var(--surface-ground)" animationDuration=".5s" />
//     </div>
// );

// export default Loader;
import { useEffect } from 'react';
import styled from 'styled-components';

const StyledLoader = styled.div`
    .loader {
        width: 48px;
        height: 48px;
        border: 5px solid #0e3386; /* Dark blue color */
        border-radius: 50%;
        display: inline-block;
        box-sizing: border-box;
        position: relative;
        animation: pulse 1s linear infinite;
    }

    .loader:after {
        content: '';
        position: absolute;
        width: 48px;
        height: 48px;
        border: 5px solid #0047ab; /* Dark blue color */
        border-radius: 50%;
        display: inline-block;
        box-sizing: border-box;
        left: 50%;
        top: 50%;
        transform: translate(-50%, -50%);
        animation: scaleUp 1s linear infinite;
    }

    @keyframes scaleUp {
        0% {
            transform: translate(-50%, -50%) scale(0);
        }
        60%,
        100% {
            transform: translate(-50%, -50%) scale(1);
        }
    }

    @keyframes pulse {
        0%,
        60%,
        100% {
            transform: scale(1);
        }
        80% {
            transform: scale(1.2);
        }
    }
`;

const Loader = () => {
    useEffect(() => {
        // Disable scrolling when the loader is displayed
        document.body.style.overflow = 'hidden';

        return () => {
            // Restore scrolling when the loader is removed
            document.body.style.overflow = '';
        };
    }, []);
    return (
        <StyledLoader>
            <div
                style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    backgroundColor: 'rgba(255, 255, 255, 0.5)', // Semi-transparent overlay
                    zIndex: 1000, // Ensure it's below the spinner but above other content
                    pointerEvents: 'all' // Captures all pointer events
                }}
            />

            {/* Loader */}
            <div
                className="flex justify-content-center align-items-center"
                style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    zIndex: 1000, // Above the overlay
                    transform: 'translate(-50%, -50%)' // Center the loader
                }}
            >
                <div className="loader"></div>
            </div>
        </StyledLoader>
    );
};

export default Loader;
