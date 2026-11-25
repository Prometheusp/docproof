"use client";

import { useState } from "react";
import type { NextPage } from "next";
import { DocumentCard } from "~~/components/docproof/DocumentCard";
import { FilePicker } from "~~/components/docproof/FilePicker";
import { useScaffoldReadContract } from "~~/hooks/scaffold-eth";
import { isFileHash } from "~~/utils/docproof";

const Verify: NextPage = () => {
  const [input, setInput] = useState("");
  const value = input.trim();
  const hash = isFileHash(value) ? value : undefined;

  const { data, isLoading, error } = useScaffoldReadContract({
    contractName: "DocProof",
    functionName: "verifyDocument",
    args: [hash],
    query: { enabled: Boolean(hash) },
  });

  const [found, document] = data ?? [];

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-10 flex flex-col gap-5">
      <div>
        <h1 className="text-3xl font-bold">Проверка файла</h1>
        <p className="my-0 opacity-80">Кошелёк не нужен. Даже один изменённый байт даст другой отпечаток.</p>
      </div>

      <FilePicker onHashed={file => setInput(file?.hash ?? "")} />

      <label className="flex flex-col gap-1">
        <span className="font-semibold">Или вставьте отпечаток</span>
        <input
          className="input w-full font-mono"
          placeholder="0x…"
          value={input}
          onChange={event => setInput(event.target.value)}
        />
        {value && !hash && <span className="text-sm text-error">Нужна строка 0x и 64 шестнадцатеричные цифры</span>}
      </label>

      {isLoading && <span className="loading loading-spinner self-center" />}
      {hash && error && (
        <div role="alert" className="alert alert-error">
          Не удалось прочитать контракт. Проверьте, что сеть запущена.
        </div>
      )}
      {hash && found === false && (
        <div role="status" className="alert alert-warning">
          <span>
            <b>Не найден.</b> Этот файл не зарегистрирован или был изменён после регистрации.
          </span>
        </div>
      )}
      {hash && found && document && (
        <>
          <div role="status" className={`alert ${document.revokedAt > 0n ? "alert-error" : "alert-success"}`}>
            <span>
              {document.revokedAt > 0n ? (
                <>
                  <b>Отозван.</b> Файл есть в реестре, но автор отозвал запись.
                </>
              ) : (
                <>
                  <b>Подтверждён.</b> Файл побайтно совпадает с зарегистрированным.
                </>
              )}
            </span>
          </div>
          <DocumentCard document={document} />
        </>
      )}
    </div>
  );
};

export default Verify;
