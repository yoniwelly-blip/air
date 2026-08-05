"use client";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Plus, Pencil, Trash2, X, Upload, Loader2, Check, X as XIcon } from "lucide-react";
import Image from "next/image";

type News = {
  id: string;
  title: string;
  image: string;
  excerpt: string;
  content: string;
  active: boolean;
  createdAt: string;
};

export default function AdminNewsPage() {
  const [items, setItems] = useState<News[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    image: "",
    excerpt: "",
    content: "",
    active: true,
  });

  const fetchItems = async () => {
    const res = await fetch("/api/admin/news");
    if (res.ok) setItems(await res.json());
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleOpenModal = (item?: News) => {
    if (item) {
      setEditingId(item.id);
      setFormData({
        title: item.title,
        image: item.image,
        excerpt: item.excerpt,
        content: item.content,
        active: item.active,
      });
    } else {
      setEditingId(null);
      setFormData({ title: "", image: "", excerpt: "", content: "", active: true });
    }
    setIsModalOpen(true);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    setIsUploading(true);
    const file = e.target.files[0];
    const uploadData = new FormData();
    uploadData.append("file", file);
    try {
      const res = await fetch("/api/upload", { method: "POST", body: uploadData });
      if (res.ok) {
        const data = await res.json();
        setFormData({ ...formData, image: data.url });
        toast.success("Image uploaded!");
      } else {
        toast.error("Upload failed");
      }
    } catch (error) {
      toast.error("An error occurred during upload.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.image) return toast.error("Cover image is required");
    
    const method = editingId ? "PUT" : "POST";
    const url = editingId ? `/api/admin/news/${editingId}` : "/api/admin/news";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
    });

    if (res.ok) {
      toast.success(editingId ? "News updated!" : "News created!");
      setIsModalOpen(false);
      fetchItems();
    } else {
      toast.error("Failed to save news article.");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this article?")) return;
    const res = await fetch(`/api/admin/news/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Deleted!");
      fetchItems();
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Manage News</h1>
          <p className="text-gray-500 mt-1">Publish news and updates</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="bg-brand-900 text-white px-5 py-2.5 rounded-xl hover:bg-brand-gold transition-colors flex items-center gap-2"
        >
          <Plus className="w-5 h-5" /> Add News Article
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100">
              <th className="p-4 text-sm font-semibold text-gray-600">Cover</th>
              <th className="p-4 text-sm font-semibold text-gray-600">Title</th>
              <th className="p-4 text-sm font-semibold text-gray-600">Excerpt</th>
              <th className="p-4 text-sm font-semibold text-gray-600 text-center">Active</th>
              <th className="p-4 text-sm font-semibold text-gray-600 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {items.map((item) => (
              <tr key={item.id} className="hover:bg-gray-50/50">
                <td className="p-4">
                  <div className="relative w-16 h-12 rounded overflow-hidden bg-gray-100">
                    <Image src={item.image} alt={item.title} fill className="object-cover" unoptimized />
                  </div>
                </td>
                <td className="p-4 font-medium text-gray-900 max-w-[200px] truncate">{item.title}</td>
                <td className="p-4 text-gray-600 max-w-[250px] truncate">{item.excerpt}</td>
                <td className="p-4 text-center">
                  {item.active ? (
                    <span className="inline-flex items-center gap-1 bg-green-50 text-green-700 px-2 py-1 rounded text-xs font-medium"><Check className="w-3 h-3"/> Yes</span>
                  ) : (
                    <span className="inline-flex items-center gap-1 bg-gray-100 text-gray-600 px-2 py-1 rounded text-xs font-medium"><XIcon className="w-3 h-3"/> No</span>
                  )}
                </td>
                <td className="p-4 text-right space-x-2">
                  <button onClick={() => handleOpenModal(item)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg">
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleDelete(item.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td colSpan={5} className="p-8 text-center text-gray-500">No news articles found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-3xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-6 border-b flex justify-between items-center shrink-0">
              <h2 className="text-xl font-bold">{editingId ? "Edit" : "Add"} News Article</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
              <div>
                <label className="block text-sm font-semibold mb-1">Title</label>
                <input required type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full border rounded-lg p-2.5" />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-1">Cover Image</label>
                <div className="border-2 border-dashed rounded-lg p-4 text-center relative hover:bg-gray-50">
                  <input type="file" accept="image/*" onChange={handleFileUpload} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" disabled={isUploading} />
                  <div className="flex flex-col items-center gap-2">
                    {isUploading ? <Loader2 className="w-6 h-6 animate-spin text-brand-gold" /> : <Upload className="w-6 h-6 text-gray-400" />}
                    <span className="text-sm text-gray-500">{formData.image ? "Change Image" : "Upload Image"}</span>
                  </div>
                </div>
                {formData.image && (
                  <div className="mt-2 text-sm text-blue-600 truncate">{formData.image}</div>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold mb-1">Excerpt (Short Description for Card)</label>
                <textarea required rows={2} value={formData.excerpt} onChange={e => setFormData({...formData, excerpt: e.target.value})} className="w-full border rounded-lg p-2.5" />
              </div>
              
              <div>
                <label className="block text-sm font-semibold mb-1">Full Content</label>
                <textarea required rows={6} value={formData.content} onChange={e => setFormData({...formData, content: e.target.value})} className="w-full border rounded-lg p-2.5" placeholder="Write your full article here. Paragraphs will be preserved." />
              </div>
              
              <div className="flex items-center gap-2">
                <input type="checkbox" id="active" checked={formData.active} onChange={e => setFormData({...formData, active: e.target.checked})} className="w-4 h-4 rounded border-gray-300 text-brand-gold focus:ring-brand-gold" />
                <label htmlFor="active" className="text-sm font-semibold">Published (Visible on website)</label>
              </div>

              <div className="flex justify-end pt-4">
                <button type="submit" disabled={isUploading} className="bg-brand-900 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-brand-gold disabled:opacity-50">
                  Save Article
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
