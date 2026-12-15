// foto-visualizacao.js — família (3) foto/visualização/aquisição.
// Representa a FUNÇÃO de PhotoBase, ImagingDevices, ImagingEngine, PhotoAcq e
// PhotoViewer: importar imagem local (File API), metadados básicos e viewer.
// Sem upload: o arquivo nunca sai do dispositivo por este adaptador.

import { globalEnv, isFn, ok, fail, fileExtension, baseName } from "./core.js";

export const FAMILY = Object.freeze({
  id: "foto-visualizacao",
  titulo: "Foto/visualização/aquisição → File API + viewer local",
  exemplosOriginais: ["PhotoBase", "ImagingDevices", "ImagingEngine", "PhotoAcq", "PhotoViewer"],
  capacidades: [
    "metadados básicos de arquivo de imagem (nome, tamanho, tipo, extensão)",
    "importação local via File API, sem upload",
    "URL de objeto local revogável para exibição",
    "dimensões via createImageBitmap/Image quando disponível",
    "viewer mínimo em elemento DOM quando há documento",
  ],
  limites: [
    "não acessa câmera/scanner como o PhotoAcq nativo; aquisição é por arquivo escolhido pelo usuário (ou família de mídia)",
    "metadados são os do File; EXIF completo não é lido",
    "formatos que o navegador não decodifica não são exibidos",
  ],
});

export const IMAGE_EXTENSIONS = Object.freeze([
  "png", "jpg", "jpeg", "gif", "webp", "avif", "bmp", "svg", "ico",
]);

export function formatBytes(bytes) {
  const n = Number(bytes);
  if (!Number.isFinite(n) || n < 0) return "desconhecido";
  if (n < 1024) return `${Math.round(n)} B`;
  const units = ["KB", "MB", "GB"];
  let value = n / 1024;
  let unit = units[0];
  for (let i = 1; i < units.length && value >= 1024; i += 1) {
    value /= 1024;
    unit = units[i];
  }
  return `${value.toFixed(value >= 100 ? 0 : 1)} ${unit}`;
}

// Lógica pura sobre um objeto tipo File ({name,size,type,lastModified}).
export function parseImageFileMeta(file) {
  if (!file || typeof file !== "object" || typeof file.name !== "string" || file.name === "") {
    return fail("arquivo-invalido");
  }
  const extension = fileExtension(file.name);
  const type = typeof file.type === "string" ? file.type : "";
  const isImage = type.startsWith("image/") || IMAGE_EXTENSIONS.includes(extension);
  return ok({
    name: baseName(file.name),
    extension,
    type: type || null,
    sizeBytes: Number.isFinite(file.size) ? file.size : null,
    sizeLabel: formatBytes(file.size),
    lastModified: Number.isFinite(file.lastModified) ? file.lastModified : null,
    isImage,
    // Dimensões só existem depois de decodificar; não inventamos.
    width: null,
    height: null,
  });
}

export function createPhotoAdapter(env = globalEnv()) {
  const objectUrls = new Set();
  const urlApi = env.URL || null;

  return {
    family: FAMILY.id,
    capabilities: () => ({
      fileApi: isFn(env.File) || isFn(env.Blob),
      objectUrl: Boolean(urlApi && isFn(urlApi.createObjectURL)),
      createImageBitmap: isFn(env.createImageBitmap),
      imageElement: isFn(env.Image),
      dom: Boolean(env.document && isFn(env.document.createElement)),
      upload: false,
    }),

    parseImageFileMeta,

    // Importa localmente: metadados + URL de objeto (se houver). Sem upload.
    importLocalFiles(fileList) {
      const files = Array.from(fileList || []);
      if (files.length === 0) return fail("nenhum-arquivo", { items: [] });
      const items = files.map((file) => {
        const meta = parseImageFileMeta(file);
        if (!meta.ok) return meta;
        let objectUrl = null;
        if (meta.isImage && urlApi && isFn(urlApi.createObjectURL)) {
          try {
            objectUrl = urlApi.createObjectURL(file);
            objectUrls.add(objectUrl);
          } catch {
            objectUrl = null;
          }
        }
        return { ...meta, objectUrl };
      });
      return ok({ items, imported: items.filter((i) => i.ok).length });
    },

    async readDimensions(file) {
      if (isFn(env.createImageBitmap)) {
        try {
          const bitmap = await env.createImageBitmap(file);
          const dims = { width: bitmap.width, height: bitmap.height };
          if (isFn(bitmap.close)) bitmap.close();
          return ok(dims);
        } catch {
          return fail("nao-decodificou");
        }
      }
      return fail("createimagebitmap-ausente");
    },

    // Viewer mínimo: <figure><img><figcaption>. Sem DOM, falha honesta.
    renderViewer(container, item) {
      const doc = env.document;
      if (!container || !doc || !isFn(doc.createElement)) return fail("dom-ausente");
      if (!item || !item.objectUrl) return fail("sem-url-local");
      const figure = doc.createElement("figure");
      const img = doc.createElement("img");
      img.src = item.objectUrl;
      img.alt = item.name || "imagem importada";
      img.style.maxWidth = "100%";
      const caption = doc.createElement("figcaption");
      caption.textContent = `${item.name} · ${item.sizeLabel}`;
      figure.appendChild(img);
      figure.appendChild(caption);
      container.appendChild(figure);
      return ok({ rendered: true });
    },

    revokeAll() {
      let revoked = 0;
      if (urlApi && isFn(urlApi.revokeObjectURL)) {
        for (const url of objectUrls) { urlApi.revokeObjectURL(url); revoked += 1; }
      }
      objectUrls.clear();
      return ok({ revoked });
    },
  };
}

export default { FAMILY, IMAGE_EXTENSIONS, formatBytes, parseImageFileMeta, createPhotoAdapter };
