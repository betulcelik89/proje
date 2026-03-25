"use client";

import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase'; // Eğer hata alırsan '../lib/supabase' olarak değiştir
import { 
  Users, 
  BookOpen, 
  Star, 
  PlusCircle, 
  ClipboardList, 
  GraduationCap, 
  X, 
  Save, 
  UserPlus,
  Loader2
} from 'lucide-react';

export default function VolunteerDashboard() {
  // --- DURUMLAR (STATES) ---
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Not Düzenleme Modalı Durumları
  const [isNoteModalOpen, setIsNoteModalOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<any>(null);
  const [newNote, setNewNote] = useState("");

  // Yeni Öğrenci Ekleme Modalı Durumları
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newStudentName, setNewStudentName] = useState("");

  // --- VERİTABANI İŞLEMLERİ ---

  // 1. Verileri Çek (READ)
  const fetchStudents = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('students')
      .select('*')
      .order('points', { ascending: false });

    if (data) setStudents(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  // 2. Puan Artır (UPDATE)
  const handleAddPoint = async (id: string, currentPoints: number) => {
    const { error } = await supabase
      .from('students')
      .update({ points: currentPoints + 10 })
      .eq('id', id);

    if (!error) {
      setStudents(students.map(s => s.id === id ? { ...s, points: (s.points || 0) + 10 } : s));
    }
  };

  // 3. Not Güncelle (UPDATE)
  const handleUpdateNote = async () => {
    if (!selectedStudent) return;

    const { error } = await supabase
      .from('students')
      .update({ last_note: newNote })
      .eq('id', selectedStudent.id);

    if (!error) {
      setStudents(students.map(s => s.id === selectedStudent.id ? { ...s, last_note: newNote } : s));
      setIsNoteModalOpen(false);
      setSelectedStudent(null);
    }
  };

  // 4. Yeni Öğrenci Ekle (CREATE)
  const handleAddStudent = async () => {
    if (!newStudentName.trim()) return;

    const { data, error } = await supabase
      .from('students')
      .insert([{ 
        name: newStudentName, 
        points: 0, 
        last_note: 'Sınıfa yeni katıldı.' 
      }])
      .select();

    if (!error && data) {
      setStudents([...students, data[0]]);
      setIsAddModalOpen(false);
      setNewStudentName("");
    }
  };

  // --- YÜKLEME EKRANI ---
  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-blue-950 text-white">
        <Loader2 className="animate-spin mb-4" size={48} />
        <span className="font-bold text-xl tracking-widest uppercase text-orange-400">Veriler Yükleniyor...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 p-4 md:p-8 font-sans text-slate-900">
      
      {/* ÜST BAŞLIK */}
      <header className="mb-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="flex items-center gap-4">
          <div className="bg-blue-950 p-3 rounded-2xl text-white shadow-xl shadow-blue-900/20">
            <GraduationCap size={40} />
          </div>
          <div>
            <h1 className="text-4xl font-black text-blue-950 tracking-tight italic">TEGV <span className="text-orange-600">Gönüllü</span></h1>
            <p className="text-slate-500 font-bold text-sm uppercase tracking-tighter italic ml-1">Eğitimle Değişen Hayatlar</p>
          </div>
        </div>
        <button 
          onClick={() => setIsAddModalOpen(true)}
          className="bg-orange-600 text-white px-8 py-4 rounded-2xl flex items-center gap-3 hover:bg-orange-700 transition-all shadow-xl shadow-orange-600/30 font-black uppercase text-sm"
        >
          <UserPlus size={22} /> Yeni Öğrenci Kaydet
        </button>
      </header>

      {/* İSTATİSTİK KARTLARI */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-10 text-zinc-900">
        <div className="bg-white p-7 rounded-[2rem] shadow-sm border-b-8 border-blue-950 flex items-center gap-6 transform hover:-translate-y-1 transition-all">
          <div className="bg-blue-950 p-5 rounded-2xl text-white shadow-inner"><Users size={36} /></div>
          <div>
            <p className="text-xs text-slate-400 font-black uppercase tracking-widest">Öğrenci Sayısı</p>
            <h3 className="text-4xl font-black text-blue-950 leading-none">{students.length}</h3>
          </div>
        </div>

        <div className="bg-white p-7 rounded-[2rem] shadow-sm border-b-8 border-emerald-600 flex items-center gap-6 transform hover:-translate-y-1 transition-all">
          <div className="bg-emerald-600 p-5 rounded-2xl text-white shadow-inner"><BookOpen size={36} /></div>
          <div>
            <p className="text-xs text-slate-400 font-black uppercase tracking-widest">Eğitim Saati</p>
            <h3 className="text-4xl font-black text-emerald-700 leading-none">24</h3>
          </div>
        </div>

        <div className="bg-white p-7 rounded-[2rem] shadow-sm border-b-8 border-amber-500 flex items-center gap-6 transform hover:-translate-y-1 transition-all">
          <div className="bg-amber-500 p-5 rounded-2xl text-white shadow-inner"><Star size={36} /></div>
          <div>
            <p className="text-xs text-slate-400 font-black uppercase tracking-widest">Toplam Puan</p>
            <h3 className="text-4xl font-black text-amber-600 leading-none">
              {students.reduce((acc, curr) => acc + (curr.points || 0), 0)}
            </h3>
          </div>
        </div>
      </div>

      {/* TABLO LİSTESİ */}
      <div className="bg-white rounded-[2.5rem] shadow-2xl border border-slate-200 overflow-hidden text-zinc-900">
        <div className="p-8 bg-blue-950 flex justify-between items-center text-white">
          <h2 className="text-2xl font-black flex items-center gap-4 italic tracking-tight">
            <ClipboardList className="text-orange-500" size={28} /> ÖĞRENCİ TAKİP LİSTESİ
          </h2>
          <div className="hidden md:block text-sm font-bold opacity-60 uppercase tracking-widest">Gönüllü Paneli v1.0</div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 text-slate-500 border-b border-slate-100">
                <th className="p-8 font-black uppercase text-xs tracking-[0.2em]">Öğrenci Bilgisi</th>
                <th className="p-8 font-black uppercase text-xs tracking-[0.2em] text-center">Başarı Puanı</th>
                <th className="p-8 font-black uppercase text-xs tracking-[0.2em]">Gözlem Notu</th>
                <th className="p-8 font-black uppercase text-xs tracking-[0.2em] text-right">Eylemler</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {students.map((student) => (
                <tr key={student.id} className="hover:bg-blue-50/40 transition-colors group">
                  <td className="p-8">
                    <div className="font-black text-blue-950 text-xl group-hover:text-blue-700 transition-colors">
                      {student.name}
                    </div>
                    <div className="text-xs font-bold text-slate-400 mt-1 uppercase tracking-tighter">Kimlik: #{student.id.slice(0,5)}</div>
                  </td>
                  <td className="p-8 text-center">
                    <button 
                      onClick={() => handleAddPoint(student.id, student.points)}
                      className="bg-amber-100 text-amber-700 px-5 py-2 rounded-full text-base font-black hover:bg-amber-500 hover:text-white transition-all active:scale-90 shadow-sm"
                    >
                      {student.points || 0} ⭐ <span className="ml-1 opacity-60 text-xs">+10</span>
                    </button>
                  </td>
                  <td className="p-8">
                    <div className="bg-slate-100/50 p-4 rounded-2xl border border-dashed border-slate-300 text-slate-700 text-sm font-medium italic leading-relaxed">
                      "{student.last_note || "Henüz not girilmedi..."}"
                    </div>
                  </td>
                  <td className="p-8 text-right">
                    <button 
                      onClick={() => {
                        setSelectedStudent(student);
                        setNewNote(student.last_note || "");
                        setIsNoteModalOpen(true);
                      }}
                      className="bg-blue-950 text-white font-black text-xs px-6 py-3 rounded-xl hover:bg-orange-600 transition-all uppercase tracking-widest shadow-lg shadow-blue-900/10"
                    >
                      NOT EKLE
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* --- MODALLAR (AÇILIR PENCERELER) --- */}

      {/* 1. NOT DÜZENLEME MODALI */}
      {isNoteModalOpen && (
        <div className="fixed inset-0 bg-blue-950/80 flex items-center justify-center p-4 z-50 backdrop-blur-md">
          <div className="bg-white rounded-[2.5rem] w-full max-w-md shadow-2xl transform transition-all animate-in zoom-in-95 duration-200">
            <div className="p-8 border-b flex justify-between items-center bg-blue-950 text-white rounded-t-[2.5rem]">
              <h3 className="font-black text-xl italic tracking-tight uppercase">Gözlem Notu Yaz</h3>
              <button onClick={() => setIsNoteModalOpen(false)} className="hover:rotate-90 transition-transform"><X size={28} /></button>
            </div>
            <div className="p-8">
              <label className="text-xs font-black uppercase text-slate-400 mb-2 block tracking-widest text-zinc-900 font-bold">Öğrenci: {selectedStudent?.name}</label>
              <textarea 
                className="w-full h-48 border-2 border-slate-100 rounded-3xl p-5 focus:ring-4 focus:ring-blue-950/10 focus:border-blue-950 outline-none text-slate-700 transition-all text-zinc-900 font-bold"
                placeholder="Öğrencinin bugünkü performansı nasıldı?"
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
              />
              <button 
                onClick={handleUpdateNote}
                className="w-full mt-6 bg-emerald-600 text-white py-5 rounded-2xl font-black text-sm uppercase tracking-[0.2em] flex items-center justify-center gap-3 hover:bg-emerald-700 transition shadow-xl shadow-emerald-600/20"
              >
                <Save size={22} /> Kaydet ve Kapat
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. YENİ ÖĞRENCİ EKLEME MODALI */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-blue-950/80 flex items-center justify-center p-4 z-50 backdrop-blur-md">
          <div className="bg-white rounded-[2.5rem] w-full max-w-md shadow-2xl p-8 transform transition-all animate-in zoom-in-95 duration-200">
            <h3 className="text-3xl font-black text-blue-950 mb-2 text-center italic tracking-tighter">Yeni Kayıt</h3>
            <p className="text-center text-slate-500 text-sm font-bold uppercase tracking-widest mb-8">Eğitim Gönüllüleri Ailesine Katılım</p>
            
            <div className="space-y-6">
              <div>
                <label className="text-xs font-black uppercase text-slate-400 mb-2 block tracking-widest text-zinc-900 font-bold">Öğrenci Adı Soyadı</label>
                <input 
                  type="text"
                  autoFocus
                  className="w-full border-2 border-slate-100 rounded-2xl p-5 focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 outline-none text-blue-950 font-black text-lg transition-all text-zinc-900 font-bold"
                  placeholder="Örn: Mustafa Kemal"
                  value={newStudentName}
                  onChange={(e) => setNewStudentName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddStudent()}
                />
              </div>
              
              <div className="flex gap-4 pt-2">
                <button 
                  onClick={() => setIsAddModalOpen(false)} 
                  className="flex-1 bg-slate-100 py-5 rounded-2xl font-black text-xs uppercase tracking-widest text-slate-500 hover:bg-slate-200 transition"
                >
                  Vazgeç
                </button>
                <button 
                  onClick={handleAddStudent} 
                  className="flex-1 bg-orange-600 text-white py-5 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-orange-700 transition shadow-xl shadow-orange-600/30"
                >
                  Kaydı Tamamla
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}