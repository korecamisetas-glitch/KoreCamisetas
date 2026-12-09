// TODO: completá con los datos de tu cuenta de Cloudinary.
// Cloud name: está en el dashboard de cloudinary.com, arriba a la izquierda.
// Upload preset: Settings (⚙) → Upload → "Upload presets" → creá uno con
//   Signing Mode = "Unsigned" y pegá acá su nombre.
const CLOUDINARY_CLOUD_NAME = "pjk7xabw";
const CLOUDINARY_UPLOAD_PRESET = "kore_camisetas";

function nextProductId() {
  const numbers = PRODUCTS
    .map((p) => Number(String(p.id).replace(/^p/, "")))
    .filter((n) => !Number.isNaN(n));
  const max = numbers.length ? Math.max(...numbers) : 0;
  return `p${max + 1}`;
}

async function uploadToCloudinary(file) {
  if (CLOUDINARY_CLOUD_NAME === "TU_CLOUD_NAME" || CLOUDINARY_UPLOAD_PRESET === "TU_UPLOAD_PRESET") {
    throw new Error("Falta configurar CLOUDINARY_CLOUD_NAME / CLOUDINARY_UPLOAD_PRESET en js/admin.js");
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);

  const response = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const detail = await response.json().catch(() => null);
    throw new Error(detail?.error?.message || `Cloudinary respondió ${response.status}`);
  }

  const data = await response.json();
  return data.secure_url;
}

function buildProductSnippet({ id, name, price, imageUrls, sizes, badge }) {
  const escapedName = name.replace(/"/g, '\\"');
  const parts = [
    `id: "${id}"`,
    `name: "${escapedName}"`,
    `price: ${price}`,
    `images: [${imageUrls.map((u) => `"${u}"`).join(", ")}]`,
    `sizes: [${sizes.map((s) => `"${s}"`).join(", ")}]`,
  ];
  if (badge) parts.push(`badge: "${badge}"`);
  return `  { ${parts.join(", ")} },`;
}

function showError(message) {
  const el = document.getElementById("formError");
  el.textContent = message;
  el.hidden = false;
}

function clearError() {
  document.getElementById("formError").hidden = true;
}

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("productForm");
  const imageInput = document.getElementById("fieldImage");
  const imagePreviewList = document.getElementById("imagePreviewList");
  const submitBtn = document.getElementById("submitBtn");
  const resultBox = document.getElementById("resultBox");
  const codeOutput = document.getElementById("codeOutput");
  const copyBtn = document.getElementById("copyBtn");

  imageInput.addEventListener("change", () => {
    const files = Array.from(imageInput.files);
    imagePreviewList.innerHTML = files
      .map((file) => `<img class="image-preview" src="${URL.createObjectURL(file)}" alt="Vista previa" />`)
      .join("");
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearError();
    resultBox.hidden = true;

    const files = Array.from(imageInput.files);
    const name = document.getElementById("fieldName").value.trim();
    const price = Number(document.getElementById("fieldPrice").value);
    const sizes = Array.from(document.querySelectorAll(".checkbox-chip input:checked")).map((i) => i.value);
    const badge = document.getElementById("fieldBadge").value;

    if (files.length === 0 || !name || !price || sizes.length === 0) {
      showError("Completá al menos una foto, nombre, precio y un talle.");
      return;
    }

    submitBtn.disabled = true;

    try {
      const imageUrls = [];
      for (let i = 0; i < files.length; i++) {
        submitBtn.textContent = files.length > 1 ? `Subiendo foto ${i + 1} de ${files.length}...` : "Subiendo foto...";
        imageUrls.push(await uploadToCloudinary(files[i]));
      }

      const id = nextProductId();
      const snippet = buildProductSnippet({ id, name, price, imageUrls, sizes, badge });

      codeOutput.textContent = snippet;
      resultBox.hidden = false;
      form.reset();
      imagePreviewList.innerHTML = "";
    } catch (err) {
      showError(err.message || "No se pudo subir alguna foto. Revisá tu conexión e intentá de nuevo.");
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Subir fotos y generar código";
    }
  });

  copyBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(codeOutput.textContent);
      copyBtn.textContent = "¡Copiado!";
      setTimeout(() => { copyBtn.textContent = "Copiar código"; }, 1500);
    } catch {
      showError("No se pudo copiar automáticamente, seleccioná el texto a mano.");
    }
  });
});
