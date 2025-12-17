// src/components/common/ImagePreview.jsx
import React, { useEffect, useState } from "react";

export default function ImagePreview({ file }) {
  const [preview, setPreview] = useState(null);

  useEffect(() => {
    if (!file) {
      setPreview(null);
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => setPreview(reader.result);
    reader.readAsDataURL(file);
  }, [file]);

  if (!preview) return null;

  return <img src={preview} alt="preview" style={{ maxWidth: 150 }} className="img-thumbnail mt-2" />;
}
