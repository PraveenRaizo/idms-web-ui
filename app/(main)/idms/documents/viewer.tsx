import { useMemo, useState } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/esm/Page/TextLayer.css';
import 'react-pdf/dist/esm/Page/AnnotationLayer.css';

// pdfjs.GlobalWorkerOptions.workerSrc = new URL(
//   'pdfjs-dist/build/pdf.worker.min.mjs',
//   import.meta.url,
// ).toString()
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

type pdfprops = {
    filename?: string;
    fileurl: any;
    fileid?: any;
    fileData: Uint8Array | undefined;
    handleRadioChange?: any;
    selectedCardId?: any;
    CheckboxReq?: boolean;
};

const PDFCard = (props: pdfprops) => {
    const { fileurl, fileData } = props;
    const [numPages, setNumPages] = useState<number | null>(null);

    const file = useMemo(() => {
        if (fileData && fileData.length > 0) {
            return { data: fileData }; // Wrap Uint8Array in an object with 'data' key
        }
        return fileurl; // Assume fileurl is a valid URL
    }, [fileData, fileurl]);

    // Handle successful loading of PDF
    function onDocumentLoadSuccess({ numPages }: any) {
        setNumPages(numPages);
    }

    // const getUrl = process.env.NEXT_PUBLIC_BACKEND_BASE_URL;
    // const url = `${getUrl}/assets/${fileurl}`;

    const renderPages = (): JSX.Element[] => {
        const pages: JSX.Element[] = [];
        for (let i = 1; i <= (numPages || 0); i++) {
            pages.push(<Page key={i} pageNumber={i} width={600} />);
        }
        return pages;
    };

    return (
        <div>
            <Document file={file} onLoadSuccess={onDocumentLoadSuccess}>
                {renderPages()}
            </Document>
        </div>
    );
};

export default PDFCard;
