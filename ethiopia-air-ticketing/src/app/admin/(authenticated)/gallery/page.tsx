"use client";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Plus, Pencil, Trash2, X, Upload, Loader2 } from "lucide-react";
import Image from "next/image";

type Gallery = {
  id: string;
  title: string;
  country: string;
  image: string;
  tag: string;
  description: string;
  createdAt: string;
};

export default function AdminGalleryPage() {
  const [items, setItems] = useState<Gallery[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    country: "",
    image: "",
    tag: "",
    description: "",
  });

  const fetchItems = async () => {
    const res = await fetch("/api/admin/gallery");
    if (res.ok) setItems(await res.json());
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleOpenModal = (item?: Gallery) => {
    if (item) {
      setEditingId(item.id);
      setFormData({
        title: item.title,
        country: item.country,
        image: item.image,
        tag: item.tag,
        description: item.description,
      });
    } else {
      setEditingId(null);
      setFormData({ title: "", country: "", image: "", tag: "", description: "" });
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
    if (!formData.image) return toast.error("Image is required");
    
    const method = editingId ? "PUT" : "POST";
    const url = editingId ? `/api/admin/gallery/${editingId}` : "/api/admin/gallery";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
    });

    if (res.ok) {
      toast.success(editingId ? "Gallery updated!" : "Gallery created!");
      setIsModalOpen(false);
      fetchItems();
    } else {
      toast.error("Failed to save gallery item.");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this?")) return;
    const res = await fetch(`/api/admin/gallery/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Deleted!");
      fetchItems();
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Manage Gallery</h1>
          <p className="text-gray-500 mt-1">Manage public gallery destinations</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="bg-brand-900 text-white px-5 py-2.5 rounded-xl hover:bg-brand-gold transition-colors flex items-center gap-2"
        >
          <Plus className="w-5 h-5" /> Add Destination
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100">
              <th className="p-4 text-sm font-semibold text-gray-600">Image</th>
              <th className="p-4 text-sm font-semibold text-gray-600">Title</th>
              <th className="p-4 text-sm font-semibold text-gray-600">Country</th>
              <th className="p-4 text-sm font-semibold text-gray-600">Tag</th>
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
                <td className="p-4 font-medium text-gray-900">{item.title}</td>
                <td className="p-4 text-gray-600">{item.country}</td>
                <td className="p-4 text-gray-600"><span className="bg-gray-100 px-2 py-1 rounded text-xs">{item.tag}</span></td>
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
                <td colSpan={5} className="p-8 text-center text-gray-500">No destinations found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-6 border-b flex justify-between items-center shrink-0">
              <h2 className="text-xl font-bold">{editingId ? "Edit" : "Add"} Destination</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-1">Title</label>
                  <input required type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full border rounded-lg p-2.5" />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">Country</label>
                  <input required type="text" value={formData.country} onChange={e => setFormData({...formData, country: e.target.value})} className="w-full border rounded-lg p-2.5" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold mb-1">Tag (e.g. Ancient Wonder)</label>
                <input required type="text" value={formData.tag} onChange={e => setFormData({...formData, tag: e.target.value})} className="w-full border rounded-lg p-2.5" />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-1">Image</label>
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
                <label className="block text-sm font-semibold mb-1">Description</label>
                <textarea required rows={3} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full border rounded-lg p-2.5" />
              </div>

              <div className="flex justify-end pt-4">
                <button type="submit" disabled={isUploading} className="bg-brand-900 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-brand-gold disabled:opacity-50">
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
