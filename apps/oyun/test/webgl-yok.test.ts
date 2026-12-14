// @vitest-environment happy-dom
import { describe, expect, it } from "vitest";
import { webglVarMi, webglYokEkrani } from "../src/arayuz/webgl-yok";

describe("3B çizim kapalıyken oyun", () => {
  it("WebGL bağlamı açılamayınca bunu fark eder", () => {
    expect(webglVarMi()).toBe(false);
  });

  it("boş ekran yerine açıklayıcı kart ve platforma dönüş bağlantısı gösterir", () => {
    const kok = document.createElement("div");
    kok.append(document.createElement("canvas"));
    webglYokEkrani(kok);
    expect(kok.querySelector("canvas")).toBeNull();
    expect(kok.querySelector("[role=alert] h1")?.textContent).toBe("Oyun bu tarayıcıda açılamadı");
    expect(kok.querySelector<HTMLAnchorElement>(".webgl-yok__geri")?.getAttribute("href")).toBe("../");
    expect(document.body.classList.contains("webgl-yok-govde")).toBe(true);
  });
});
