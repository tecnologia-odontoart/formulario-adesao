"use client";

import { useCallback, useMemo, useRef, useState } from "react";

type ExtractResponse = Record<string, unknown> | null;

type DocType = "generic" | "adesao" | "nf" | "contrato";

const ACCEPTED_TYPES = [
  "application/pdf",
  "image/png",
  "image/jpeg",
];

const ACCEPTED_EXTENSIONS = [".pdf", ".png", ".jpg", ".jpeg"];

function getMaxUploadMb(): number {
  const raw = process.env.NEXT_PUBLIC_MAX_UPLOAD_MB;
  const parsed = raw ? Number(raw) : NaN;
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return 4;
  }
  return parsed;
}

function formatBytes(bytes: number): string {
  const mb = bytes / (1024 * 1024);
  return `${mb.toFixed(2)} MB`;
}

function JsonViewer({ value }: { value: ExtractResponse }) {
  if (!value) return null;
  return (
    <pre className="mt-6 w-full overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-4 text-left text-xs text-slate-800">
      {JSON.stringify(value, null, 2)}
    </pre>
  );
}

function UploadDropzone({
  onFileSelected,
  error,
  selectedFile,
}: {
  onFileSelected: (file: File | null) => void;
  error: string | null;
  selectedFile: File | null;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  const handleFiles = useCallback(
    (files: FileList | null) => {
      if (!files || files.length === 0) {
        onFileSelected(null);
        return;
      }
      onFileSelected(files[0]);
    },
    [onFileSelected]
  );

  return (
    <div className="w-full">
      <div
        className={`flex min-h-[140px] w-full flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-8 text-center transition-colors ${
          error
            ? "border-red-400 bg-red-50"
            : "border-slate-300 bg-white hover:border-slate-400"
        }`}
        onDragOver={(event) => {
          event.preventDefault();
        }}
        onDrop={(event) => {
          event.preventDefault();
          handleFiles(event.dataTransfer.files);
        }}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            inputRef.current?.click();
          }
        }}
      >
        <p className="text-sm font-medium text-slate-800">
          Arraste e solte o arquivo aqui ou clique para selecionar
        </p>
        <p className="mt-2 text-xs text-slate-500">
          Tipos aceitos: PDF, JPG, PNG
        </p>
        {selectedFile ? (
          <p className="mt-3 text-xs text-slate-700">
            Selecionado: {selectedFile.name} ({formatBytes(selectedFile.size)})
          </p>
        ) : null}
        <input
          ref={inputRef}
          type="file"
          className="hidden"
          accept={ACCEPTED_EXTENSIONS.join(",")}
          onChange={(event) => handleFiles(event.target.files)}
        />
      </div>
      {error ? <p className="mt-2 text-xs text-red-600">{error}</p> : null}
    </div>
  );
}

export default function UploadPage() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [docType, setDocType] = useState<DocType>("generic");
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ExtractResponse>(null);
  const [isLoading, setIsLoading] = useState(false);

  const maxUploadMb = useMemo(() => getMaxUploadMb(), []);
  const maxUploadBytes = maxUploadMb * 1024 * 1024;

  const validateFile = useCallback(
    (file: File | null) => {
      if (!file) {
        setError("Selecione um arquivo para continuar.");
        return false;
      }
      if (!ACCEPTED_TYPES.includes(file.type)) {
        setError("Formato inválido. Envie PDF, JPG ou PNG.");
        return false;
      }
      if (file.size > maxUploadBytes) {
        setError(
          `Arquivo acima do limite de ${maxUploadMb}MB (tamanho: ${formatBytes(
            file.size
          )}).`
        );
        return false;
      }
      setError(null);
      return true;
    },
    [maxUploadBytes, maxUploadMb]
  );

  const handleFileSelected = useCallback(
    (file: File | null) => {
      setSelectedFile(file);
      setResult(null);
      if (file) {
        validateFile(file);
      } else {
        setError(null);
      }
    },
    [validateFile]
  );

  const handleSubmit = async () => {
    setResult(null);
    if (!validateFile(selectedFile)) return;

    if (!selectedFile) return;

    const formData = new FormData();
    formData.append("file", selectedFile);
    formData.append("docType", docType);

    try {
      setIsLoading(true);
      const response = await fetch("/api/extract", {
        method: "POST",
        body: formData,
      });
      const json = await response.json();
      setResult(json);
      if (!response.ok) {
        setError("Falha ao processar o arquivo. Tente novamente.");
      }
    } catch {
      setError("Erro ao enviar o arquivo. Verifique sua conexão.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <main className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center px-6 py-16">
        <div className="w-full rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <h1 className="text-2xl font-semibold tracking-tight">
            Upload de Documento
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Faça upload de um PDF ou imagem para extração de dados.
          </p>

          <div className="mt-6 flex flex-col gap-5">
            <UploadDropzone
              onFileSelected={handleFileSelected}
              selectedFile={selectedFile}
              error={error}
            />

            <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
              Tipo de documento (opcional)
              <select
                value={docType}
                onChange={(event) =>
                  setDocType(event.target.value as DocType)
                }
                className="h-11 rounded-lg border border-slate-300 px-3 text-sm"
              >
                <option value="generic">Genérico</option>
                <option value="adesao">Adesão</option>
                <option value="nf">NF</option>
                <option value="contrato">Contrato</option>
              </select>
            </label>

            <button
              type="button"
              onClick={handleSubmit}
              disabled={isLoading}
              className="inline-flex h-11 items-center justify-center rounded-full bg-slate-900 px-6 text-sm font-medium text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
            >
              {isLoading ? "Extraindo..." : "Extrair"}
            </button>
          </div>

          <JsonViewer value={result} />
        </div>
      </main>
    </div>
  );
}
