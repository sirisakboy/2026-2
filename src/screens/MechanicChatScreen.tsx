import React, { useState, useRef, useEffect } from 'react';
import { ArrowLeft as ArrowBack, Send, Bot, User, Sparkles, Radio, Package, ExternalLink } from 'lucide-react';
import { ChatMessage, ScreenRoute } from '../types';
import { askMechanic } from '../services/geminiMechanic';
import { radioEngine } from '../data/radioStations';

interface MechanicChatScreenProps {
  onBack: () => void;
  onNavigateTo: (route: ScreenRoute) => void;
}

export const MechanicChatScreen: React.FC<MechanicChatScreenProps> = ({ onBack, onNavigateTo }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'gemini',
      text: 'สวัสดีครับ! ผมคือ **ช่างบอย AI (MotorBoy Assistant)** 🔧\n\nผู้ช่วยอัจฉริยะประจำอู่ ถามราคาอะไหล่ ค่าแรง สเปกเครื่องยนต์ ไดอะแกรมไฟ ปัญหาเครื่องสะดุด หรือสั่งการแอปพลิเคชันได้เลยครับ!',
      timestamp: Date.now()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const quickPrompts = [
    'ปะยาง กี่บาท',
    'เปลี่ยนลูกปืนแผงคอ กี่บาท',
    'น้ำมันเครื่อง 4T ฮอนด้า 0.8L ขายเท่าไหร่',
    'ลูกปืน 6201 กี่บาท',
    'วิธีตั้งวาล์ว Wave 110i',
    'สูตรผสมสี 2K 4:1',
    'เปิดวิทยุเพลง',
    'แก้ราคาปะยาง เป็น 60'
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSend = async (textToSend?: string) => {
    const query = (textToSend || inputText).trim();
    if (!query || isLoading) return;

    const userMsg: ChatMessage = {
      id: Math.random().toString(),
      sender: 'user',
      text: query,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    if (!textToSend) setInputText('');
    setIsLoading(true);

    try {
      const response = await askMechanic(query, messages);

      if (response.actionCommand) {
        if (response.actionCommand.type === 'RADIO_CONTROL') {
          if (response.actionCommand.play) {
            radioEngine.resume();
          } else {
            radioEngine.pause();
          }
        }
      }

      const botMsg: ChatMessage = {
        id: Math.random().toString(),
        sender: 'gemini',
        text: response.text,
        timestamp: Date.now(),
        actionCommand: response.actionCommand
      };

      setMessages(prev => [...prev, botMsg]);
    } catch {
      const errorMsg: ChatMessage = {
        id: Math.random().toString(),
        sender: 'gemini',
        text: 'ขออภัยครับ เกิดข้อผิดพลาดในการประมวลผล กรุณาลองใหม่อีกครั้งครับ',
        timestamp: Date.now()
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#121316] text-[#e2e2e6]">
      {/* Top Header */}
      <div className="flex items-center gap-3 px-4 py-3 bg-[#1c1f26] border-b border-[#2b303c] shrink-0">
        <button
          onClick={onBack}
          className="p-2 rounded-full hover:bg-white/10 text-gray-300 hover:text-white transition-colors"
        >
          <ArrowBack className="w-5 h-5" />
        </button>
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md shrink-0">
          <Bot className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-sm font-bold text-white flex items-center gap-1.5">
            <span>ช่างบอย AI (MotorBoy Assistant)</span>
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          </h1>
          <p className="text-[11px] text-green-400 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
            <span>พร้อมตอบราคา สเปกเครื่อง & สั่งการแอป</span>
          </p>
        </div>
      </div>

      {/* Quick Prompts Bar */}
      <div className="px-4 py-2 border-b border-[#242731] bg-[#16181f] flex gap-2 overflow-x-auto no-scrollbar shrink-0 text-xs">
        {quickPrompts.map((prompt) => (
          <button
            key={prompt}
            onClick={() => handleSend(prompt)}
            className="px-2.5 py-1 rounded-full bg-[#20242e] hover:bg-blue-600 hover:text-white text-gray-300 border border-[#2e3340] whitespace-nowrap transition-colors"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 max-w-2xl mx-auto w-full">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex items-start gap-2.5 ${
              msg.sender === 'user' ? 'flex-row-reverse' : ''
            }`}
          >
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-white ${
                msg.sender === 'user' ? 'bg-blue-600' : 'bg-[#2a2f3d] border border-blue-500/30 text-blue-400'
              }`}
            >
              {msg.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
            </div>

            <div
              className={`max-w-[85%] rounded-2xl p-3.5 text-sm shadow-sm whitespace-pre-wrap leading-relaxed ${
                msg.sender === 'user'
                  ? 'bg-blue-600 text-white rounded-tr-none'
                  : 'bg-[#1c1f26] border border-[#2b303c] text-gray-200 rounded-tl-none'
              }`}
            >
              {msg.text}

              {/* Action Command Button */}
              {msg.actionCommand && (
                <div className="mt-3 pt-2 border-t border-white/10 flex items-center gap-2">
                  {msg.actionCommand.type === 'NAVIGATE' && msg.actionCommand.destination && (
                    <button
                      onClick={() => onNavigateTo(msg.actionCommand!.destination!)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-md transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>เปิดหน้านี้ทันที</span>
                    </button>
                  )}

                  {msg.actionCommand.type === 'RADIO_CONTROL' && (
                    <button
                      onClick={() => onNavigateTo('radio_scanner')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-600 hover:bg-green-500 text-white text-xs font-bold shadow-md transition-colors"
                    >
                      <Radio className="w-3.5 h-3.5" />
                      <span>เปิดวิทยุ FM ช่าง</span>
                    </button>
                  )}

                  {(msg.actionCommand.type === 'PRICE_UPDATED' || msg.actionCommand.type === 'PRICE_ADDED' || msg.actionCommand.type === 'PRICE_DELETED') && (
                    <button
                      onClick={() => onNavigateTo('product_prices')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold shadow-md transition-colors"
                    >
                      <Package className="w-3.5 h-3.5" />
                      <span>ดูตารางราคาสินค้า</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex items-start gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#2a2f3d] border border-blue-500/30 text-blue-400 flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4 animate-spin" />
            </div>
            <div className="bg-[#1c1f26] border border-[#2b303c] rounded-2xl rounded-tl-none p-3.5 text-sm text-gray-400 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-blue-500 animate-ping" />
              <span>ช่างบอย AI กำลังวิเคราะห์...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Field */}
      <div className="p-3 bg-[#1c1f26] border-t border-[#2b303c] max-w-2xl mx-auto w-full shrink-0">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="พิมพ์ถามปัญหา สเปก หรือราคาสินค้า..."
            className="flex-1 bg-[#121316] border border-[#2b303c] focus:border-blue-500 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 outline-none transition-all"
          />
          <button
            type="submit"
            disabled={!inputText.trim() || isLoading}
            className="w-10 h-10 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:hover:bg-blue-600 text-white flex items-center justify-center transition-colors shrink-0 shadow-md"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
