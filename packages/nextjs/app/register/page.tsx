"use client";

import { type SyntheticEvent, useState } from "react";
import type { NextPage } from "next";
import { useAccount } from "wagmi";
import { FilePicker, type HashedFile } from "~~/components/docproof/FilePicker";
import { HashGlyph } from "~~/components/docproof/HashGlyph";
import { TxStatus } from "~~/components/docproof/TxStatus";
import { RainbowKitCustomConnectButton } from "~~/components/scaffold-eth";
import { useDocProofTx } from "~~/hooks/useDocProofTx";
import { MAX_TITLE_BYTES, byteLength } from "~~/utils/docproof";

const Register: NextPage = () => {
  const [file, setFile] = useState<HashedFile>();
  const [title, setTitle] = useState("");
  const { isConnected } = useAccount();
  const { state, isBusy, register, reset } = useDocProofTx();

  const trimmedTitle = title.trim();
  const titleBytes = byteLength(trimmedTitle);
  const isTitleValid = titleBytes > 0 && titleBytes <= MAX_TITLE_BYTES;

  const handleSubmit = async (event: SyntheticEvent) => {
    event.preventDefault();
    if (file && isTitleValid) await register(file.hash, trimmedTitle);
  };

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-10">
      <h1 className="text-3xl font-bold">Регистрация файла</h1>
      <p className="mt-0 opacity-80">
        Контракт сохранит отпечаток SHA-256, ваш адрес и время блока. Название будет видно всем.
      </p>

      <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
        <FilePicker
          disabled={isBusy}
          onHashed={hashed => {
            setFile(hashed);
            reset();
          }}
        />

        {file && (
          <div className="flex items-center gap-4 border border-base-300 bg-base-100 p-4">
            <HashGlyph hash={file.hash} size={88} />
            <div className="min-w-0">
              <p className="my-0 text-sm font-semibold">Отпечаток SHA-256</p>
              <p className="my-0 font-mono text-sm break-all">{file.hash}</p>
            </div>
          </div>
        )}

        <label className="flex flex-col gap-1">
          <span className="font-semibold">Название документа</span>
          <input
            className="input w-full"
            placeholder="Например, курсовая работа по базам данных"
            value={title}
            disabled={isBusy}
            onChange={event => setTitle(event.target.value)}
          />
          <span className={`text-sm ${titleBytes > MAX_TITLE_BYTES ? "text-error" : "opacity-70"}`}>
            {titleBytes} из {MAX_TITLE_BYTES} байт (русская буква занимает 2)
          </span>
        </label>

        {isConnected ? (
          <button className="btn btn-primary" disabled={!file || !isTitleValid || isBusy || state.stage === "success"}>
            {isBusy && <span className="loading loading-spinner loading-sm" />}
            Записать в блокчейн
          </button>
        ) : (
          <div className="flex flex-wrap items-center gap-3">
            <RainbowKitCustomConnectButton />
            <span className="text-sm">Подключите MetaMask, чтобы подписать транзакцию</span>
          </div>
        )}

        <TxStatus state={state} />
      </form>
    </div>
  );
};

export default Register;
