"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import { Button } from "@/components/ui/button";
import { Download, Edit } from "lucide-react";

// ✅ Fix for Next.js SSR
const MDEditor = dynamic(() => import("@uiw/react-md-editor"), {
  ssr: false,
});

const CoverLetterPreview = ({ content }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [text, setText] = useState(content || "");

  // ✅ Dynamic import for html2pdf (fix crash)
  const handleDownload = async () => {
    const html2pdf = (await import("html2pdf.js")).default;

    const element = document.getElementById("cover-letter");
    html2pdf().from(element).save("cover-letter.pdf");
  };

  return (
    <div className="py-4">

      {/* Buttons */}
      <div className="flex justify-end gap-3 mb-4">
        <Button onClick={() => setIsEditing(!isEditing)} variant="outline">
          <Edit className="w-4 h-4 mr-2" />
          {isEditing ? "Preview" : "Edit"}
        </Button>

        <Button onClick={handleDownload}>
          <Download className="w-4 h-4 mr-2" />
          Download
        </Button>
      </div>

      {/* Editor */}
      <div id="cover-letter">
        <MDEditor
          value={text}
          onChange={(value) => setText(value || "")}
          preview={isEditing ? "edit" : "preview"}
          height={700}
        />
      </div>

    </div>
  );
};

export default CoverLetterPreview;