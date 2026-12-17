export const MAX_IMAGE_FILE_MB = 10;

export function compressImageFile(
  file,
  { maxWidth = 1080, maxHeight = 1080, quality = 0.82 } = {}
) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type?.startsWith("image/")) {
      reject(new Error("Vui lòng chọn tệp hình ảnh hợp lệ (JPG, PNG, WebP, GIF)."));
      return;
    }

    if (file.size > MAX_IMAGE_FILE_MB * 1024 * 1024) {
      reject(new Error(`Ảnh quá lớn (tối đa ${MAX_IMAGE_FILE_MB}MB).`));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Không thể đọc tệp hình ảnh."));
    reader.onload = () => {
      const dataUrl = reader.result;
      if (typeof dataUrl !== "string") {
        reject(new Error("Dữ liệu ảnh không hợp lệ."));
        return;
      }

      const img = new Image();
      img.onerror = () => reject(new Error("Không thể xử lý hình ảnh này."));
      img.onload = () => {
        let { width, height } = img;
        const scale = Math.min(1, maxWidth / width, maxHeight / height);
        width = Math.max(1, Math.round(width * scale));
        height = Math.max(1, Math.round(height * scale));

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(dataUrl);
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        const outputType = file.type === "image/png" && file.size < 250 * 1024
          ? "image/png"
          : "image/jpeg";
        try {
          const compressed = canvas.toDataURL(outputType, quality);
          resolve(compressed);
        } catch {
          resolve(dataUrl);
        }
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}
