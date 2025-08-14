export const openPdfEditor = (pdfUrl: string): void => {
 
    // Properly encode the URL
    const encodedUrl = encodeURIComponent(pdfUrl);
    const protocolUrl = `idmspdf://${encodedUrl}`;

    // Function to actually launch the protocol
    const launchProtocol = () => {
        // Try multiple methods to launch the protocol
        const iframe = document.createElement('iframe');
        iframe.style.display = 'none';
        document.body.appendChild(iframe);

        try {
            // Modern browsers
            window.location.href = protocolUrl;

            // Fallback for some browsers
            setTimeout(() => {
                iframe.src = protocolUrl;

                // Clean up iframe
                setTimeout(() => {
                    document.body.removeChild(iframe);
                }, 1000);
            }, 100);
        } catch (e) {
            console.error('Failed to launch protocol:', e);

            // Fallback for older browsers
            if ((navigator as any).msLaunchUri) {
                //IE/Edge
                (navigator as any).msLaunchUri(protocolUrl);
            }
        }
    };
  

    // Create and trigger button for user interaction
    const button = document.createElement('button');
    button.style.display = 'none';
    button.addEventListener('click', (e) => {
        e.preventDefault();
        launchProtocol();
        document.body.removeChild(button);
    });
    document.body.appendChild(button);
    button.click();

};
