import React, { useState } from 'react';
import { X, Copy, CheckCircle, FileText, Database, BookOpen } from 'lucide-react';

interface PromptGeneratorModalProps {
  onClose: () => void;
}

export const PromptGeneratorModal: React.FC<PromptGeneratorModalProps> = ({ onClose }) => {
  const [promptType, setPromptType] = useState<'BANK' | 'WORKSHEET'>('WORKSHEET');
  const [topic, setTopic] = useState('');
  const [grade, setGrade] = useState('');
  const [studentLevel, setStudentLevel] = useState('Khá/Giỏi');
  const [quantity, setQuantity] = useState(5);
  const [includeNewlines, setIncludeNewlines] = useState(true);
  const [includeNotes, setIncludeNotes] = useState(true);
  const [copied, setCopied] = useState(false);

  const generatePrompt = () => {
    let prompt = `Hãy đóng vai một chuyên gia giáo dục và giáo viên dạy Toán. Tạo cho tôi một danh sách gồm ${quantity} bài toán theo định dạng bảng (CSV/Excel) để tôi có thể copy trực tiếp vào Excel.

Thông tin bài học:
- Tên bài học/Chủ đề: ${topic || '[Điền chủ đề]'}
- Lớp: ${grade || '[Điền lớp]'}
- Đối tượng học sinh: ${studentLevel}

Bảng dữ liệu cần có các cột sau:
`;

    if (promptType === 'WORKSHEET') {
      prompt += `1. Tiêu đề (Ví dụ: Bài 1, Bài 2...)
2. Hoạt động khởi động (Một câu hỏi thực tế hoặc tình huống ngắn gọn để dẫn dắt vào bài học)
3. Kiến thức trọng tâm (Công thức, định lý hoặc lý thuyết cốt lõi cần nhớ)
4. Nội dung (Đề bài mẫu do giáo viên giải, sử dụng LaTeX trong dấu $...$)
5. Lời giải (Lời giải chi tiết cho đề bài mẫu)
6. Bài tập tương tự (Đề bài dành cho học sinh tự luyện, tương tự ví dụ trên)
7. Đáp án bài tương tự (Đáp án ngắn gọn hoặc hướng dẫn giải)
8. Độ khó (Từ 1 đến 5)`;
    } else {
      prompt += `1. Tiêu đề (Ví dụ: Bài 1, Bài 2...)
2. Nội dung (Đề bài toán, sử dụng LaTeX trong dấu $...$)
3. Độ khó (Từ 1 đến 5, phù hợp với đối tượng học sinh)
4. Kỹ thuật/Phương pháp (Phương pháp giải chính)
5. Lời giải (Lời giải chi tiết, sử dụng LaTeX)
6. Gợi ý (Gợi ý ngắn gọn cho học sinh)
7. Nhận xét (Nhận xét về bài toán)`;
    }

    if (includeNotes) {
      prompt += `\n${promptType === 'WORKSHEET' ? '9' : '8'}. Ghi chú giáo viên (Lưu ý khi giảng dạy, các lỗi sai thường gặp)`;
    }

    prompt += `\n\nYêu cầu định dạng:
- Trình bày dưới dạng bảng Markdown hoặc CSV (phân cách bằng dấu phẩy).
- TUYỆT ĐỐI KHÔNG sử dụng dấu phẩy (,) bên trong nội dung các cột nếu xuất ra CSV, hoặc dùng dấu chấm phẩy (;) để phân cách.`;

    if (includeNewlines) {
      prompt += `\n- Đối với các đoạn văn bản dài trong cột (như Lời giải, Nội dung), hãy sử dụng thẻ <br> hoặc ký hiệu \\n để biểu diễn việc xuống dòng, giúp Excel hiển thị đúng định dạng khi import.`;
    }

    prompt += `\n- Đảm bảo công thức Toán học được bọc trong dấu $...$ (inline) hoặc $$...$$ (block).`;

    return prompt;
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generatePrompt());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-[200] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden animate-slideUp flex flex-col max-h-[90vh]">
        <div className="bg-indigo-600 p-6 flex justify-between items-center text-white shrink-0">
          <div className="flex items-center gap-3">
            <FileText className="text-indigo-200" size={24} />
            <h2 className="text-xl font-black uppercase tracking-wide">Tạo Prompt Sinh Dữ Liệu Excel</h2>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/20 rounded-full transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="p-8 overflow-y-auto custom-scrollbar flex-1">
          <div className="grid grid-cols-2 gap-4 mb-8">
            <button 
              onClick={() => setPromptType('WORKSHEET')}
              className={`p-4 border-2 rounded-2xl font-black transition-all flex flex-col items-center justify-center gap-2 ${promptType === 'WORKSHEET' ? 'border-indigo-600 bg-indigo-50 text-indigo-600 shadow-md' : 'border-slate-100 text-slate-400 hover:border-slate-300'}`}
            >
              <BookOpen size={24} />
              <span>Bài Giảng / Phiếu Học Tập</span>
              <span className="text-[10px] font-normal opacity-70 text-center">Có khởi động, kiến thức trọng tâm, bài tập tương tự</span>
            </button>
            <button 
              onClick={() => setPromptType('BANK')}
              className={`p-4 border-2 rounded-2xl font-black transition-all flex flex-col items-center justify-center gap-2 ${promptType === 'BANK' ? 'border-indigo-600 bg-indigo-50 text-indigo-600 shadow-md' : 'border-slate-100 text-slate-400 hover:border-slate-300'}`}
            >
              <Database size={24} />
              <span>Ngân Hàng Câu Hỏi</span>
              <span className="text-[10px] font-normal opacity-70 text-center">Danh sách bài tập độc lập</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Tên bài học / Chủ đề</label>
              <input 
                type="text" 
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full p-3 border-2 border-slate-200 rounded-xl text-sm outline-none focus:border-indigo-500 font-bold text-slate-700"
                placeholder="Ví dụ: Phương trình bậc 2"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Lớp học</label>
              <input 
                type="text" 
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
                className="w-full p-3 border-2 border-slate-200 rounded-xl text-sm outline-none focus:border-indigo-500 font-bold text-slate-700"
                placeholder="Ví dụ: Lớp 9"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Đối tượng học sinh</label>
              <input 
                type="text" 
                value={studentLevel}
                onChange={(e) => setStudentLevel(e.target.value)}
                className="w-full p-3 border-2 border-slate-200 rounded-xl text-sm outline-none focus:border-indigo-500 font-bold text-slate-700"
                placeholder="Ví dụ: Khá/Giỏi, Trung bình..."
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Số lượng câu hỏi</label>
              <input 
                type="number" 
                min="1"
                max="20"
                value={quantity}
                onChange={(e) => setQuantity(parseInt(e.target.value) || 5)}
                className="w-full p-3 border-2 border-slate-200 rounded-xl text-sm outline-none focus:border-indigo-500 font-bold text-slate-700"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-6 mb-8 p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <label className="flex items-center gap-3 cursor-pointer group">
              <div className="relative flex items-center justify-center">
                <input 
                  type="checkbox" 
                  checked={includeNewlines}
                  onChange={(e) => setIncludeNewlines(e.target.checked)}
                  className="peer appearance-none w-6 h-6 border-2 border-slate-300 rounded-lg checked:bg-indigo-600 checked:border-indigo-600 transition-all cursor-pointer"
                />
                <CheckCircle size={16} className="absolute text-white opacity-0 peer-checked:opacity-100 pointer-events-none transition-opacity" />
              </div>
              <span className="text-sm font-bold text-slate-600 group-hover:text-indigo-600 transition-colors">Yêu cầu kí hiệu xuống dòng (\n)</span>
            </label>

            <label className="flex items-center gap-3 cursor-pointer group">
              <div className="relative flex items-center justify-center">
                <input 
                  type="checkbox" 
                  checked={includeNotes}
                  onChange={(e) => setIncludeNotes(e.target.checked)}
                  className="peer appearance-none w-6 h-6 border-2 border-slate-300 rounded-lg checked:bg-indigo-600 checked:border-indigo-600 transition-all cursor-pointer"
                />
                <CheckCircle size={16} className="absolute text-white opacity-0 peer-checked:opacity-100 pointer-events-none transition-opacity" />
              </div>
              <span className="text-sm font-bold text-slate-600 group-hover:text-indigo-600 transition-colors">Thêm cột Ghi chú giáo viên</span>
            </label>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-end">
              <label className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">Kết quả Prompt</label>
              <button 
                onClick={handleCopy}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black transition-all ${copied ? 'bg-emerald-100 text-emerald-700' : 'bg-indigo-100 text-indigo-700 hover:bg-indigo-200'}`}
              >
                {copied ? <><CheckCircle size={14}/> ĐÃ COPY</> : <><Copy size={14}/> COPY PROMPT</>}
              </button>
            </div>
            <textarea 
              readOnly
              value={generatePrompt()}
              className="w-full h-48 p-4 bg-slate-800 text-slate-200 rounded-2xl font-mono text-sm outline-none resize-none custom-scrollbar"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
