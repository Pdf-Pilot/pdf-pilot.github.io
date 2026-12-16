import { FileDropzone } from '../../components/FileDropzone';
import { ThumbnailGrid } from '../../components/ThumbnailGrid';
import { usePdfFile } from '../../hooks/usePdfFile';

export default function PageThumbnailsTool() {
  const { loaded, loading, loadError, loadFile, reset } =
    usePdfFile('page-thumbnails');

  return (
    <div className="space-y-6">
      <FileDropzone
        selectedFiles={loaded ? [loaded.file] : []}
        onFiles={(files) => void loadFile(files[0])}
        disabled={loading}
      />

      {loadError && (
        <div className="rounded-xl bg-rose-50 p-4 text-sm text-rose-800">
          {loadError}
        </div>
      )}

      {loaded && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold">
              {loaded.file.name} — {loaded.pageCount} pages
            </span>
            <button
              type="button"
              onClick={reset}
              className="text-xs text-slate-500 hover:text-rose-600"
            >
              Change file
            </button>
          </div>
          <ThumbnailGrid fileBytes={loaded.bytes} />
        </div>
      )}
    </div>
  );
}
