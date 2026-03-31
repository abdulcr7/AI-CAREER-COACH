"use client";

import React, { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { Button } from "@/components/ui/button";
import { Download, Edit, Eye } from "lucide-react";

// ✅ Fix for Next.js SSR
const MDEditor = dynamic(() => import("@uiw/react-md-editor"), {
  ssr: false,
});

const CoverLetterPreview = ({ content }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [text, setText] = useState(content || "");
  const [isDownloading, setIsDownloading] = useState(false); // ✅ Toggle for PDF mode

  // ✅ Sync text when new content is generated
  useEffect(() => {
    if (content) {
      setText(content);
    }
  }, [content]);

  // ✅ Handing the PDF Download
  const handleDownload = async () => {
    setIsDownloading(true); // Temporarily switch to "White Mode" for PDF

    const html2pdf = (await import("html2pdf.js")).default;
    const element = document.getElementById("cover-letter");
    
    const opt = {
      margin: [0.75, 0.75, 0.75, 0.75],
      filename: "cover-letter.pdf",
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true, scrollY: 0, windowHeight: element.scrollHeight}, 
      jsPDF: { unit: "in", format: "letter", orientation: "portrait" },
    };

    // Wait a tiny bit for the UI to turn white, then capture
    setTimeout(() => {
      html2pdf().set(opt).from(element).save().then(() => {
        setIsDownloading(false); // Switch back to Dark Mode after saving
      });
    }, 500);
  };

  return (
    <div className="py-4">
      {/* Action Buttons */}
      <div className="flex justify-end gap-3 mb-4">
        <Button onClick={() => setIsEditing(!isEditing)} variant="outline">
          {isEditing ? (
            <>
              <Eye className="w-4 h-4 mr-2" /> Preview
            </>
          ) : (
            <>
              <Edit className="w-4 h-4 mr-2" /> Edit
            </>
          )}
        </Button>

        <Button onClick={handleDownload} disabled={isDownloading}>
          <Download className="w-4 h-4 mr-2" />
          {isDownloading ? "Preparing PDF..." : "Download"}
        </Button>
      </div>

      {/* The Letter Content */}
      <div 
        id="cover-letter" 
        className={isDownloading ? "pdf-mode" : "preview-mode"}
      >
        <MDEditor
          value={text}
          onChange={(value) => setText(value || "")}
          preview={isEditing ? "edit" : "preview"}
          height={800}
          hideToolbar={!isEditing} // Hides formatting icons in preview
          visibleDragbar={false}
        />
      </div>
      
      {/* ✅ Critical CSS for both modes */}
      <style jsx global>{`
        /* Default Dark/Black Styles for the Editor */
        .preview-mode .wmde-markdown {
          background-color: transparent !important; 
        }

        /* White Background Styles ONLY for PDF Download */
        .pdf-mode .wmde-markdown {
          background-color: white !important;
          color: black !important;
          padding: 40px !important;
          font-family: 'Times New Roman', serif !important;
          line-height: 1.6 !important;
        }

        /* Ensure links aren't blue in the PDF */
        .pdf-mode a {
          color: black !important;
          text-decoration: none !important;
        }
      `}</style>
    </div>
  );
};

export default CoverLetterPreview;