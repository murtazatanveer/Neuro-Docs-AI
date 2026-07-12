export function getFileTypeLabel(type) {
  const labels = {
    pdf: "PDF Document",
    docx: "Word Document",
    txt: "Text File",
    url: "Website",
    youtube: "YouTube Video",
  };

  return labels[type] ?? "File";
}
