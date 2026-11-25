"use client";

import { useState } from "react";
import Link from "next/link";
import type { NextPage } from "next";
import { DocumentCard } from "~~/components/docproof/DocumentCard";
import { TxStatus } from "~~/components/docproof/TxStatus";
import { useScaffoldReadContract } from "~~/hooks/scaffold-eth";
import { useDocProofTx } from "~~/hooks/useDocProofTx";

const PAGE_SIZE = 10;

const Registry: NextPage = () => {
  const [page, setPage] = useState(0);
  const { state, isBusy, revoke } = useDocProofTx();
  const { data, isLoading, error } = useScaffoldReadContract({
    contractName: "DocProof",
    functionName: "getDocuments",
    args: [BigInt(page * PAGE_SIZE), BigInt(PAGE_SIZE)],
  });

  const documents = data?.[0] ?? [];
  const total = Number(data?.[1] ?? 0n);
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-10 flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Реестр документов</h1>
          <p className="my-0 opacity-80">Отпечатки файлов, записанные в блокчейн. Новые записи сверху.</p>
        </div>
        <Link href="/register" className="btn btn-primary">
          Зарегистрировать файл
        </Link>
      </div>

      <TxStatus state={state} />

      {data && <p className="my-0 text-sm opacity-70">Всего записей: {total}</p>}
      {isLoading && <span className="loading loading-spinner self-center" />}
      {!isLoading && !data && (
        <div role="alert" className="alert alert-error">
          {error
            ? "Не удалось прочитать контракт. Проверьте, что сеть запущена."
            : "Контракт не найден. Запустите сеть и выполните yarn deploy."}
        </div>
      )}
      {data && total === 0 && (
        <p className="my-0 border border-base-300 bg-base-100 p-8 text-center">
          Реестр пуст. Зарегистрируйте первый файл.
        </p>
      )}

      {documents.map(document => (
        <DocumentCard
          key={document.fileHash}
          document={document}
          isBusy={isBusy}
          onRevoke={() => revoke(document.fileHash)}
        />
      ))}

      {pageCount > 1 && (
        <div className="flex items-center justify-center gap-4">
          <button className="btn btn-sm" disabled={page === 0} onClick={() => setPage(page - 1)}>
            Новее
          </button>
          <span className="text-sm">
            {page + 1} из {pageCount}
          </span>
          <button className="btn btn-sm" disabled={page + 1 >= pageCount} onClick={() => setPage(page + 1)}>
            Старее
          </button>
        </div>
      )}
    </div>
  );
};

export default Registry;
