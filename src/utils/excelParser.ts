import * as XLSX from 'xlsx';
import { GeneratedProblem, PresentationData } from '../types';

export interface ParsedProblem {
  title: string;
  content: string;
  difficulty: number;
  techniqueUsed: string;
  solution: string;
  teacherNotes: string;
  hint?: string;
  remarks?: string;
  practiceContent?: string;
  practiceAnswer?: string;
  coreKnowledge?: string;
  warmUp?: string;
}

export const parseExcelFile = async (file: File): Promise<ParsedProblem[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][];
        
        const problems = parseSheetData(jsonData);
        resolve(problems);
      } catch (error) {
        reject(error);
      }
    };
    reader.onerror = (error) => reject(error);
    reader.readAsBinaryString(file);
  });
};

export const parseGoogleSheet = async (sheetId: string): Promise<ParsedProblem[]> => {
  try {
    const response = await fetch(`https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv`);
    if (!response.ok) {
      throw new Error('Failed to fetch Google Sheet. Make sure it is published to the web or accessible to anyone with the link.');
    }
    const csvText = await response.text();
    const workbook = XLSX.read(csvText, { type: 'string' });
    const firstSheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[firstSheetName];
    const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][];
    
    return parseSheetData(jsonData);
  } catch (error) {
    throw error;
  }
};

const parseSheetData = (data: any[][]): ParsedProblem[] => {
  if (data.length < 2) return []; // Need at least header and one row
  
  const headers = data[0].map(h => String(h).toLowerCase().trim());
  const problems: ParsedProblem[] = [];
  
  for (let i = 1; i < data.length; i++) {
    const row = data[i];
    if (!row || row.length === 0 || !row.some(cell => cell)) continue; // Skip empty rows
    
    const problem: any = {
      title: `Bài ${i}`,
      content: '',
      difficulty: 3,
      techniqueUsed: '',
      solution: '',
      teacherNotes: '',
    };
    
    headers.forEach((header, index) => {
      const value = row[index] ? String(row[index]) : '';
      if (header.includes('tiêu đề') || header.includes('title')) problem.title = value || problem.title;
      else if (header.includes('nội dung') || header.includes('đề bài') || header.includes('content')) problem.content = value;
      else if (header.includes('độ khó') || header.includes('difficulty')) problem.difficulty = parseInt(value) || 3;
      else if (header.includes('kỹ thuật') || header.includes('phương pháp') || header.includes('technique')) problem.techniqueUsed = value;
      else if (header.includes('đáp án tương tự') || header.includes('đáp án thực hành')) problem.practiceAnswer = value;
      else if (header.includes('tương tự') || header.includes('thực hành') || header.includes('luyện tập')) problem.practiceContent = value;
      else if (header.includes('lời giải') || header.includes('đáp án') || header.includes('solution')) problem.solution = value;
      else if (header.includes('trọng tâm') || header.includes('lý thuyết') || header.includes('kiến thức')) problem.coreKnowledge = value;
      else if (header.includes('khởi động') || header.includes('dẫn dắt')) problem.warmUp = value;
      else if (header.includes('ghi chú') || header.includes('lưu ý') || header.includes('notes')) problem.teacherNotes = value;
      else if (header.includes('gợi ý') || header.includes('hint')) problem.hint = value;
      else if (header.includes('nhận xét') || header.includes('remarks')) problem.remarks = value;
    });
    
    if (problem.content) {
      problems.push(problem as ParsedProblem);
    }
  }
  
  return problems;
};

export const generateExcelTemplate = (isWorksheet: boolean = false) => {
  let headerRow = [];
  let exampleRow = [];

  if (isWorksheet) {
    headerRow = ['Tiêu đề', 'Hoạt động khởi động', 'Kiến thức trọng tâm', 'Nội dung (Đề bài)', 'Lời giải', 'Bài tập tương tự', 'Đáp án bài tương tự', 'Độ khó (1-5)', 'Ghi chú giáo viên'];
    exampleRow = [
      'Bài 1', 
      'Câu hỏi thực tế: Làm sao tính chiều cao cái cây?', 
      'Định lý Pytago: $a^2 + b^2 = c^2$', 
      'Giải phương trình: $x^2 - 5x + 6 = 0$', 
      '$x^2 - 5x + 6 = 0 \\Leftrightarrow (x-2)(x-3) = 0 \\Leftrightarrow x=2 \\text{ hoặc } x=3$', 
      'Giải phương trình: $x^2 - 7x + 12 = 0$', 
      '$x=3 \\text{ hoặc } x=4$', 
      '2', 
      'Học sinh hay nhầm dấu'
    ];
  } else {
    headerRow = ['Tiêu đề', 'Nội dung (Đề bài)', 'Độ khó (1-5)', 'Kỹ thuật/Phương pháp', 'Lời giải', 'Gợi ý', 'Nhận xét', 'Ghi chú giáo viên'];
    exampleRow = [
      'Bài 1', 
      'Giải phương trình: $x^2 - 5x + 6 = 0$', 
      '2', 
      'Phân tích đa thức thành nhân tử', 
      '$x^2 - 5x + 6 = 0 \\Leftrightarrow (x-2)(x-3) = 0 \\Leftrightarrow x=2 \\text{ hoặc } x=3$', 
      'Tìm hai số có tổng bằng 5 và tích bằng 6', 
      'Bài toán cơ bản', 
      'Học sinh hay nhầm dấu'
    ];
  }

  const ws = XLSX.utils.aoa_to_sheet([headerRow, exampleRow]);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Template');
  XLSX.writeFile(wb, isWorksheet ? 'Mau_Nhap_Lieu_Phieu_Hoc_Tap.xlsx' : 'Mau_Nhap_Lieu_Ngan_Hang.xlsx');
};

export const getPromptForExcelGeneration = () => {
  return `Hãy tạo cho tôi một danh sách các bài toán theo định dạng bảng (CSV/Excel) với các cột sau:
1. Tiêu đề (Ví dụ: Bài 1, Bài 2...)
2. Nội dung (Đề bài toán, sử dụng LaTeX trong dấu $...$)
3. Độ khó (Từ 1 đến 5)
4. Kỹ thuật/Phương pháp (Phương pháp giải chính)
5. Lời giải (Lời giải chi tiết, sử dụng LaTeX)
6. Gợi ý (Gợi ý ngắn gọn cho học sinh)
7. Nhận xét (Nhận xét về bài toán)
8. Ghi chú giáo viên (Lưu ý khi giảng dạy)

Yêu cầu:
- Trình bày dưới dạng bảng Markdown hoặc CSV để tôi có thể dễ dàng copy vào Excel.
- Tạo 5 bài toán về chủ đề: [ĐIỀN CHỦ ĐỀ VÀO ĐÂY]`;
};
