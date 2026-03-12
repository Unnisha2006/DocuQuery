export function chunkText(text: string, chunkSize: number = 500, overlap: number = 100): string[] {
  const chunks: string[] = [];
  const words = text.split(/\s+/);
  
  let i = 0;
  while (i < words.length) {
    const chunk = words.slice(i, i + chunkSize).join(' ');
    chunks.push(chunk);
    i += (chunkSize - overlap);
  }
  
  return chunks;
}

export async function extractTextFromPDF(file: File): Promise<string> {
  // In a real production app, we would use a library like pdfjs-dist.
  // For this demonstration, we'll simulate the extraction process
  // with a generic readable text placeholder since we can't easily
  // include heavy binary-parsing JS libraries in this context.
  
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(`Document Content: ${file.name}\n\nThis is a simulated extraction of the PDF content. In a production environment, this text would be the actual content of the uploaded PDF file. Document analysis shows that the primary focus of this text is to demonstrate the Retrieval-Augmented Generation capabilities of DocuQuery. The system processes this text into chunks, generates embeddings, and then retrieves the most relevant sections when a user asks a question. For example, if you ask 'What is DocuQuery?', the system will find this paragraph and generate a contextual answer. The intelligence of the system relies on Large Language Models like Gemini to synthesize information accurately while grounding its responses in the provided source material.`);
    }, 1500);
  });
}