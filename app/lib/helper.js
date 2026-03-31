// app/lib/helper.js

export function entriesToMarkdown(entries, type) {
  if (!entries?.length) return "";

  return (
    `## ${type.toUpperCase()}\n\n` +
    entries
      .map((entry) => {
        const dateRange = entry.current
          ? `${entry.startDate} - Present`
          : `${entry.startDate} - ${entry.endDate}`;

        // Description ko bullets mein convert karna
        const bulletPoints = entry.description
          ? entry.description
              .split("\n")
              .filter((line) => line.trim() !== "")
              .map((line) => `- ${line.trim()}`)
              .join("\n")
          : "";

        // FINALRESUME.pdf format: 
        // Organisation Name (Bold)
        // Date and Location (Italics)
        // Bullet points
        return `### ${entry.organization.toUpperCase()}\n*${dateRange}*\n\n${bulletPoints}`;
      })
      .join("\n\n")
  );
}