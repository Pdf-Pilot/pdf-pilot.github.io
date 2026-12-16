import { PdfToImagesTool } from './PdfToImagesTool';

export default function PdfToImagesZipTool() {
  return (
    <PdfToImagesTool
      toolId="pdf-to-images-zip"
      defaultFormat="png"
      forceZip
    />
  );
}
