import React from "react";
import Link from "next/link";
import { hardhat } from "viem/chains";
import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import { SwitchTheme } from "~~/components/SwitchTheme";
import { Faucet } from "~~/components/scaffold-eth";
import { useTargetNetwork } from "~~/hooks/scaffold-eth/useTargetNetwork";

/**
 * Site footer
 */
export const Footer = () => {
  const { targetNetwork } = useTargetNetwork();
  const isLocalNetwork = targetNetwork.id === hardhat.id;

  return (
    <div className="min-h-0 py-5 px-1">
      <div>
        <div className="flex flex-wrap justify-between items-center gap-3 w-full p-4">
          <div className="flex flex-col md:flex-row gap-2">
            {isLocalNetwork && (
              <>
                <Faucet />
                <Link href="/blockexplorer" passHref className="btn btn-primary btn-sm font-normal gap-1">
                  <MagnifyingGlassIcon className="h-4 w-4" />
                  <span>Обозреватель блоков</span>
                </Link>
              </>
            )}
          </div>
          <SwitchTheme className={`${isLocalNetwork ? "self-end md:self-auto" : ""}`} />
        </div>
      </div>
      <p className="text-center text-sm opacity-70">
        DocProof. Итоговый проект по дисциплине «Основы технологии блокчейн»
      </p>
    </div>
  );
};
