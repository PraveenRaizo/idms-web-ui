'use client';
import { useEffect } from 'react';
import styled from 'styled-components';
import { useOnNavigate } from '../app/hooks/useOnNavigate.js';

// const StyledLoader = styled.div`
//   .loader {
//     color: #1e3a8a;
//     font-size: 10px;
//     width: 1em;
//     height: 1em;
//     border-radius: 50%;
//     position: relative;
//     text-indent: -9999em;
//     animation: mulShdSpin 1.3s infinite linear;
//     transform: translateZ(0);
//   }

//   @keyframes mulShdSpin {
//     0%,
//     100% {
//       box-shadow: 0 -3em 0 0.2em,
//                   2em -2em 0 0em, 3em 0 0 -1em,
//                   2em 2em 0 -1em, 0 3em 0 -1em,
//                   -2em 2em 0 -1em, -3em 0 0 -1em,
//                   -2em -2em 0 0;
//     }
//     12.5% {
//       box-shadow: 0 -3em 0 0, 2em -2em 0 0.2em,
//                   3em 0 0 0, 2em 2em 0 -1em,
//                   0 3em 0 -1em, -2em 2em 0 -1em,
//                   -3em 0 0 -1em, -2em -2em 0 -1em;
//     }
//     25% {
//       box-shadow: 0 -3em 0 -0.5em,
//                   2em -2em 0 0, 3em 0 0 0.2em,
//                   2em 2em 0 0, 0 3em 0 -1em,
//                   -2em 2em 0 -1em, -3em 0 0 -1em,
//                   -2em -2em 0 -1em;
//     }
//     37.5% {
//       box-shadow: 0 -3em 0 -1em, 2em -2em 0 -1em,
//                   3em 0em 0 0, 2em 2em 0 0.2em,
//                   0 3em 0 0em, -2em 2em 0 -1em,
//                   -3em 0em 0 -1em, -2em -2em 0 -1em;
//     }
//     50% {
//       box-shadow: 0 -3em 0 -1em, 2em -2em 0 -1em,
//                   3em 0 0 -1em, 2em 2em 0 0em,
//                   0 3em 0 0.2em, -2em 2em 0 0,
//                   -3em 0em 0 -1em, -2em -2em 0 -1em;
//     }
//     62.5% {
//       box-shadow: 0 -3em 0 -1em, 2em -2em 0 -1em,
//                   3em 0 0 -1em, 2em 2em 0 -1em,
//                   0 3em 0 0, -2em 2em 0 0.2em,
//                   -3em 0 0 0, -2em -2em 0 -1em;
//     }
//     75% {
//       box-shadow: 0em -3em 0 -1em, 2em -2em 0 -1em,
//                   3em 0em 0 -1em, 2em 2em 0 -1em,
//                   0 3em 0 -1em, -2em 2em 0 0,
//                   -3em 0em 0 0.2em, -2em -2em 0 0;
//     }
//     87.5% {
//       box-shadow: 0em -3em 0 0, 2em -2em 0 -1em,
//                   3em 0 0 -1em, 2em 2em 0 -1em,
//                   0 3em 0 -1em, -2em 2em 0 0,
//                   -3em 0em 0 0, -2em -2em 0 0.2em;
//     }
//   }
// `;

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

const IDMSLoader = () => {
    const loading = useOnNavigate();
    useEffect(() => {
        // Disable scrolling when the loader is displayed
        document.body.style.overflow = 'hidden';

        return () => {
            // Restore scrolling when the loader is removed
            document.body.style.overflow = '';
        };
    }, [loading]);

    if (!loading) return null;

    return (
        <StyledLoader>
            <div
                style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    backgroundColor: 'rgba(0, 0, 0, 0.3)', // Semi-transparent overlay
                    zIndex: 9999, // Ensure it's below the spinner but above other content
                    pointerEvents: 'all' // Captures all pointer events
                }}
                // aria-busy={loading}
            />

            {/* Loader */}

            <div
                className="flex justify-content-center align-items-center"
                style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    zIndex: 1301, // Above the overlay
                    transform: 'translate(-50%, -50%)' // Center the loader
                }}
            >
                <div className="loader"></div>
            </div>
        </StyledLoader>
    );
};

export default IDMSLoader;
