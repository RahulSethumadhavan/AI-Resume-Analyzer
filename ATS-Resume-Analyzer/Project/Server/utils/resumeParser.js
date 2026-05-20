export async function parseResume(fileBuffer) {
    try {
        if (!fileBuffer || fileBuffer.length === 0) {
            throw new Error("Received empty buffer");
        }

        // Lazy-import pdfjs to avoid startup-time module resolution failures
        let pdfjsLib = null;
        const candidates = [
            'pdfjs-dist/legacy/build/pdf.mjs',
            'pdfjs-dist/legacy/build/pdf.js',
            'pdfjs-dist/build/pdf.js',
            'pdfjs-dist'
        ];

        for (const p of candidates) {
            try {
                // dynamic import works for ESM paths
                // use require as fallback for CommonJS installs
                pdfjsLib = await import(p).catch(() => null);
                if (!pdfjsLib) {
                    try {
                        // eslint-disable-next-line no-eval
                        pdfjsLib = require(p);
                    } catch (e) {
                        pdfjsLib = null;
                    }
                }
                if (pdfjsLib) break;
            } catch (e) {
                pdfjsLib = null;
            }
        }

        if (!pdfjsLib || !pdfjsLib.getDocument) {
            throw new Error("pdfjs-dist not found or incompatible. Install a compatible pdfjs-dist package.");
        }

        // Buffer → Uint8Array conversion
        const uint8Array = new Uint8Array(
            fileBuffer.buffer,
            fileBuffer.byteOffset,
            fileBuffer.byteLength
        );

        const loadingTask = pdfjsLib.getDocument({ data: uint8Array });
        const pdf = await loadingTask.promise;

        let extractedText = "";

        for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
            const page = await pdf.getPage(pageNum);
            const content = await page.getTextContent();

            const strings = content.items.map(item => item.str);
            extractedText += strings.join(" ");
        }

        return extractedText;
    } catch (error) {
        console.error("PDF Parsing Error:", error.message || error);
        throw error;
    }
}