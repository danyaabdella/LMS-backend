import mammoth from 'mammoth';
import pdfParse from 'pdf-parse';
import { ParsedMCQ } from '../types';

/**
 * Parse Word document (.docx) file
 */
async function parseDocx(buffer: Buffer): Promise<string> {
  const result = await mammoth.extractRawText({ buffer });
  return result.value;
}

/**
 * Parse PDF file
 */
async function parsePdf(buffer: Buffer): Promise<string> {
  const data = await pdfParse(buffer);
  return data.text;
}

/**
 * Parse text content into MCQ format
 */
function parseMCQContent(content: string): ParsedMCQ {
  const lines = content.split('\n').map(line => line.trim()).filter(line => line.length > 0);
  const questions: ParsedMCQ['questions'] = [];
  let currentQuestion: {
    question: string;
    options: string[];
    correctAnswer: number;
  } | null = null;
  let questionTextLines: string[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    
    // Match question patterns like "Q1:", "Question 1:", "1.", etc.
    const questionPattern = /^(Q\d+:|Question\s+\d+:|^\d+\.\s)/i;
    if (questionPattern.test(line)) {
      // Save previous question if exists
      if (currentQuestion) {
        // Combine question text lines
        currentQuestion.question = questionTextLines.join(' ').trim();
        
        if (currentQuestion.options.length >= 2) {
          questions.push(currentQuestion);
        }
      }
      
      // Start new question - remove question prefix
      const questionText = line.replace(/^(Q\d+:|Question\s+\d+:|^\d+\.\s)/i, '').trim();
      
      currentQuestion = {
        question: questionText,
        options: [],
        correctAnswer: -1, // -1 means not set yet
      };
      questionTextLines = questionText ? [questionText] : [];
    }
    // Match options like "A) Option text", "a) Option text", "A.", "a.", etc.
    else if (/^[A-Da-d][\)\.]\s+/.test(line)) {
      if (!currentQuestion) {
        // If we encounter an option without a question, skip it
        continue;
      }

      const optionText = line.replace(/^[A-Da-d][\)\.]\s+/, '').trim();
      const isCorrect = line.includes('*') || 
                       /\(correct\)|\[correct\]|correct/gi.test(line) ||
                       line.toLowerCase().includes('correct answer');

      // Clean option text (remove markers)
      const cleanOptionText = optionText
        .replace(/\*+/g, '')
        .replace(/\(correct\)|\[correct\]/gi, '')
        .replace(/\bcorrect\b/gi, '')
        .trim();

      if (cleanOptionText.length > 0) {
        if (isCorrect) {
          if (currentQuestion.correctAnswer === -1) {
            currentQuestion.correctAnswer = currentQuestion.options.length;
          }
        }
        currentQuestion.options.push(cleanOptionText);
      }
    }
    // If line doesn't match question or option pattern, it might be continuation of question text
    else if (currentQuestion && currentQuestion.options.length === 0) {
      // This is likely a continuation of the question text
      questionTextLines.push(line);
      currentQuestion.question = questionTextLines.join(' ').trim();
    }
  }

  // Add last question
  if (currentQuestion) {
    if (currentQuestion.options.length >= 2) {
      // If correct answer wasn't set, default to first option (index 0)
      if (currentQuestion.correctAnswer === -1) {
        currentQuestion.correctAnswer = 0;
      }
      questions.push(currentQuestion);
    }
  }

  return { questions };
}

/**
 * Main parser function that handles different file types
 */
export async function parseMCQFile(file: Express.Multer.File): Promise<ParsedMCQ> {
  const buffer = file.buffer;
  const mimetype = file.mimetype;
  let content: string;

  try {
    if (mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || 
        mimetype === 'application/msword') {
      // Word document
      content = await parseDocx(buffer);
    } else if (mimetype === 'application/pdf') {
      // PDF document
      content = await parsePdf(buffer);
    } else if (mimetype === 'text/plain') {
      // Plain text
      content = buffer.toString('utf-8');
    } else {
      throw new Error(`Unsupported file type: ${mimetype}`);
    }

    return parseMCQContent(content);
  } catch (error) {
    console.error('File parsing error:', error);
    throw new Error(`Failed to parse file: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Validate parsed MCQ data
 */
export function validateMCQ(mcq: ParsedMCQ): boolean {
  if (!mcq.questions || mcq.questions.length === 0) {
    return false;
  }

  return mcq.questions.every(q => 
    q.question &&
    q.question.trim().length > 0 &&
    q.options.length >= 2 &&
    q.correctAnswer >= 0 &&
    q.correctAnswer < q.options.length &&
    q.options.every(opt => opt.trim().length > 0) // All options must have text
  );
}


