import { expect } from "chai";
import { network } from "hardhat";
import { sha256, toUtf8Bytes, ZeroHash } from "ethers";
import type { Abi_DocProof } from "../generated/abis/DocProof.js";
import { loadAndExecuteDeploymentsFromFiles } from "../rocketh/environment.js";

const { provider, networkHelpers, ethers } = await network.create();

const HASH = sha256(toUtf8Bytes("курсовая, версия 1"));
const OTHER_HASH = sha256(toUtf8Bytes("курсовая, версия 2"));
const TITLE = "Курсовая работа";

async function deployFixture() {
  const env = await loadAndExecuteDeploymentsFromFiles({ provider });
  const { address } = env.get<Abi_DocProof>("DocProof");
  const docProof = await ethers.getContractAt("DocProof", address);
  const [author, stranger] = await ethers.getSigners();
  return { docProof, author, stranger };
}

async function registeredFixture() {
  const context = await deployFixture();
  await context.docProof.registerDocument(HASH, TITLE);
  return context;
}

describe("DocProof", function () {
  describe("registerDocument", function () {
    it("сохраняет отпечаток, автора, название и время блока", async function () {
      const { docProof, author } = await networkHelpers.loadFixture(deployFixture);
      await docProof.registerDocument(HASH, TITLE);

      const [found, document] = await docProof.verifyDocument(HASH);
      expect(found).to.equal(true);
      expect(document.fileHash).to.equal(HASH);
      expect(document.author).to.equal(author.address);
      expect(document.title).to.equal(TITLE);
      expect(document.registeredAt).to.equal(await networkHelpers.time.latest());
      expect(document.revokedAt).to.equal(0);
    });

    it("генерирует событие DocumentRegistered", async function () {
      const { docProof, author } = await networkHelpers.loadFixture(deployFixture);
      const timestamp = (await networkHelpers.time.latest()) + 10;
      await networkHelpers.time.setNextBlockTimestamp(timestamp);

      await expect(docProof.registerDocument(HASH, TITLE))
        .to.emit(docProof, "DocumentRegistered")
        .withArgs(HASH, author.address, TITLE, timestamp);
    });

    it("отклоняет повторную регистрацию, в том числе другим адресом", async function () {
      const { docProof, author, stranger } = await networkHelpers.loadFixture(registeredFixture);
      await expect(docProof.connect(stranger).registerDocument(HASH, "Чужая")).to.be.revertedWith(
        "DocProof: already registered",
      );
      const [, document] = await docProof.verifyDocument(HASH);
      expect(document.author).to.equal(author.address);
    });

    it("отклоняет нулевой отпечаток", async function () {
      const { docProof } = await networkHelpers.loadFixture(deployFixture);
      await expect(docProof.registerDocument(ZeroHash, TITLE)).to.be.revertedWith("DocProof: empty hash");
    });

    it("отклоняет пустое название", async function () {
      const { docProof } = await networkHelpers.loadFixture(deployFixture);
      await expect(docProof.registerDocument(HASH, "")).to.be.revertedWith("DocProof: empty title");
    });

    it("принимает название в 120 байт и отклоняет в 121", async function () {
      const { docProof } = await networkHelpers.loadFixture(deployFixture);
      await expect(docProof.registerDocument(HASH, "a".repeat(121))).to.be.revertedWith("DocProof: title too long");
      await expect(docProof.registerDocument(HASH, "a".repeat(120))).to.emit(docProof, "DocumentRegistered");
    });
  });

  describe("revokeDocument", function () {
    it("автор отзывает запись, дата регистрации сохраняется", async function () {
      const { docProof, author } = await networkHelpers.loadFixture(registeredFixture);
      const [, before] = await docProof.verifyDocument(HASH);

      await expect(docProof.revokeDocument(HASH)).to.emit(docProof, "DocumentRevoked");

      const [found, after] = await docProof.verifyDocument(HASH);
      expect(found).to.equal(true);
      expect(after.author).to.equal(author.address);
      expect(after.registeredAt).to.equal(before.registeredAt);
      expect(after.revokedAt).to.equal(await networkHelpers.time.latest());
    });

    it("отклоняет отзыв чужой записи", async function () {
      const { docProof, stranger } = await networkHelpers.loadFixture(registeredFixture);
      await expect(docProof.connect(stranger).revokeDocument(HASH)).to.be.revertedWith(
        "DocProof: caller is not the author",
      );
    });

    it("отклоняет отзыв несуществующей записи", async function () {
      const { docProof } = await networkHelpers.loadFixture(registeredFixture);
      await expect(docProof.revokeDocument(OTHER_HASH)).to.be.revertedWith("DocProof: document not found");
    });

    it("отклоняет повторный отзыв и повторную регистрацию отозванного", async function () {
      const { docProof } = await networkHelpers.loadFixture(registeredFixture);
      await docProof.revokeDocument(HASH);
      await expect(docProof.revokeDocument(HASH)).to.be.revertedWith("DocProof: already revoked");
      await expect(docProof.registerDocument(HASH, TITLE)).to.be.revertedWith("DocProof: already registered");
    });
  });

  describe("чтение", function () {
    it("verifyDocument сообщает, что запись не найдена", async function () {
      const { docProof } = await networkHelpers.loadFixture(registeredFixture);
      const [found] = await docProof.verifyDocument(OTHER_HASH);
      expect(found).to.equal(false);
    });

    it("getDocuments листает реестр от новых записей к старым", async function () {
      const { docProof } = await networkHelpers.loadFixture(deployFixture);
      for (const name of ["первый", "второй", "третий"]) {
        await docProof.registerDocument(sha256(toUtf8Bytes(name)), name);
      }
      const [first, total] = await docProof.getDocuments(0, 2);
      expect(total).to.equal(3);
      expect(first.map(document => document.title)).to.deep.equal(["третий", "второй"]);

      const [second] = await docProof.getDocuments(2, 2);
      expect(second.map(document => document.title)).to.deep.equal(["первый"]);

      const [empty] = await docProof.getDocuments(3, 2);
      expect(empty.length).to.equal(0);
    });

    it("getDocuments отклоняет недопустимый размер страницы", async function () {
      const { docProof } = await networkHelpers.loadFixture(deployFixture);
      await expect(docProof.getDocuments(0, 0)).to.be.revertedWith("DocProof: bad limit");
      await expect(docProof.getDocuments(0, 51)).to.be.revertedWith("DocProof: bad limit");
    });
  });
});
