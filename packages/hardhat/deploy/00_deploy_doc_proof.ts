import { deployScript, artifacts } from "../rocketh/deploy.js";

export default deployScript(
  async env => {
    const { deployer } = env.namedAccounts;

    const docProof = await env.deploy("DocProof", {
      account: deployer,
      artifact: artifacts.DocProof,
      args: [],
    });

    console.log("DocProof deployed at:", docProof.address);
  },
  { tags: ["DocProof"] },
);
